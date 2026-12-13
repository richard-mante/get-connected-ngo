import type {Env} from "../../core/env";
export type CommunityStatus="new"|"reviewed"|"archived";
export type CommunityRecord={id:string;name:string;email:string;country:string;interests:string[];background:string;consentAt:number;status:CommunityStatus;confirmationEmailStatus:string;createdAt:number;updatedAt:number};
function decode(row:unknown):CommunityRecord|null{
 if(!row||typeof row!=="object")return null;
 const value=row as Record<string,unknown>;let interests:string[]=[];
 if(typeof value.interests==="string"){try{const parsed=JSON.parse(value.interests);if(Array.isArray(parsed))interests=parsed.filter((item):item is string=>typeof item==="string");}catch{}}
 return {...value,interests} as CommunityRecord;
}
export class CommunityRepository{
 constructor(private env:Env){}
 async findByEmail(email:string){return this.env.DB.prepare("SELECT id FROM community_registrations WHERE email=? LIMIT 1").bind(email).first();}
 async create(id:string,input:{name:string;email:string;country:string;interests:string[];background:string},now:number,ipHash:string){
  await this.env.DB.prepare("INSERT INTO community_registrations (id,name,email,country,interests,background,consent_at,status,confirmation_email_status,ip_hash,created_at,updated_at) VALUES (?,?,?,?,?,?,?,'new','not_configured',?,?,?)")
   .bind(id,input.name,input.email,input.country,JSON.stringify(input.interests),input.background,now,ipHash,now,now).run();
 }
 async list(status:string|null,limit:number,offset:number,search:string|null){
  const conditions:string[]=[];const values:(string|number)[]=[];
  if(status){conditions.push("status=?");values.push(status);}
  if(search){const term="%"+search+"%";conditions.push("(name LIKE ? OR email LIKE ? OR country LIKE ? OR background LIKE ?)");values.push(term,term,term,term);}
  const query="SELECT id,name,email,country,interests,background,consent_at AS consentAt,status,confirmation_email_status AS confirmationEmailStatus,created_at AS createdAt,updated_at AS updatedAt FROM community_registrations"+(conditions.length?" WHERE "+conditions.join(" AND "):"")+" ORDER BY created_at DESC LIMIT ? OFFSET ?";
  values.push(limit,offset);const {results}=await this.env.DB.prepare(query).bind(...values).all();return (results??[]).map(decode).filter(Boolean);
 }
 async update(id:string,status:CommunityStatus,now:number){return this.env.DB.prepare("UPDATE community_registrations SET status=?,updated_at=? WHERE id=?").bind(status,now,id).run();}
 async delete(id:string){return this.env.DB.prepare("DELETE FROM community_registrations WHERE id=?").bind(id).run();}
}