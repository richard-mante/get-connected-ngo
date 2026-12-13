import type {Env} from "../../core/env";
export type SessionRegistrationStatus="new"|"confirmed"|"cancelled";
export type SessionRegistration={id:string;sessionId:string;sessionSlug:string;sessionTitle:string;name:string;email:string;country:string;consentAt:number;status:SessionRegistrationStatus;createdAt:number;updatedAt:number};
function decode(row:unknown):SessionRegistration|null{return row&&typeof row==="object"?row as SessionRegistration:null;}
export class MentorshipSessionRepository{
 constructor(private env:Env){}
 async findBySessionEmail(sessionId:string,email:string){return this.env.DB.prepare("SELECT id FROM mentorship_session_registrations WHERE session_id=? AND email=? LIMIT 1").bind(sessionId,email).first();}
 async create(id:string,sessionId:string,slug:string,input:{name:string;email:string;country:string},now:number){
  await this.env.DB.prepare("INSERT INTO mentorship_session_registrations (id,session_id,session_slug,name,email,country,consent_at,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,'new',?,?)").bind(id,sessionId,slug,input.name,input.email,input.country,now,now,now).run();
 }
 async list(sessionSlug:string|null,status:string|null,limit:number,offset:number,search:string|null){
  const conditions:string[]=[];const values:(string|number)[]=[];
  if(sessionSlug){conditions.push("r.session_slug=?");values.push(sessionSlug);}
  if(status){conditions.push("r.status=?");values.push(status);}
  if(search){const term="%"+search+"%";conditions.push("(r.name LIKE ? OR r.email LIKE ? OR r.country LIKE ? OR c.title LIKE ?)");values.push(term,term,term,term);}
  const query="SELECT r.id,r.session_id AS sessionId,r.session_slug AS sessionSlug,c.title AS sessionTitle,r.name,r.email,r.country,r.consent_at AS consentAt,r.status,r.created_at AS createdAt,r.updated_at AS updatedAt FROM mentorship_session_registrations r INNER JOIN content c ON c.id=r.session_id"+(conditions.length?" WHERE "+conditions.join(" AND "):"")+" ORDER BY r.created_at DESC LIMIT ? OFFSET ?";
  values.push(limit,offset);const {results}=await this.env.DB.prepare(query).bind(...values).all();return (results??[]).map(decode).filter(Boolean);
 }
 async update(id:string,status:SessionRegistrationStatus,now:number){return this.env.DB.prepare("UPDATE mentorship_session_registrations SET status=?,updated_at=? WHERE id=?").bind(status,now,id).run();}
 async delete(id:string){return this.env.DB.prepare("DELETE FROM mentorship_session_registrations WHERE id=?").bind(id).run();}
}