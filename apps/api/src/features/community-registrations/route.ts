import type {Env} from "../../core/env";
import {error,json} from "../../core/http";
import {CommunityRepository,type CommunityStatus} from "./repository";
import {CommunityRegistrationService} from "./service";
type Auth=(request:Request,env:Env)=>Promise<{email:string}|null>;
const statuses:CommunityStatus[]=["new","reviewed","archived"];
const clean=(value:unknown,max:number)=>typeof value==="string"?value.trim().slice(0,max):"";
async function clientHash(request:Request){
 const ip=request.headers.get("CF-Connecting-IP")??"unknown",agent=request.headers.get("user-agent")??"";
 const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(ip+"|"+agent));
 return Array.from(new Uint8Array(digest)).map(byte=>byte.toString(16).padStart(2,"0")).join("");
}
async function consumeRateLimit(env:Env,key:string,now:number){
 const windowSeconds=600,maximum=5,cutoff=now-windowSeconds;
 await env.DB.prepare("DELETE FROM enquiry_rate_limits WHERE window_started < ?").bind(now-86400).run();
 const {results}=await env.DB.prepare("INSERT INTO enquiry_rate_limits (key,window_started,count) VALUES (?, ?, 1) ON CONFLICT(key) DO UPDATE SET window_started=CASE WHEN window_started<=? THEN ? ELSE window_started END,count=CASE WHEN window_started<=? THEN 1 ELSE count+1 END WHERE window_started<=? OR count<? RETURNING count").bind("community:"+key,now,cutoff,now,cutoff,cutoff,maximum).all<{count:number}>();
 return Boolean(results?.length);
}
async function verifyTurnstile(token:string,request:Request,secret:string){
 if(!token)return false;const payload=new URLSearchParams({secret,response:token});const ip=request.headers.get("CF-Connecting-IP");if(ip)payload.set("remoteip",ip);
 try{const response=await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body:payload});if(!response.ok)return false;const result=await response.json() as {success?:boolean};return result.success===true;}catch{return false;}
}
export async function handleCommunityRegistrationRoute(request:Request,env:Env,cors:Record<string,string>,authenticate:Auth):Promise<Response|null>{
 const path=new URL(request.url).pathname,fail=(message:string,status:number)=>error(message,status,cors),repo=new CommunityRepository(env),service=new CommunityRegistrationService();
 if(path==="/api/v1/community-registrations"&&request.method==="POST"){
  let raw:unknown;try{raw=await request.json();}catch{return fail("Invalid JSON body",400);}
  if(!raw||typeof raw!=="object")return fail("Invalid registration details",400);
  const body=raw as Record<string,unknown>;
  if(clean(body.website,200))return json({ok:true},202,cors);
  const parsed=service.parseInput(body);if("error"in parsed)return fail(parsed.error,400);
  if(env.TURNSTILE_SECRET_KEY&&!await verifyTurnstile(clean(body["cf-turnstile-response"],2048),request,env.TURNSTILE_SECRET_KEY))return fail("Please complete the security check and try again.",400);
  const now=Math.floor(Date.now()/1000),hash=await clientHash(request);
  if(!await consumeRateLimit(env,hash,now))return fail("Too many registration attempts. Please wait and try again.",429);
  if(await repo.findByEmail(parsed.input.email))return fail("This email address is already registered.",409);
  const id=crypto.randomUUID();
  try{await repo.create(id,parsed.input,now,hash);}catch{if(await repo.findByEmail(parsed.input.email))return fail("This email address is already registered.",409);return fail("Could not save your registration. Please try again.",500);}
  return json({ok:true,id,confirmationEmail:"not_configured"},201,cors);
 }
 if(!path.startsWith("/api/v1/admin/community-registrations"))return null;
 const admin=await authenticate(request,env);if(!admin)return fail("Unauthorized",401);
 if(path==="/api/v1/admin/community-registrations"&&request.method==="GET"){
  const url=new URL(request.url),status=url.searchParams.get("status");
  if(status&&!statuses.includes(status as CommunityStatus))return fail("Invalid registration status",400);
  const limit=Math.min(100,Math.max(1,Number(url.searchParams.get("limit"))||50)),offset=Math.max(0,Number(url.searchParams.get("offset"))||0),search=clean(url.searchParams.get("q"),120);
  return json({items:await repo.list(status,limit,offset,search||null)},200,cors);
 }
 const match=path.match(/^\/api\/v1\/admin\/community-registrations\/([a-f0-9-]+)$/i);
 if(match&&request.method==="PATCH"){
  let raw:unknown;try{raw=await request.json();}catch{return fail("Invalid JSON body",400);}
  if(!raw||typeof raw!=="object")return fail("Invalid update",400);
  const status=(raw as Record<string,unknown>).status as CommunityStatus;if(!statuses.includes(status))return fail("Invalid registration status",400);
  const result=await repo.update(match[1],status,Math.floor(Date.now()/1000));return result.meta.changes?json({ok:true},200,cors):fail("Registration not found",404);
 }
 if(match&&request.method==="DELETE"){const result=await repo.delete(match[1]);return result.meta.changes?json({ok:true},200,cors):fail("Registration not found",404);}
 return fail("Method not allowed",405);
}