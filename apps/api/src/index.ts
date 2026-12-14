import { requireAdmin } from "./core/access";
import { handleStaffRoute } from "./features/staff/route";
import { handleAuthRoute } from "./features/auth/route";
import type { Env } from "./core/env";
import { json, error, securityHeaders } from "./core/http";
import { handleContentRoute } from "./features/content/route";
import { handleMediaRoute } from "./features/media/route";
import { handleEnquiryRoute } from "./features/enquiries/route";
import { handleSettingsRoute } from "./features/settings/route";
import { handleOpportunityRoute } from "./features/opportunities/route";
import { handleCommunityRegistrationRoute } from "./features/community-registrations/route";
import { handleMentorshipRoute } from "./features/mentorship/route";
import { handleMentorshipSessionRoute } from "./features/mentorship/session-route";

function allowedOrigins(env:Env){return (env.ALLOWED_ORIGINS??"").split(",").map(s=>s.trim()).filter(Boolean);}
function adminOrigins(env:Env){return (env.ADMIN_ORIGINS??"").split(",").map(s=>s.trim()).filter(Boolean);}
function corsHeaders(request:Request,env:Env){
 const origin=request.headers.get("Origin")??"";
 const path=new URL(request.url).pathname;
 const protectedRoute=path.startsWith("/api/v1/admin/")||path.startsWith("/api/v1/auth/");
 const originAllowlist=protectedRoute?adminOrigins(env):allowedOrigins(env);
 const headers:Record<string,string>={"vary":"Origin","access-control-allow-methods":"GET,POST,PUT,PATCH,DELETE,OPTIONS","access-control-allow-headers":"content-type,authorization,x-admin-bootstrap-token","access-control-max-age":"86400"};
 if(originAllowlist.includes(origin)){headers["access-control-allow-origin"]=origin;headers["access-control-allow-credentials"]="true";}
 return headers;
}
async function readiness(env:Env){
 const r2SigningConfigured=Boolean(env.R2_ACCOUNT_ID&&env.R2_BUCKET_NAME&&env.R2_ACCESS_KEY_ID&&env.R2_SECRET_ACCESS_KEY);
 const rateLimitSecretConfigured=Boolean(env.RATE_LIMIT_SECRET&&new TextEncoder().encode(env.RATE_LIMIT_SECRET).byteLength>=32);
 const bootstrapEmails=(env.ADMIN_BOOTSTRAP_EMAILS??"").split(",").map(value=>value.trim()).filter(value=>/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(value));
 const bootstrapConfigured=Boolean(env.ADMIN_BOOTSTRAP_TOKEN&&env.ADMIN_BOOTSTRAP_TOKEN.length>=32&&bootstrapEmails.length>0);
 const origins=allowedOrigins(env);
 const apiCorsConfigured=origins.length>0&&origins.every(origin=>{
  try{const parsed=new URL(origin);return parsed.protocol==="https:"&&!parsed.hostname.includes("your-domain.org")&&parsed.hostname!=="localhost"&&parsed.hostname!=="127.0.0.1";}
  catch{return false;}
 });
 const [database,ownerConfigured,mediaBucket]=await Promise.all([
  (async()=>{try{await env.DB.prepare("SELECT COUNT(*) AS count FROM admin_sessions").first();return true;}catch{return false;}})(),
  (async()=>{try{const owner=await env.DB.prepare("SELECT email FROM staff_users WHERE role='owner' AND status='active' AND password_hash IS NOT NULL LIMIT 1").first();return Boolean(owner);}catch{return false;}})(),
  (async()=>{try{await env.MEDIA.list({limit:1});return true;}catch{return false;}})()
 ]);
 const adminOriginList=adminOrigins(env);
 const adminOriginsConfigured=adminOriginList.length>0&&adminOriginList.every(origin=>origins.includes(origin)&&origin.startsWith("https://")&&!origin.includes("your-domain.org"));
 const checks={database,ownerConfigured,mediaBucket,r2SigningConfigured,rateLimitSecretConfigured,bootstrapConfigured:bootstrapConfigured||ownerConfigured,apiCorsConfigured,adminOriginsConfigured};
 return {ok:Object.values(checks).every(Boolean),checks};
}
export default {async fetch(request:Request,env:Env):Promise<Response>{
 const url=new URL(request.url);const path=url.pathname;const cors=corsHeaders(request,env);const fail=(message:string,status:number)=>error(message,status,cors);
 if(request.method==="OPTIONS")return new Response(null,{status:204,headers:{...securityHeaders,...cors}});
 try{
  if(request.method!=="GET"&&request.method!=="HEAD"&&(path.startsWith("/api/v1/admin/")||path.startsWith("/api/v1/auth/"))){
   const origin=request.headers.get("Origin")??"";
   if(!origin||!adminOrigins(env).includes(origin))return fail("Request origin is not allowed",403);
  }
  if(path==="/api/health"&&request.method==="GET")return json({ok:true,service:"get-connected-api"},200,cors);
  if(path==="/api/ready"&&request.method==="GET"){
   const result=await readiness(env);
   return json({service:"get-connected-api",...result},result.ok?200:503,cors);
  }
  if((path==="/api/v1/auth/session"||path==="/api/v1/admin/session")&&request.method==="GET"){const staff=await requireAdmin(request,env);return staff?json({user:staff},200,cors):fail("Unauthorized",401);}
  const authResponse=await handleAuthRoute(request,env,cors);if(authResponse)return authResponse;
  const staffResponse=await handleStaffRoute(request,env,cors);if(staffResponse)return staffResponse;
  const mentorshipSessionResponse=await handleMentorshipSessionRoute(request,env,cors,requireAdmin);if(mentorshipSessionResponse)return mentorshipSessionResponse;
  const mentorshipResponse=await handleMentorshipRoute(request,env,cors,requireAdmin);if(mentorshipResponse)return mentorshipResponse;
  const communityResponse=await handleCommunityRegistrationRoute(request,env,cors,requireAdmin);if(communityResponse)return communityResponse;
  const opportunityResponse=await handleOpportunityRoute(request,env,cors,requireAdmin);if(opportunityResponse)return opportunityResponse;
  const contentResponse=await handleContentRoute(request,env,cors,requireAdmin);if(contentResponse)return contentResponse;
  const enquiryResponse=await handleEnquiryRoute(request,env,cors,requireAdmin);if(enquiryResponse)return enquiryResponse;
  const settingsResponse=await handleSettingsRoute(request,env,cors,requireAdmin);if(settingsResponse)return settingsResponse;
  const mediaResponse=await handleMediaRoute(request,env,cors,requireAdmin);if(mediaResponse)return mediaResponse;
  return fail("Not found",404);
 }catch{return fail("Internal server error",500);}
}};
