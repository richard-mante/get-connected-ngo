import {opportunityInputSchema,type OpportunityInput} from "@get-connected/shared/schemas";
import type {Env} from "../../core/env";
import {OpportunityRepository} from "./repository";
type Filters={q?:string;category?:string;country?:string;educationLevel?:string;opportunityType?:string};
export class OpportunityService{
 private repository:OpportunityRepository;
 constructor(private env:Env){this.repository=new OpportunityRepository(env);}
 async listPublished(filters:Filters){return this.repository.listPublished(filters);}
 async getPublished(slug:string){return this.repository.findPublishedBySlug(slug);}
 async listAdmin(){return this.repository.listAdmin();}
 async getById(id:string){return this.repository.findById(id);}
 parseInput(raw:unknown):{input:OpportunityInput}|{error:string}{
  const parsed=opportunityInputSchema.safeParse(raw);
  if(!parsed.success)return {error:"Invalid opportunity fields. Check the title, slug, deadline, requirements and required details."};
  const input=parsed.data;
  if(input.applicationUrl){try{const url=new URL(input.applicationUrl);if(url.protocol!=="https:"&&url.protocol!=="http:")return {error:"Application URL must use HTTP or HTTPS"};}catch{return {error:"Invalid application URL"};}}
  return {input};
 }
 async create(input:OpportunityInput){
  const now=Math.floor(Date.now()/1000),id=crypto.randomUUID(),publishedAt=input.status==="published"?now:null;
  await this.repository.create(id,input,now,publishedAt);
  return {id,...input,applicationUrl:input.applicationUrl||null,publishedAt,createdAt:now,updatedAt:now};
 }
 async update(id:string,input:OpportunityInput){
  const now=Math.floor(Date.now()/1000),existing=await this.repository.findById(id);
  if(!existing)return null;
  const publishedAt=input.status==="published"?(existing.publishedAt??now):null;
  const result=await this.repository.update(id,input,now,publishedAt);
  return result.meta.changes?{id,...input,applicationUrl:input.applicationUrl||null,publishedAt,updatedAt:now}:null;
 }
}