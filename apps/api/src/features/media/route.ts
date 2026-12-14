import type {Env} from "../../core/env";
import {error,json,securityHeaders} from "../../core/http";
import {presignR2Put} from "./s3-signing";
type Auth=(request:Request,env:Env)=>Promise<{email:string}|null>;
const mimeExt:Record<string,string>={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif","video/mp4":"mp4","video/webm":"webm","application/pdf":"pdf"};
const maxUpload=20*1024*1024;
async function homepageReferences(env:Env,id:string){const row=await env.DB.prepare("SELECT value FROM organization_settings WHERE key='homeContent' LIMIT 1").first<{value:string}>();if(!row)return false;try{const home=JSON.parse(row.value) as Record<string,unknown>;return ["heroImageId","workCard1ImageId","workCard2ImageId"].some(key=>home[key]===id);}catch{return false;}}
async function contentReferences(env:Env,id:string){return Boolean(await env.DB.prepare("SELECT id FROM content WHERE body LIKE ? OR metadata LIKE ? LIMIT 1").bind(`%/media/${id}%`, `%${id}%`).first());}
function safeFilename(name:string){return name.replace(/[^a-zA-Z0-9._ -]/g,"_").slice(0,180)||"upload";}
async function readJson(request:Request){try{return await request.json() as unknown;}catch{return null;}}
export async function handleMediaRoute(request:Request,env:Env,cors:Record<string,string>,authenticate:Auth):Promise<Response|null>{
 const url=new URL(request.url);const path=url.pathname;const fail=(message:string,status:number)=>error(message,status,cors);
 try{
  const publicMedia=path.match(/^\/media\/([a-f0-9-]+)$/i);
  if(publicMedia&&request.method==="GET"){
   const record=await env.DB.prepare("SELECT object_key,content_type,filename FROM media WHERE id = ? AND visibility = 'public' LIMIT 1").bind(publicMedia[1]).first<{object_key:string;content_type:string;filename:string}>();
   if(!record)return fail("Media not found",404);
   const object=await env.MEDIA.get(record.object_key);if(!object)return fail("Media not found",404);
   const headers=new Headers({...securityHeaders,...cors});headers.set("content-type",record.content_type);headers.set("cache-control","public, max-age=60, s-maxage=60");headers.set("x-content-type-options","nosniff");
   if(record.content_type==="application/pdf")headers.set("content-disposition",`inline; filename="${safeFilename(record.filename)}"`);
   return new Response(object.body,{headers});
  }
  if(path.startsWith("/api/v1/admin/media")){
   const admin=await authenticate(request,env);if(!admin)return fail("Unauthorized",401);
   if(path==="/api/v1/admin/media"&&request.method==="GET"){
    const {results}=await env.DB.prepare("SELECT id,filename,content_type AS contentType,size,alt,caption,width,height,visibility,created_at AS createdAt FROM media ORDER BY created_at DESC LIMIT 300").all<Record<string,unknown>>();
    return json({items:results.map(item=>({...item,url:item.visibility==="public"?new URL(`/media/${item.id}`,request.url).toString():new URL(`/api/v1/admin/media/${item.id}/file`,request.url).toString()}))},200,cors);
   }
   const editMedia=path.match(/^\/api\/v1\/admin\/media\/([a-f0-9-]+)$/i);
   if(editMedia&&request.method==="PATCH"){
    const raw=await readJson(request);if(!raw||typeof raw!=="object")return fail("Invalid media fields",400);
    const fields=raw as Record<string,unknown>;
    const record=await env.DB.prepare("SELECT content_type,alt,caption,visibility FROM media WHERE id=? LIMIT 1").bind(editMedia[1]).first<{content_type:string;alt:string|null;caption:string|null;visibility:string}>();
    if(!record)return fail("Media not found",404);
    const alt=typeof fields.alt==="string"?fields.alt.trim().slice(0,300):record.alt;
    const caption=typeof fields.caption==="string"?fields.caption.trim().slice(0,500):record.caption;
    const visibility=typeof fields.visibility==="string"?fields.visibility:record.visibility;
    if(visibility!=="private"&&visibility!=="public")return fail("Invalid visibility",400);
    if(record.content_type.startsWith("image/")&&visibility==="public"&&!alt)return fail("Add alt text before publishing an image",400);
    if(visibility==="private"&&await contentReferences(env,editMedia[1]))return fail("This media is referenced by CMS content. Remove it from the content before making it private.",409);
    if(visibility==="private"&&await homepageReferences(env,editMedia[1]))return fail("This image is selected on the homepage. Choose a different image in Website content before making it private.",409);
    const now=Math.floor(Date.now()/1000);
    await env.DB.prepare("UPDATE media SET alt=?,caption=?,visibility=?,updated_at=? WHERE id=?").bind(alt||null,caption||null,visibility,now,editMedia[1]).run();
    return json({item:{id:editMedia[1],alt:alt||null,caption:caption||null,visibility,updatedAt:now}},200,cors);
   }
   if(editMedia&&request.method==="DELETE"){
    const record=await env.DB.prepare("SELECT object_key FROM media WHERE id=? LIMIT 1").bind(editMedia[1]).first<{object_key:string}>();
    if(!record)return fail("Media not found",404);
    if(await contentReferences(env,editMedia[1]))return fail("This media is referenced by CMS content. Remove it from the content before deleting.",409);
    if(await homepageReferences(env,editMedia[1]))return fail("This image is selected on the homepage. Choose a different image in Website content before deleting it.",409);
    await env.MEDIA.delete(record.object_key);
    await env.DB.prepare("DELETE FROM media WHERE id=?").bind(editMedia[1]).run();
    return new Response(null,{status:204,headers:{...securityHeaders,...cors}});
   }
   if(path==="/api/v1/admin/media/presign"&&request.method==="POST"){
    const raw=await readJson(request);if(!raw||typeof raw!=="object")return fail("Invalid upload request",400);
    const fields=raw as Record<string,unknown>;
    const filename=typeof fields.filename==="string"?safeFilename(fields.filename):"upload";
    const contentType=typeof fields.contentType==="string"?fields.contentType:"";
    const size=typeof fields.size==="number"?fields.size:Number(fields.size);
    const ext=mimeExt[contentType];
    if(!ext)return fail("File type is not supported",415);
    if(!Number.isInteger(size)||size<1)return fail("Invalid file size",400);
    if(size>maxUpload)return fail("Maximum upload size is 20 MB",413);
    const visibility=String(fields.visibility??"private");
    if(visibility!=="private"&&visibility!=="public")return fail("Invalid visibility",400);
    const alt=String(fields.alt??"").trim().slice(0,300);
    const caption=String(fields.caption??"").trim().slice(0,500);
    if(contentType.startsWith("image/")&&visibility==="public"&&!alt)return fail("Add alt text before publishing an image",400);
    const mediaId=crypto.randomUUID();
    const objectKey=`media/${mediaId}.${ext}`;
    try{
     const uploadUrl=await presignR2Put({
      accountId:env.R2_ACCOUNT_ID,
      bucket:env.R2_BUCKET_NAME,
      accessKeyId:env.R2_ACCESS_KEY_ID,
      secretAccessKey:env.R2_SECRET_ACCESS_KEY,
      key:objectKey,
      contentType,
      expiresIn:300
     });
     return json({upload:{mediaId,objectKey,uploadUrl,expiresIn:300,headers:{"Content-Type":contentType},filename,contentType,size,alt:alt||null,caption:caption||null,visibility}},201,cors);
    }catch{return fail("Could not create a signed upload URL. Check the R2 S3 credentials and account configuration.",500);}
   }
   if(path==="/api/v1/admin/media/complete"&&request.method==="POST"){
    const raw=await readJson(request);if(!raw||typeof raw!=="object")return fail("Invalid upload completion request",400);
    const fields=raw as Record<string,unknown>;
    const mediaId=typeof fields.mediaId==="string"?fields.mediaId:"";
    if(!/^[a-f0-9-]{36}$/i.test(mediaId))return fail("Invalid media ID",400);
    const filename=typeof fields.filename==="string"?safeFilename(fields.filename):"upload";
    const contentType=typeof fields.contentType==="string"?fields.contentType:"";
    const ext=mimeExt[contentType];
    const size=typeof fields.size==="number"?fields.size:Number(fields.size);
    const objectKey=`media/${mediaId}.${ext??"invalid"}`;
    if(!ext||fields.objectKey!==objectKey)return fail("Invalid media object key or file type",400);
    if(!Number.isInteger(size)||size<1)return fail("Invalid file size",400);
    if(size>maxUpload)return fail("Maximum upload size is 20 MB",413);
    const visibility=String(fields.visibility??"private");
    if(visibility!=="private"&&visibility!=="public")return fail("Invalid visibility",400);
    const alt=String(fields.alt??"").trim().slice(0,300);
    const caption=String(fields.caption??"").trim().slice(0,500);
    if(contentType.startsWith("image/")&&visibility==="public"&&!alt)return fail("Add alt text before publishing an image",400);
    const object=await env.MEDIA.head(objectKey);
    if(!object)return fail("Uploaded object was not found in R2",404);
    if(object.size!==size||object.httpMetadata?.contentType!==contentType)return fail("Uploaded object does not match the requested file details",400);
    const now=Math.floor(Date.now()/1000);
    try{
     await env.DB.prepare("INSERT INTO media (id,object_key,filename,content_type,size,alt,caption,width,height,visibility,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)").bind(mediaId,objectKey,filename,contentType,size,alt||null,caption||null,null,null,visibility,now,now).run();
    }catch{
     let existingRecord:{id:string}|null=null;
     let lookupSucceeded=false;
     try{existingRecord=await env.DB.prepare("SELECT id FROM media WHERE id=? LIMIT 1").bind(mediaId).first<{id:string}>();lookupSucceeded=true;}catch{}
     if(lookupSucceeded&&!existingRecord){try{await env.MEDIA.delete(objectKey);}catch{}}
     return fail(existingRecord?"Media metadata already exists; the existing asset was retained.":lookupSucceeded?"Could not save media metadata. Cleanup of the unregistered upload was attempted.":"Could not confirm media metadata state; the uploaded file was retained for safety.",500);
    }
    const item={id:mediaId,filename,contentType,size,alt:alt||null,caption:caption||null,visibility,url:visibility==="public"?new URL(`/media/${mediaId}`,request.url).toString():new URL(`/api/v1/admin/media/${mediaId}/file`,request.url).toString(),createdAt:now};
    return json({item},201,cors);
   }
   const adminMediaFile=path.match(/^\/api\/v1\/admin\/media\/([a-f0-9-]+)\/file$/i);
   if(adminMediaFile&&request.method==="GET"){
    const record=await env.DB.prepare("SELECT object_key,content_type,filename FROM media WHERE id=? LIMIT 1").bind(adminMediaFile[1]).first<{object_key:string;content_type:string;filename:string}>();
    if(!record)return fail("Media not found",404);const object=await env.MEDIA.get(record.object_key);if(!object)return fail("Media not found",404);
    const headers=new Headers({...securityHeaders,...cors});headers.set("content-type",record.content_type);headers.set("cache-control","private, no-store");headers.set("x-content-type-options","nosniff");headers.set("content-disposition",`inline; filename="${safeFilename(record.filename)}"`);
    return new Response(object.body,{headers});
   }
  }
  return path.startsWith("/media/")||path.startsWith("/api/v1/admin/media")?fail("Not found",404):null;
 }catch{return fail("Internal server error",500);}
}
