import type {Env} from "../../core/env";
import {error,json} from "../../core/http";
import {requireOwner} from "../../core/access";
import {hashPassword} from "../../core/password";

const validEmail=(value:string)=>value.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const roles=["admin","editor"] as const;
const validPassword=(value:string)=>value.length>=12&&value.length<=128;

export async function handleStaffRoute(request:Request,env:Env,cors:Record<string,string>):Promise<Response|null>{
 const path=new URL(request.url).pathname;
 if(!path.startsWith("/api/v1/admin/staff"))return null;
 const fail=(message:string,status:number)=>error(message,status,cors);
 const owner=await requireOwner(request,env);
 if(!owner)return fail("Owner access required",403);

 if(path==="/api/v1/admin/staff"&&request.method==="GET"){
  const {results:items}=await env.DB.prepare("SELECT email,role,status,created_at AS createdAt,updated_at AS updatedAt FROM staff_users ORDER BY created_at ASC").all<Record<string,unknown>>();
  return json({items},200,cors);
 }

 if(path==="/api/v1/admin/staff"&&request.method==="POST"){
  let raw:unknown;try{raw=await request.json();}catch{return fail("Invalid JSON body",400);}
  if(!raw||typeof raw!=="object")return fail("Invalid staff details",400);
  const fields=raw as Record<string,unknown>;
  const email=String(fields.email??"").trim().toLowerCase();
  const password=String(fields.password??"");
  const role=fields.role===undefined?"admin":fields.role;
  if(!validEmail(email))return fail("Enter a valid staff email address",400);
  if(!validPassword(password))return fail("Use a password with at least 12 characters",400);
  if(!roles.includes(role as typeof roles[number]))return fail("Role must be admin or editor",400);
  const existing=await env.DB.prepare("SELECT role FROM staff_users WHERE email=? LIMIT 1").bind(email).first<{role:string}>();
  if(existing?.role==="owner")return fail("The owner account cannot be changed here",409);
  const now=Math.floor(Date.now()/1000);
  const passwordHash=await hashPassword(password);
  await env.DB.batch([
   env.DB.prepare("INSERT INTO staff_users (email,role,status,created_at,updated_at,password_hash) VALUES (?,?,'active',?,?,?) ON CONFLICT(email) DO UPDATE SET role=excluded.role,status='active',password_hash=excluded.password_hash,updated_at=excluded.updated_at").bind(email,role,now,now,passwordHash),
   env.DB.prepare("DELETE FROM admin_sessions WHERE email=?").bind(email)
  ]);
  return json({item:{email,role,status:"active",updatedAt:now}},201,cors);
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
  const status=fields.status===undefined?current.status:fields.status;
  const role=fields.role===undefined?current.role:fields.role;
  if(status!=="active"&&status!=="disabled")return fail("Status must be active or disabled",400);
  if(!roles.includes(role as typeof roles[number]))return fail("Role must be admin or editor",400);
  const now=Math.floor(Date.now()/1000);
  await env.DB.prepare("UPDATE staff_users SET role=?,status=?,updated_at=? WHERE email=?").bind(role,status,now,email).run();
  if(status==="disabled")await env.DB.prepare("DELETE FROM admin_sessions WHERE email=?").bind(email).run();
  return json({item:{email,role,status,updatedAt:now}},200,cors);
 }
 return fail("Method not allowed",405);
}
