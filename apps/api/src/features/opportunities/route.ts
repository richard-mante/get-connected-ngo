import type {Env} from "../../core/env";
import {error,json} from "../../core/http";
import {OpportunityService} from "./service";
type Auth=(request:Request,env:Env)=>Promise<{email:string}|null>;
const allowedFilters=["q","category","country","educationLevel","opportunityType"] as const;
export async function handleOpportunityRoute(request:Request,env:Env,cors:Record<string,string>,authenticate:Auth):Promise<Response|null>{
 const url=new URL(request.url),path=url.pathname,service=new OpportunityService(env);
 const fail=(message:string,status:number)=>error(message,status,cors);
 if(path==="/api/v1/opportunities"&&request.method==="GET"){
  const filters:Record<string,string>={};
  for(const key of allowedFilters){const value=url.searchParams.get(key)?.trim();if(value){if(value.length>120)return fail("Filter value is too long",400);filters[key]=value;}}
  return json({items:await service.listPublished(filters)},200,cors);
 }
 const publicMatch=path.match(/^\/api\/v1\/opportunities\/([a-z0-9-]+)$/);
 if(publicMatch&&request.method==="GET"){const item=await service.getPublished(publicMatch[1]);return item?json({item},200,cors):fail("Opportunity not found",404);}
 if(!path.startsWith("/api/v1/admin/opportunities"))return null;
 const admin=await authenticate(request,env);if(!admin)return fail("Unauthorized",401);
 if(path==="/api/v1/admin/opportunities"&&request.method==="GET")return json({items:await service.listAdmin()},200,cors);
 if(path==="/api/v1/admin/opportunities"&&request.method==="POST"){
  let raw:unknown;try{raw=await request.json();}catch{return fail("Invalid JSON body",400);}
  const parsed=service.parseInput(raw);if("error"in parsed)return fail(parsed.error,400);
  try{return json({item:await service.create(parsed.input)},201,cors);}catch{return fail("An opportunity with this slug may already exist",409);}
 }
 const edit=path.match(/^\/api\/v1\/admin\/opportunities\/([a-f0-9-]+)$/i);
 if(edit&&request.method==="GET"){const item=await service.getById(edit[1]);return item?json({item},200,cors):fail("Opportunity not found",404);}
 if(edit&&request.method==="PUT"){
  let raw:unknown;try{raw=await request.json();}catch{return fail("Invalid JSON body",400);}
  const parsed=service.parseInput(raw);if("error"in parsed)return fail(parsed.error,400);
  try{const item=await service.update(edit[1],parsed.input);return item?json({item},200,cors):fail("Opportunity not found",404);}catch{return fail("Could not update opportunity; check whether the slug is already in use",409);}
 }
 return fail("Method not allowed",405);
}