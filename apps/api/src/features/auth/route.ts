import type {Env} from "../../core/env";
import {error,json} from "../../core/http";
import {requireAdmin,readSessionCookie,sessionCookie,SESSION_SECONDS} from "../../core/access";
import {digestToken,hashPassword,hmacDigest,randomToken,verifyPassword,DUMMY_PASSWORD_HASH} from "../../core/password";
const validEmail=(value:string)=>value.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const validPassword=(value:string)=>value.length>=12&&value.length<=128;
const bootstrapEmails=(env:Env)=>new Set((env.ADMIN_BOOTSTRAP_EMAILS??"").split(",").map(value=>value.trim().toLowerCase()).filter(validEmail));
async function body(request:Request){try{return await request.json() as Record<string,unknown>;}catch{return null;}}
async function createSession(email:string,env:Env,cors:Record<string,string>){
 const token=randomToken(),tokenHash=await digestToken(token),now=Math.floor(Date.now()/1000);
 await env.DB.prepare("INSERT INTO admin_sessions (token_hash,email,created_at,expires_at,last_seen_at) VALUES (?,?,?,?,?)").bind(tokenHash,email,now,now+SESSION_SECONDS,now).run();
 const headers={...cors,"set-cookie":sessionCookie(token),"cache-control":"no-store"};
 const staff=await env.DB.prepare("SELECT email,role FROM staff_users WHERE email=? AND status='active' LIMIT 1").bind(email).first<{email:string;role:string}>();
 return json({user:staff},200,headers);
}
export async function handleAuthRoute(request:Request,env:Env,cors:Record<string,string>):Promise<Response|null>{
 const path=new URL(request.url).pathname;
 if(!path.startsWith("/api/v1/auth/"))return null;
 const fail=(message:string,status:number)=>error(message,status,cors);
 if(path==="/api/v1/auth/session"&&request.method==="GET"){
  const user=await requireAdmin(request,env);return user?json({user},200,cors):fail("Unauthorized",401);
 }
 if(path==="/api/v1/auth/login"&&request.method==="POST"){
  const fields=await body(request);if(!fields)return fail("Invalid login request",400);
  const email=String(fields.email??"").trim().toLowerCase(),password=String(fields.password??"");
  if(!validEmail(email)||password.length<1||password.length>128)return fail("Invalid email or password",401);
  const now=Math.floor(Date.now()/1000),ip=request.headers.get("cf-connecting-ip")??"unknown";
  await env.DB.prepare("DELETE FROM admin_sessions WHERE expires_at<=?").bind(now).run();
  await env.DB.prepare("DELETE FROM auth_login_attempts WHERE window_started<?").bind(now-86400).run();
  const bucket=await hmacDigest(`${email}|${ip}`,env.RATE_LIMIT_SECRET);
  await env.DB.prepare("INSERT INTO auth_login_attempts (bucket_key,window_started,attempts) VALUES (?,?,1) ON CONFLICT(bucket_key) DO UPDATE SET window_started=CASE WHEN window_started<? THEN excluded.window_started ELSE window_started END,attempts=CASE WHEN window_started<? THEN 1 ELSE attempts+1 END").bind(bucket,now,now-900,now-900).run();
  const attempt=await env.DB.prepare("SELECT attempts FROM auth_login_attempts WHERE bucket_key=?").bind(bucket).first<{attempts:number}>();
  if(!attempt||attempt.attempts>8)return fail("Too many sign-in attempts. Try again in 15 minutes.",429);
  const staff=await env.DB.prepare("SELECT email,password_hash FROM staff_users WHERE email=? AND status='active' LIMIT 1").bind(email).first<{email:string;password_hash:string|null}>();
  const passwordValid=await verifyPassword(password,staff?.password_hash??DUMMY_PASSWORD_HASH);
  if(!staff||!staff.password_hash||!passwordValid)return fail("Invalid email or password",401);
  await env.DB.prepare("DELETE FROM auth_login_attempts WHERE bucket_key=?").bind(bucket).run();
  return createSession(email,env,cors);
 }
 if(path==="/api/v1/auth/logout"&&request.method==="POST"){
  const token=readSessionCookie(request);if(token)await env.DB.prepare("DELETE FROM admin_sessions WHERE token_hash=?").bind(await digestToken(token)).run();
  return new Response(null,{status:204,headers:{...cors,"set-cookie":sessionCookie("",0),"cache-control":"no-store"}});
 }
 if(path==="/api/v1/auth/bootstrap"&&request.method==="POST"){
  const fields=await body(request);if(!fields)return fail("Invalid setup request",400);
  const email=String(fields.email??"").trim().toLowerCase(),password=String(fields.password??""),token=request.headers.get("x-admin-bootstrap-token")??"";
  if(!env.ADMIN_BOOTSTRAP_TOKEN||env.ADMIN_BOOTSTRAP_TOKEN.length<32||!token||await digestToken(token)!==await digestToken(env.ADMIN_BOOTSTRAP_TOKEN))return fail("Setup is not authorized",403);
  if(!bootstrapEmails(env).has(email))return fail("This email is not an approved initial owner",403);
  if(!validPassword(password))return fail("Use a password with at least 12 characters",400);
  const existing=await env.DB.prepare("SELECT email,role,password_hash FROM staff_users WHERE email=? LIMIT 1").bind(email).first<{email:string;role:string;password_hash:string|null}>();
  const anyOwner=await env.DB.prepare("SELECT email FROM staff_users WHERE role='owner' LIMIT 1").first<{email:string}>();
  if(anyOwner&&(!existing||existing.role!=="owner"))return fail("An owner account has already been configured",409);
  const now=Math.floor(Date.now()/1000),passwordHash=await hashPassword(password);
  await env.DB.batch([
   env.DB.prepare("INSERT INTO staff_users (email,role,status,created_at,updated_at,password_hash) VALUES (?,'owner','active',?,?,?) ON CONFLICT(email) DO UPDATE SET role='owner',status='active',password_hash=excluded.password_hash,updated_at=excluded.updated_at").bind(email,now,now,passwordHash),
   env.DB.prepare("DELETE FROM admin_sessions WHERE email=?").bind(email)
  ]);
  return createSession(email,env,cors);
 }
 if(path==="/api/v1/auth/invitations/accept"&&request.method==="POST"){
  const fields=await body(request);if(!fields)return fail("Invalid invitation request",400);
  const token=String(fields.token??""),password=String(fields.password??"");
  if(!/^[A-Za-z0-9_-]{30,80}$/.test(token))return fail("This invitation is invalid or expired",400);
  if(!validPassword(password))return fail("Use a password with at least 12 characters",400);
  const tokenHash=await digestToken(token),now=Math.floor(Date.now()/1000);
  const invite=await env.DB.prepare("SELECT email,role FROM staff_invites WHERE token_hash=? AND used_at IS NULL AND expires_at>? LIMIT 1").bind(tokenHash,now).first<{email:string;role:"admin"|"editor"}>();
  if(!invite)return fail("This invitation is invalid or expired",400);
  const passwordHash=await hashPassword(password),redemptionNonce=randomToken();
  const results=await env.DB.batch([
   env.DB.prepare("UPDATE staff_invites SET used_at=?,acceptance_nonce=? WHERE token_hash=? AND used_at IS NULL AND expires_at>?").bind(now,redemptionNonce,tokenHash,now),
   env.DB.prepare("INSERT INTO staff_users (email,role,status,created_at,updated_at,password_hash) SELECT email,role,'active',?,?,? FROM staff_invites WHERE token_hash=? AND acceptance_nonce=? AND 1=1 ON CONFLICT(email) DO UPDATE SET role=excluded.role,status='active',password_hash=excluded.password_hash,updated_at=excluded.updated_at").bind(now,now,passwordHash,tokenHash,redemptionNonce),
   env.DB.prepare("DELETE FROM admin_sessions WHERE email=(SELECT email FROM staff_invites WHERE token_hash=? AND acceptance_nonce=?)").bind(tokenHash,redemptionNonce)
  ]);
  if(!results[1]?.meta?.changes)return fail("This invitation has already been used or expired",409);
  return createSession(invite.email,env,cors);
 }
 return fail("Method not allowed",405);
}
