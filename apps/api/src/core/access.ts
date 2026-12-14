import type {Env} from "./env";
import {digestToken} from "./password";
export type StaffRole="owner"|"admin"|"editor";
export type StaffIdentity={email:string;role:StaffRole};
export const SESSION_COOKIE="gc_admin_session";
export const SESSION_SECONDS=60*60*24*7;
export function readSessionCookie(request:Request){
 const cookie=request.headers.get("cookie")??"";
 const item=cookie.split(";").map(value=>value.trim()).find(value=>value.startsWith(SESSION_COOKIE+"="));
 return item?item.slice(SESSION_COOKIE.length+1):"";
}
export function sessionCookie(token:string,maxAge=SESSION_SECONDS){
 return `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=None`;
}
export async function requireAdmin(request:Request,env:Env):Promise<StaffIdentity|null>{
 const token=readSessionCookie(request);if(!token)return null;
 try{
  const tokenHash=await digestToken(token),now=Math.floor(Date.now()/1000);
  const staff=await env.DB.prepare("SELECT s.email,u.role FROM admin_sessions s JOIN staff_users u ON u.email=s.email WHERE s.token_hash=? AND s.expires_at>? AND u.status='active' LIMIT 1").bind(tokenHash,now).first<{email:string;role:StaffRole}>();
  if(!staff||(staff.role!=="owner"&&staff.role!=="admin"&&staff.role!=="editor"))return null;
  if(staff.role==="editor"){
   const path=new URL(request.url).pathname;
   const contentAccess=path.startsWith("/api/v1/admin/content");
   const mediaAccess=path.startsWith("/api/v1/admin/media")&&request.method!=="DELETE";
   const sessionAccess=(path==="/api/v1/auth/session"||path==="/api/v1/admin/session")&&request.method==="GET";
   if(!contentAccess&&!mediaAccess&&!sessionAccess)return null;
  }
  return {email:staff.email,role:staff.role};
 }catch{return null;}
}
export async function requireOwner(request:Request,env:Env){
 const staff=await requireAdmin(request,env);
 return staff?.role==="owner"?staff:null;
}
