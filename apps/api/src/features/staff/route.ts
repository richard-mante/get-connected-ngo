import type {Env} from "../../core/env";
import {error,json} from "../../core/http";
import {requireOwner} from "../../core/access";
import {digestToken,randomToken} from "../../core/password";
const validEmail=(value:string)=>value.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const roles=["admin","editor"] as const;
export async function handleStaffRoute(request:Request,env:Env,cors:Record<string,string>):Promise<Response|null>{
 const path=new URL(request.url).pathname;
 if(!path.startsWith("/api/v1/admin/staff"))return null;
 const fail=(message:string,status:number)=>error(message,status,cors);
 const owner=await requireOwner(request,env);
 if(!owner)return fail("Owner access required",403);
 if(path==="/api/v1/admin/staff"&&request.method==="GET"){
  const [{results:items},{results:invites}]=await Promise.all([
   env.DB.prepare("SELECT email,role,status,created_at AS createdAt,updated_at AS updatedAt FROM staff_users ORDER BY created_at ASC").all<Record<string,unknown>>(),
   env.DB.prepare("SELECT email,role,created_at AS createdAt,expires_at AS expiresAt FROM staff_invites WHERE used_at IS NULL AND expires_at>? ORDER BY created_at DESC").bind(Math.floor(Date.now()/1000)).all<Record<string,unknown>>()
  ]);
  return json({items,invites},200,cors);
 }
 if(path==="/api/v1/admin/staff"&&request.method==="POST"){
  let raw:unknown;try{raw=await request.json();}catch{return fail("Invalid JSON body",400);}
  if(!raw||typeof raw!=="object")return fail("Invalid staff details",400);
  const fields=raw as Record<string,unknown>,email=String(fields.email??"").trim().toLowerCase(),role=fields.role===undefined?"admin":fields.role;
  if(!validEmail(email))return fail("Enter a valid staff email address",400);
  if(!roles.includes(role as typeof roles[number]))return fail("Role must be admin or editor",400);
  const existing=await env.DB.prepare("SELECT email,role FROM staff_users WHERE email=? LIMIT 1").bind(email).first<{email:string;role:string}>();
  if(existing?.role==="owner")return fail("Owner account invitations cannot be issued from this screen",409);
  const token=randomToken(),tokenHash=await digestToken(token),now=Math.floor(Date.now()/1000),expiresAt=now+60*60*24*7;
  await env.DB.batch([
   env.DB.prepare("DELETE FROM staff_invites WHERE email=? AND used_at IS NULL").bind(email),
   env.DB.prepare("INSERT INTO staff_invites (token_hash,email,role,created_by,created_at,expires_at) VALUES (?,?,?,?,?,?)").bind(tokenHash,email,role,owner.email,now,expiresAt)
  ]);
  return json({invite:{email,role,token,createdAt:now,expiresAt}},201,cors);
 }
 const match=path.match(/^\/api\/v1\/admin\/staff\/([^/]+)$/);
 if(match&&request.method==="PATCH"){
  const email=decodeURIComponent(match[1]).trim().toLowerCase();
  let raw:unknown;try{raw=await request.json();}catch{return fail("Invalid JSON body",400);}
  if(!raw||typeof raw!=="object")return fail("Invalid staff update",400);
  const fields=raw as Record<string,unknown>;
  const current=await env.DB.prepare("SELECT email,role,status FROM staff_users WHERE email=? LIMIT 1").bind(email).first<{email:string;role:string;status:string}>();
  if(!current)return fail("Staff member not found",404);
  if(current.role==="owner")return fail("Owner access cannot be changed from this screen",409);
  const status=fields.status===undefined?current.status:fields.status,role=fields.role===undefined?current.role:fields.role;
  if(status!=="active"&&status!=="disabled")return fail("Status must be active or disabled",400);
  if(!roles.includes(role as typeof roles[number]))return fail("Role must be admin or editor",400);
  const now=Math.floor(Date.now()/1000);
  await env.DB.prepare("UPDATE staff_users SET role=?,status=?,updated_at=? WHERE email=?").bind(role,status,now,email).run();
  if(status==="disabled")await env.DB.prepare("DELETE FROM admin_sessions WHERE email=?").bind(email).run();
  return json({item:{email,role,status,updatedAt:now}},200,cors);
 }
 return fail("Method not allowed",405);
}
