import type {Env} from "../../core/env";
export type MentorshipType="mentor_application"|"mentorship_request";
export type MentorshipStatus="new"|"reviewed"|"accepted"|"declined"|"archived";
export type MentorshipRecord={id:string;submissionType:MentorshipType;name:string;email:string;country:string;background:string;expertise:string[];interests:string[];yearsExperience:number|null;motivation:string|null;goals:string|null;consentAt:number;status:MentorshipStatus;createdAt:number;updatedAt:number};
type Input={name:string;email:string;country:string;background:string;consent:true;expertise?:string[];interests?:string[];yearsExperience?:number;motivation?:string;goals?:string};
function decode(row:unknown):MentorshipRecord|null{
 if(!row||typeof row!=="object")return null;const value=row as Record<string,unknown>;
 const parse=(v:unknown)=>{if(typeof v!=="string")return [];try{const data=JSON.parse(v);return Array.isArray(data)?data.filter((item):item is string=>typeof item==="string"):[];}catch{return [];}};
 return {...value,expertise:parse(value.expertise),interests:parse(value.interests)} as MentorshipRecord;
}
export class MentorshipRepository{
 constructor(private env:Env){}
 async create(id:string,type:MentorshipType,input:Input,now:number,ipHash:string){
  await this.env.DB.prepare("INSERT INTO mentorship_submissions (id,submission_type,name,email,country,background,expertise,interests,years_experience,motivation,goals,consent_at,status,ip_hash,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,'new',?,?,?)")
   .bind(id,type,input.name,input.email,input.country,input.background,input.expertise?JSON.stringify(input.expertise):null,input.interests?JSON.stringify(input.interests):null,input.yearsExperience??null,input.motivation??null,input.goals??null,now,ipHash,now,now).run();
 }
 async list(type:string|null,status:string|null,limit:number,offset:number,search:string|null){
  const conditions:string[]=[];const values:(string|number)[]=[];
  if(type){conditions.push("submission_type=?");values.push(type);}
  if(status){conditions.push("status=?");values.push(status);}
  if(search){const term="%"+search+"%";conditions.push("(name LIKE ? OR email LIKE ? OR country LIKE ? OR background LIKE ? OR motivation LIKE ? OR goals LIKE ?)");values.push(term,term,term,term,term,term);}
  const query="SELECT id,submission_type AS submissionType,name,email,country,background,expertise,interests,years_experience AS yearsExperience,motivation,goals,consent_at AS consentAt,status,created_at AS createdAt,updated_at AS updatedAt FROM mentorship_submissions"+(conditions.length?" WHERE "+conditions.join(" AND "):"")+" ORDER BY created_at DESC LIMIT ? OFFSET ?";
  values.push(limit,offset);const {results}=await this.env.DB.prepare(query).bind(...values).all();return (results??[]).map(decode).filter(Boolean);
 }
 async update(id:string,status:MentorshipStatus,now:number){return this.env.DB.prepare("UPDATE mentorship_submissions SET status=?,updated_at=? WHERE id=?").bind(status,now,id).run();}
 async delete(id:string){return this.env.DB.prepare("DELETE FROM mentorship_submissions WHERE id=?").bind(id).run();}
}