"use client";

import { useCallback, useEffect, useState } from "react";

const API=(process.env.NEXT_PUBLIC_API_BASE_URL??"http://localhost:8787").replace(/\/$/,"");
type Opportunity={
 id:string;title:string;slug:string;summary:string;description:string;category:string;country:string;educationLevel:string;
 opportunityType:"scholarship"|"internship"|"job"|"fellowship"|"grant"|"competition"|"training"|"other";
 deadline:string;eligibility:string;requirements:string[];instructions:string;applicationUrl:string|null;status:"draft"|"published"|"archived";
 deadlineStatus?:string;
};
type FormState=Omit<Opportunity,"id"|"deadlineStatus"|"applicationUrl"|"requirements">&{applicationUrl:string;requirementsText:string};
const empty:FormState={title:"",slug:"",summary:"",description:"",category:"",country:"",educationLevel:"",opportunityType:"scholarship",deadline:"",eligibility:"",requirementsText:"",instructions:"",applicationUrl:"",status:"draft"};
const types=[["scholarship","Scholarship"],["internship","Internship"],["job","Job"],["fellowship","Fellowship"],["grant","Grant"],["competition","Competition"],["training","Training"],["other","Other"]];
function dateStatus(item:Opportunity){if(item.status==="archived")return "Archived";if(item.status!=="published")return "Draft";const today=new Date().toISOString().slice(0,10);if(item.deadline<today)return "Closed";const days=Math.floor((Date.parse(item.deadline+"T00:00:00.000Z")-Date.parse(today+"T00:00:00.000Z"))/86400000);return days<=7?"Closing soon":"Open";}
export default function OpportunitiesPage(){
 const [items,setItems]=useState<Opportunity[]>([]);const [form,setForm]=useState<FormState>(empty);const [editing,setEditing]=useState<string|null>(null);
 const [loading,setLoading]=useState(true);const [saving,setSaving]=useState(false);const [message,setMessage]=useState("");const [failed,setFailed]=useState(false);const [query,setQuery]=useState("");
 const refresh=useCallback(async()=>{setLoading(true);try{const response=await fetch(`${API}/api/v1/admin/opportunities`,{credentials:"include"});const data=await response.json() as {items?:Opportunity[];error?:string};if(!response.ok)throw new Error(data.error??"Could not load opportunities.");setItems(data.items??[]);}catch(error){setFailed(true);setMessage(error instanceof Error?error.message:"Could not load opportunities.");}finally{setLoading(false);}},[]);
 useEffect(()=>{void refresh();},[refresh]);
 const set=(key:keyof FormState,value:string)=>setForm(current=>({...current,[key]:value} as FormState));
 const edit=(item:Opportunity)=>{setEditing(item.id);setForm({title:item.title,slug:item.slug,summary:item.summary,description:item.description,category:item.category,country:item.country,educationLevel:item.educationLevel,opportunityType:item.opportunityType,deadline:item.deadline,eligibility:item.eligibility,requirementsText:item.requirements.join("\n"),instructions:item.instructions,applicationUrl:item.applicationUrl??"",status:item.status});setMessage("");setFailed(false);};
 const reset=()=>{setEditing(null);setForm(empty);setMessage("");setFailed(false);};
 const updateTitle=(value:string)=>setForm(current=>({...current,title:value,slug:value.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}));
 async function save(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();setSaving(true);setMessage("");setFailed(false);
  const payload={...form,requirements:form.requirementsText.split("\n").map(value=>value.trim()).filter(Boolean),applicationUrl:form.applicationUrl.trim(),requirementsText:undefined};
  try{const response=await fetch(editing?`${API}/api/v1/admin/opportunities/${editing}`:`${API}/api/v1/admin/opportunities`,{method:editing?"PUT":"POST",credentials:"include",headers:{"content-type":"application/json"},body:JSON.stringify(payload)});const data=await response.json() as {item?:Opportunity;error?:string};if(!response.ok)throw new Error(data.error??"Could not save opportunity.");const successMessage=form.status==="published"?"Opportunity published.":form.status==="archived"?"Opportunity archived.":"Opportunity saved as draft.";reset();await refresh();setMessage(successMessage);}catch(error){setFailed(true);setMessage(error instanceof Error?error.message:"Could not save opportunity.");}finally{setSaving(false);}
 }
 const filtered=items.filter(item=>(item.title+" "+item.country+" "+item.category).toLowerCase().includes(query.toLowerCase()));
 return <main className="main cms-main">
  <section className="content-list opportunity-workspace">
   <header className="content-list-header"><div><small>WORKSPACE / OPPORTUNITY HUB</small><h1>Opportunities</h1><p>Create, review and publish verified opportunities for young people.</p></div><button type="button" onClick={reset}>New opportunity</button></header>
   {message&&<p className={failed?"editor-alert error":"editor-alert"} role="status">{message}</p>}
   <div className="opportunity-layout">
    <section className="opportunity-editor">
     <header><div><small>{editing?"EDIT OPPORTUNITY":"NEW OPPORTUNITY"}</small><h2>{editing?"Update opportunity":"Opportunity details"}</h2></div>{editing&&<button type="button" className="secondary" onClick={reset}>Cancel edit</button>}</header>
     <form onSubmit={save}>
      <div className="opportunity-fields">
       <label className="field-label">Title<input required minLength={4} maxLength={180} value={form.title} onChange={event=>updateTitle(event.target.value)}/></label>
       <label className="field-label">URL slug<input required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={100} value={form.slug} onChange={event=>set("slug",event.target.value)}/></label>
       <label className="field-label">Short summary<textarea required maxLength={500} rows={3} value={form.summary} onChange={event=>set("summary",event.target.value)}/></label>
       <label className="field-label">Description<textarea required maxLength={12000} rows={5} value={form.description} onChange={event=>set("description",event.target.value)}/></label>
       <label className="field-label">Category<input required maxLength={80} value={form.category} onChange={event=>set("category",event.target.value)} placeholder="Education, careers, entrepreneurship…"/></label>
       <label className="field-label">Country<input required maxLength={100} value={form.country} onChange={event=>set("country",event.target.value)} placeholder="Ghana or International"/></label>
       <label className="field-label">Education level<input required maxLength={120} value={form.educationLevel} onChange={event=>set("educationLevel",event.target.value)} placeholder="Undergraduate, graduate, any…"/></label>
       <label className="field-label">Opportunity type<select value={form.opportunityType} onChange={event=>set("opportunityType",event.target.value as FormState["opportunityType"])}>{types.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
       <label className="field-label">Deadline (UTC date)<input type="date" required value={form.deadline} onChange={event=>set("deadline",event.target.value)}/></label>
       <label className="field-label">Application URL (optional)<input type="url" value={form.applicationUrl} onChange={event=>set("applicationUrl",event.target.value)} placeholder="https://…"/></label>
       <label className="field-label opportunity-wide">Eligibility<textarea required maxLength={5000} rows={4} value={form.eligibility} onChange={event=>set("eligibility",event.target.value)}/></label>
       <label className="field-label opportunity-wide">Requirements (one per line)<textarea rows={4} value={form.requirementsText} onChange={event=>set("requirementsText",event.target.value)} placeholder="Requirement one&#10;Requirement two"/></label>
       <label className="field-label opportunity-wide">Application instructions<textarea required maxLength={6000} rows={4} value={form.instructions} onChange={event=>set("instructions",event.target.value)}/></label>
       <label className="field-label">Publishing status<select value={form.status} onChange={event=>set("status",event.target.value as FormState["status"])}><option value="draft">Draft / Unpublished</option><option value="published">Published</option><option value="archived">Archived</option></select></label>
      </div>
      <div className="opportunity-actions"><button type="submit" disabled={saving}>{saving?"Saving…":editing?"Save changes":"Create opportunity"}</button><p>Only published opportunities appear on the public website. Drafts and archived records remain staff-only.</p></div>
     </form>
    </section>
    <section className="opportunity-list">
     <header><div><small>OPPORTUNITY LIBRARY</small><h2>All records <span>{items.length}</span></h2></div><input aria-label="Search opportunities" placeholder="Search title, country or category" value={query} onChange={event=>setQuery(event.target.value)}/></header>
     {loading?<div className="media-empty">Loading opportunities…</div>:filtered.length?<div className="opportunity-records">{filtered.map(item=><article className="opportunity-record" key={item.id}><div><span className={"opportunity-status "+item.status}>{dateStatus(item)}</span><h3>{item.title}</h3><p>{item.category} · {item.country} · Deadline {item.deadline}</p></div><button type="button" className="secondary" onClick={()=>edit(item)}>Edit</button></article>)}</div>:<div className="media-empty">{query?"No opportunities match your search.":"No opportunities have been created yet."}</div>}
    </section>
   </div>
  </section>
 </main>;
}