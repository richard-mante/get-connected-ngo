import type {Env} from "../../core/env";
import {error,json} from "../../core/http";
import {mentorshipSessionRegistrationSchema} from "@get-connected/shared/schemas";
import {ContentRepository} from "../content/repository";
import {MentorshipSessionRepository,type SessionRegistrationStatus} from "./session-repository";
type Auth=(request:Request,env:Env)=>Promise<{email:string}|null>;
const statuses:SessionRegistrationStatus[]=["new","confirmed","cancelled"];
const clean=(value:unknown,max:number)=>typeof value==="string"?value.trim().slice(0,max):"";
async function verifyTurnstile(token:string,request:Request,secret:string){
 if(!token)return false;
 const payload=new URLSearchParams({secret,response:token});
 const ip=request.headers.get("CF-Connecting-IP");if(ip)payload.set("remoteip",ip);
 try{const response=await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body:payload});if(!response.ok)return false;const result=await response.json() as {success?:boolean};return result.success===true;}catch{return false;}
}
async function clientHash(request:Request){const ip=request.headers.get("CF-Connecting-IP")??"unknown",agent=request.headers.get("user-agent")??"";const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(ip+"|"+agent));return Array.from(new Uint8Array(digest)).map(byte=>byte.toString(16).padStart(2,"0")).join("");}
async function consumeRateLimit(env:Env,key:string,now:number){const cutoff=now-600,maximum=5;await env.DB.prepare("DELETE FROM enquiry_rate_limits WHERE window_started < ?").bind(now-86400).run();const {results}=await env.DB.prepare("INSERT INTO enquiry_rate_limits (key,window_started,count) VALUES (?, ?, 1) ON CONFLICT(key) DO UPDATE SET window_started=CASE WHEN window_started<=? THEN ? ELSE window_started END,count=CASE WHEN window_started<=? THEN 1 ELSE count+1 END WHERE window_started<=? OR count<? RETURNING count").bind("session-registration:"+key,now,cutoff,now,cutoff,cutoff,maximum).all<{count:number}>();return Boolean(results?.length);}
export async function handleMentorshipSessionRoute(request:Request,env:Env,cors:Record<string,string>,authenticate:Auth):Promise<Response|null>{
 const path=new URL(request.url).pathname,fail=(message:string,status:number)=>error(message,status,cors),repo=new MentorshipSessionRepository(env);
 const publicMatch=path.match(/^\/api\/v1\/mentorship\/sessions\/([a-z0-9-]+)\/registrations$/);
 if(publicMatch&&request.method==="POST"){
  let raw:unknown;try{raw=await request.json();}catch{return fail("Invalid JSON body",400);}
  if(!raw||typeof raw!=="object")return fail("Invalid registration details",400);
  const body=raw as Record<string,unknown>;if(clean(body.website,200))return json({ok:true},202,cors);
  const parsed=mentorshipSessionRegistrationSchema.safeParse(body);if(!parsed.success)return fail("Please check your name, email, country and consent.",400);
  const content=await new ContentRepository(env).findPublishedBySlug(publicMatch[1]);
  if(!content||content.type!=="event"||content.metadata?.eventCategory!=="mentorship_session")return fail("Mentorship session not found",404);
  const startAt=content.metadata.startAt;if(!startAt||!Number.isFinite(Date.parse(startAt)))return fail("This session does not have a valid start time.",409);
  if(Date.parse(startAt)<=Date.now())return fail("Registration for this session has closed.",410);
  if(env.TURNSTILE_SECRET_KEY&&!await verifyTurnstile(clean(body["cf-turnstile-response"],2048),request,env.TURNSTILE_SECRET_KEY))return fail("Please complete the security check and try again.",400);
  const now=Math.floor(Date.now()/1000),hash=await clientHash(request);if(!await consumeRateLimit(env,hash,now))return fail("Too many registration attempts. Please wait and try again.",429);
  if(await repo.findBySessionEmail(content.id,parsed.data.email))return fail("This email is already registered for this session.",409);
  const id=crypto.randomUUID();try{await repo.create(id,content.id,content.slug,parsed.data,now);}catch{if(await repo.findBySessionEmail(content.id,parsed.data.email))return fail("This email is already registered for this session.",409);return fail("Could not save your registration. Please try again.",500);}
  return json({ok:true,id,confirmationEmail:"not_configured"},201,cors);
 }
 if(!path.startsWith("/api/v1/admin/mentorship-session-registrations"))return null;
 const admin=await authenticate(request,env);if(!admin)return fail("Unauthorized",401);
 if(path==="/api/v1/admin/mentorship-session-registrations"&&request.method==="GET"){
  const url=new URL(request.url),status=url.searchParams.get("status"),sessionSlug=clean(url.searchParams.get("sessionSlug"),100)||null;
  if(status&&!statuses.includes(status as SessionRegistrationStatus))return fail("Invalid registration status",400);
  const limit=Math.min(100,Math.max(1,Number(url.searchParams.get("limit"))||50)),offset=Math.max(0,Number(url.searchParams.get("offset"))||0),search=clean(url.searchParams.get("q"),120);
  return json({items:await repo.list(sessionSlug,status,limit,offset,search||null)},200,cors);
 }
 const match=path.match(/^\/api\/v1\/admin\/mentorship-session-registrations\/([a-f0-9-]+)$/i);
 if(match&&request.method==="PATCH"){let raw:unknown;try{raw=await request.json();}catch{return fail("Invalid JSON body",400);}if(!raw||typeof raw!=="object")return fail("Invalid update",400);const status=(raw as Record<string,unknown>).status as SessionRegistrationStatus;if(!statuses.includes(status))return fail("Invalid registration status",400);const result=await repo.update(match[1],status,Math.floor(Date.now()/1000));return result.meta.changes?json({ok:true},200,cors):fail("Registration not found",404);}
 if(match&&request.method==="DELETE"){const result=await repo.delete(match[1]);return result.meta.changes?json({ok:true},200,cors):fail("Registration not found",404);}
 return fail("Method not allowed",405);
}