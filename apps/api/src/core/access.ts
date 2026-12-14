import {createRemoteJWKSet,jwtVerify} from "jose";
import type {Env} from "./env";

let jwks:ReturnType<typeof createRemoteJWKSet>|undefined;
function issuerFor(env:Env){return env.ACCESS_TEAM_DOMAIN.replace(/\/$/,"");}
function getJwks(env:Env){if(!jwks)jwks=createRemoteJWKSet(new URL("/cdn-cgi/access/certs",issuerFor(env)));return jwks;}

export type StaffRole="owner"|"admin"|"editor";
export type StaffIdentity={email:string;role:StaffRole};
function bootstrapEmails(env:Env){
 return new Set((env.ADMIN_BOOTSTRAP_EMAILS??"").split(",").map(value=>value.trim().toLowerCase()).filter(value=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)));
}
export async function requireAdmin(request:Request,env:Env):Promise<StaffIdentity|null>{
 const token=request.headers.get("cf-access-jwt-assertion");
 if(!token||!env.ACCESS_TEAM_DOMAIN||!env.ACCESS_AUD)return null;
 try{
  const {payload}=await jwtVerify(token,getJwks(env),{issuer:issuerFor(env),audience:env.ACCESS_AUD});
  const email=typeof payload.email==="string"?payload.email.trim().toLowerCase():"";
  if(!email)return null;
  if(bootstrapEmails(env).has(email)){
   await env.DB.prepare("INSERT INTO staff_users (email,role,status,created_at,updated_at) VALUES (?,'owner','active',?,?) ON CONFLICT(email) DO UPDATE SET role='owner',status='active',updated_at=excluded.updated_at").bind(email,Math.floor(Date.now()/1000),Math.floor(Date.now()/1000)).run();
  }
  const staff=await env.DB.prepare("SELECT email,role FROM staff_users WHERE email=? AND status='active' LIMIT 1").bind(email).first<{email:string;role:StaffRole}>();
  if(!staff||(staff.role!=="owner"&&staff.role!=="admin"&&staff.role!=="editor"))return null;
  if(staff.role==="editor"){
   const path=new URL(request.url).pathname;
   const contentAccess=path.startsWith("/api/v1/admin/content");
   const mediaAccess=path.startsWith("/api/v1/admin/media")&&request.method!=="DELETE";
   const sessionAccess=path==="/api/v1/admin/session"&&request.method==="GET";
   if(!contentAccess&&!mediaAccess&&!sessionAccess)return null;
  }
  return {email:staff.email,role:staff.role};
 }catch{return null;}
}
export async function requireOwner(request:Request,env:Env){
 const staff=await requireAdmin(request,env);
 return staff?.role==="owner"?staff:null;
}
