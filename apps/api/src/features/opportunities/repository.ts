import type {Env} from "../../core/env";
export type OpportunityRecord={id:string;title:string;slug:string;summary:string;description:string;category:string;country:string;educationLevel:string;opportunityType:string;deadline:string;eligibility:string;requirements:string[];instructions:string;applicationUrl:string|null;status:string;publishedAt:number|null;createdAt:number;updatedAt:number};
type OpportunityInput={title:string;slug:string;summary:string;description:string;category:string;country:string;educationLevel:string;opportunityType:string;deadline:string;eligibility:string;requirements:string[];instructions:string;applicationUrl?:string;status:string};
type Filters={q?:string;category?:string;country?:string;educationLevel?:string;opportunityType?:string};
function decode(row:unknown):OpportunityRecord|null{
 if(!row||typeof row!=="object")return null;
 const value=row as Record<string,unknown>;let requirements:string[]=[];
 if(typeof value.requirements==="string"){try{const parsed=JSON.parse(value.requirements);if(Array.isArray(parsed))requirements=parsed.filter((item):item is string=>typeof item==="string");}catch{}}
 return {...value,requirements} as OpportunityRecord;
}
function deadlineStatus(deadline:string,today:string){
 if(deadline<today)return "closed";
 const days=Math.floor((Date.parse(deadline+"T00:00:00.000Z")-Date.parse(today+"T00:00:00.000Z"))/86400000);
 return days<=7?"closing-soon":"open";
}
export class OpportunityRepository{
 constructor(private env:Env){}
 async listPublished(filters:Filters){
  const where=["status=?"];const values:unknown[]=["published"];
  if(filters.q){where.push("(LOWER(title) LIKE ? OR LOWER(summary) LIKE ? OR LOWER(description) LIKE ?)");const term="%"+filters.q.toLowerCase()+"%";values.push(term,term,term);}
  for(const [key,column] of [["category","category"],["country","country"],["educationLevel","education_level"],["opportunityType","opportunity_type"]] as const){const value=filters[key];if(value){where.push("LOWER("+column+")=LOWER(?)");values.push(value);}}
  const today=new Date().toISOString().slice(0,10);
  const {results}=await this.env.DB.prepare("SELECT id,title,slug,summary,description,category,country,education_level AS educationLevel,opportunity_type AS opportunityType,deadline,eligibility,requirements,instructions,application_url AS applicationUrl,published_at AS publishedAt,created_at AS createdAt,updated_at AS updatedAt FROM opportunities WHERE "+where.join(" AND ")+" ORDER BY CASE WHEN deadline < ? THEN 1 ELSE 0 END ASC, deadline ASC, published_at DESC LIMIT 100").bind(...values,today).all();
  return (results??[]).map(row=>{const item=decode(row);return item?{...item,deadlineStatus:deadlineStatus(item.deadline,today)}:null;}).filter(Boolean);
 }
 async findPublishedBySlug(slug:string){
  const row=await this.env.DB.prepare("SELECT id,title,slug,summary,description,category,country,education_level AS educationLevel,opportunity_type AS opportunityType,deadline,eligibility,requirements,instructions,application_url AS applicationUrl,published_at AS publishedAt FROM opportunities WHERE status=? AND slug=? LIMIT 1").bind("published",slug).first();
  const item=decode(row);return item?{...item,deadlineStatus:deadlineStatus(item.deadline,new Date().toISOString().slice(0,10))}:null;
 }
 async listAdmin(){
  const {results}=await this.env.DB.prepare("SELECT id,title,slug,summary,description,category,country,education_level AS educationLevel,opportunity_type AS opportunityType,deadline,eligibility,requirements,instructions,application_url AS applicationUrl,status,published_at AS publishedAt,created_at AS createdAt,updated_at AS updatedAt FROM opportunities ORDER BY updated_at DESC LIMIT 200").all();
  return (results??[]).map(decode).filter(Boolean);
 }
 async findById(id:string){return decode(await this.env.DB.prepare("SELECT id,title,slug,summary,description,category,country,education_level AS educationLevel,opportunity_type AS opportunityType,deadline,eligibility,requirements,instructions,application_url AS applicationUrl,status,published_at AS publishedAt,created_at AS createdAt,updated_at AS updatedAt FROM opportunities WHERE id=? LIMIT 1").bind(id).first());}
 async create(id:string,input:OpportunityInput,now:number,publishedAt:number|null){
  await this.env.DB.prepare("INSERT INTO opportunities (id,title,slug,summary,description,category,country,education_level,opportunity_type,deadline,eligibility,requirements,instructions,application_url,status,published_at,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").bind(id,input.title,input.slug,input.summary,input.description,input.category,input.country,input.educationLevel,input.opportunityType,input.deadline,input.eligibility,JSON.stringify(input.requirements),input.instructions,input.applicationUrl||null,input.status,publishedAt,now,now).run();
 }
 async update(id:string,input:OpportunityInput,now:number,publishedAt:number|null){
  return this.env.DB.prepare("UPDATE opportunities SET title=?,slug=?,summary=?,description=?,category=?,country=?,education_level=?,opportunity_type=?,deadline=?,eligibility=?,requirements=?,instructions=?,application_url=?,status=?,published_at=?,updated_at=? WHERE id=?").bind(input.title,input.slug,input.summary,input.description,input.category,input.country,input.educationLevel,input.opportunityType,input.deadline,input.eligibility,JSON.stringify(input.requirements),input.instructions,input.applicationUrl||null,input.status,publishedAt,now,id).run();
 }
}