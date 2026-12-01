import type {Env} from "../../core/env";
import {error,json} from "../../core/http";
type Auth=(request:Request,env:Env)=>Promise<{email:string}|null>;
const homeContentKeys=["heroEyebrow","heroTitleLine","heroTitleEmphasis","heroDescription","heroFoot","heroPrimaryLinkText","heroSecondaryLinkText","heroImageId","heroImageAlt","heroPhotoNoteTop","heroPhotoNoteBottom","heroFloatNoteLine1","heroFloatNoteLine2","introLabel","introTitle","introEmphasis","introDescription","introLinkText","introFooter","workLabel","workTitleLine","workTitleEmphasis","workDescription","workCard1Category","workCard1Title","workCard1ImageId","workCard1ImageAlt","workCard2Category","workCard2Title","workCard2ImageId","workCard2ImageAlt","workNote","workNoteLinkText","statementEyebrow","statementTitleLine","statementTitleEmphasis","statementFooterLeft","statementFooterRight","storiesLabel","storiesTitleLine","storiesTitleEmphasis","storiesDescription","storiesEmptyText","eventsLabel","eventsTitleLine","eventsTitleEmphasis","eventsDescription","eventsEmptyText","ctaEyebrow","ctaTitleLine","ctaTitleEmphasis","ctaDescription"] as const;
type HomeContent=Record<(typeof homeContentKeys)[number],string>;
const defaultHomeContent:HomeContent={
 heroEyebrow:"Your network is your net worth",heroTitleLine:"No one should have to",heroTitleEmphasis:"grow alone.",heroDescription:"A conversation can open a door. Someone believing in you can change what you think is possible. Get Connected brings young people, communities, and opportunity closer—so more people can find the support, confidence, and room to shape their future.",heroFoot:"Every future deserves a chance",heroPrimaryLinkText:"Get involved",heroSecondaryLinkText:"Explore our work",heroImageId:"",heroImageAlt:"Community members gathering together",heroPhotoNoteTop:"Small steps.",heroPhotoNoteBottom:"Shared futures.",heroFloatNoteLine1:"Connection is",heroFloatNoteLine2:"where change begins.",
 introLabel:"Our belief",introTitle:"We start by",introEmphasis:"showing up.",introDescription:"Sometimes the thing that changes a life is not a grand gesture. It is someone who listens, a door that opens, or a chance to discover what you are capable of. We believe every young person deserves those moments.",introLinkText:"Discover our purpose",introFooter:"Community is our starting point",
 workLabel:"Our programs",workTitleLine:"Building possibility,",workTitleEmphasis:"together.",workDescription:"Real progress grows from listening, learning, and working side by side.",workCard1Category:"COMMUNITY",workCard1Title:"Stronger, together",workCard1ImageId:"",workCard1ImageAlt:"People working together around a table",workCard2Category:"OPPORTUNITY",workCard2Title:"Room to become",workCard2ImageId:"",workCard2ImageAlt:"Young people learning together",workNote:"Our programs and priorities will be shaped by the needs and voices of the communities we serve.",workNoteLinkText:"Explore published programs",
 statementEyebrow:"The heart of Get Connected",statementTitleLine:"Belief in someone",statementTitleEmphasis:"can change everything.",statementFooterLeft:"Listen deeply. Act together.",statementFooterRight:"Make room for possibility.",
 storiesLabel:"Stories from our community",storiesTitleLine:"Every connection",storiesTitleEmphasis:"has a story.",storiesDescription:"Meet the people, ideas, and moments behind our shared progress.",storiesEmptyText:"Stories from our community will appear here as Get Connected publishes updates.",eventsLabel:"Gather with us",eventsTitleLine:"Moments to",eventsTitleEmphasis:"come together.",eventsDescription:"See activities and events published by Get Connected.",eventsEmptyText:"Events will appear here when Get Connected publishes them.",
 ctaEyebrow:"There's a place for you here",ctaTitleLine:"There is room",ctaTitleEmphasis:"for you here.",ctaDescription:"Bring your time, your experience, your ideas, or your willingness to listen. You do not have to change the whole world to help change another person’s world."
};
const keys=["organizationName","contactEmail","contactPhone","publicAddress","websiteUrl","facebookUrl","instagramUrl","linkedinUrl","footerText","defaultSeoTitle","defaultSeoDescription","volunteerRecruitmentEnabled","homeContent"] as const;
type Settings=Record<(typeof keys)[number],string>;
const defaults:Settings={organizationName:"Get Connected",contactEmail:"",contactPhone:"",publicAddress:"",websiteUrl:"",facebookUrl:"",instagramUrl:"",linkedinUrl:"",footerText:"Your network is your net worth.",defaultSeoTitle:"Get Connected — Your network is your net worth",defaultSeoDescription:"Get Connected brings young people, communities, and opportunity closer—helping every young person find support, belonging, and room to grow.",volunteerRecruitmentEnabled:"false",homeContent:JSON.stringify(defaultHomeContent)};
function parseRows(rows:Array<{key:string;value:string}>):Settings{const result={...defaults};for(const row of rows){if(keys.includes(row.key as typeof keys[number]))result[row.key as keyof Settings]=row.value;}return result;}
async function read(env:Env){const {results}=await env.DB.prepare("SELECT key,value FROM organization_settings").all<{key:string;value:string}>();return parseRows(results??[]);}
export async function handleSettingsRoute(request:Request,env:Env,cors:Record<string,string>,authenticate:Auth):Promise<Response|null>{
 const path=new URL(request.url).pathname;const fail=(message:string,status:number)=>error(message,status,cors);
 if(path==="/api/v1/settings"&&request.method==="GET"){return json({settings:await read(env)},200,cors);}
 if(path!=="/api/v1/admin/settings")return null;
 const admin=await authenticate(request,env);if(!admin)return fail("Unauthorized",401);
 if(request.method==="GET")return json({settings:await read(env)},200,cors);
 if(request.method==="PUT"){
  let raw:unknown;try{raw=await request.json();}catch{return fail("Invalid JSON body",400);}
  if(!raw||typeof raw!=="object"||Array.isArray(raw))return fail("Settings must be an object",400);
  const input=(raw as {settings?:unknown}).settings;
  if(!input||typeof input!=="object"||Array.isArray(input))return fail("Missing settings object",400);
  const record=input as Record<string,unknown>;
  if(Object.keys(record).some(key=>!keys.includes(key as typeof keys[number])))return fail("Unknown settings field",400);
  for(const [key,value] of Object.entries(record)){
   const maximum=key==="homeContent"?30000:2000;
   if(typeof value!=="string"||value.length>maximum)return fail("Invalid value for "+key,400);
   if(key==="volunteerRecruitmentEnabled"&&value!=="true"&&value!=="false")return fail("Invalid volunteer recruitment setting",400);
   if(key==="contactEmail"&&value&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))return fail("Invalid contact email",400);
   if(["websiteUrl","facebookUrl","instagramUrl","linkedinUrl"].includes(key)&&value){
    try{const url=new URL(value);if(url.protocol!=="https:"&&url.protocol!=="http:")return fail("Invalid URL for "+key,400);}
    catch{return fail("Invalid URL for "+key,400);}
   }
   if(key==="homeContent"){
    let home:unknown;try{home=JSON.parse(value);}catch{return fail("Website content must be valid JSON",400);}
    if(!home||typeof home!=="object"||Array.isArray(home))return fail("Website content must be an object",400);
    const fields=home as Record<string,unknown>;
    if(Object.keys(fields).some(field=>!homeContentKeys.includes(field as typeof homeContentKeys[number])))return fail("Unknown website content field",400);
    if(Object.values(fields).some(field=>typeof field!=="string"||field.length>1500))return fail("Website content fields must be text under 1500 characters",400);
    for(const imageKey of ["heroImageId","workCard1ImageId","workCard2ImageId"]){
     const mediaId=fields[imageKey];
     if(typeof mediaId!=="string"||!mediaId)continue;
     if(!/^[a-f0-9-]{36}$/i.test(mediaId))return fail("Invalid selected media ID",400);
     const media=await env.DB.prepare("SELECT id FROM media WHERE id=? AND visibility='public' AND content_type LIKE 'image/%' LIMIT 1").bind(mediaId).first();
     if(!media)return fail("Homepage images must be selected from public image media",400);
    }
   }
  }
  if("organizationName" in record&&typeof record.organizationName==="string"&&!record.organizationName.trim())return fail("Organization name cannot be empty",400);
  const now=Math.floor(Date.now()/1000);
  const statements=Object.entries(record).map(([key,value])=>env.DB.prepare("INSERT INTO organization_settings (key,value,updated_at) VALUES (?,?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at").bind(key,value,now));
  if(statements.length)await env.DB.batch(statements);
  return json({settings:await read(env)},200,cors);
 }
 return fail("Method not allowed",405);
}
