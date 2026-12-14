"use client";
import { useCallback, useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Refresh01Icon, ArrowRight02Icon, ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";

type Enquiry={id:string;name:string;email:string;phone:string|null;subject:string;message:string;status:"new"|"in_progress"|"responded"|"archived";internalNote:string|null;createdAt:number;updatedAt:number};
const statuses=["new","in_progress","responded","archived"] as const;
const api=(process.env.NEXT_PUBLIC_API_BASE_URL??"http://localhost:8787").replace(/\/$/,"");

export default function EnquiriesPage(){
 const [items,setItems]=useState<Enquiry[]>([]);const [hasMore,setHasMore]=useState(false);
 const [filter,setFilter]=useState("new");const [search,setSearch]=useState("");const [offset,setOffset]=useState(0);
 const [selected,setSelected]=useState<Enquiry|null>(null);
 const [note,setNote]=useState("");
 const [loading,setLoading]=useState(true);
 const [saving,setSaving]=useState(false);
 const [error,setError]=useState("");const [message,setMessage]=useState("");
 const load=useCallback(async()=>{
  setLoading(true);setError("");
  try{
   const params=new URLSearchParams({limit:"51",offset:String(offset)});
   if(filter!=="all")params.set("status",filter);
   if(search.trim())params.set("q",search.trim());
   const response=await fetch(api+"/api/v1/admin/enquiries?"+params.toString(),{credentials:"include"});
   if(!response.ok)throw new Error("Unable to load enquiries. Check that you are signed in through Cloudflare Access.");
   const data=await response.json() as {items:Enquiry[]};
   const next=data.items??[];setItems(next.slice(0,50));setHasMore(next.length>50);
  }catch(e){setError(e instanceof Error?e.message:"Unable to load enquiries");}
  finally{setLoading(false);}
 },[filter,search,offset]);
 useEffect(()=>{const timer=setTimeout(()=>void load(),250);return()=>clearTimeout(timer);},[load]);
 const open=(item:Enquiry)=>{setSelected(item);setNote(item.internalNote??"");setMessage("");};
 const update=async()=>{
  if(!selected)return;setSaving(true);setError("");setMessage("");
  try{
   const response=await fetch(api+"/api/v1/admin/enquiries/"+selected.id,{method:"PATCH",credentials:"include",headers:{"content-type":"application/json"},body:JSON.stringify({status:selected.status,internalNote:note})});
   const data=await response.json() as {error?:string};if(!response.ok)throw new Error(data.error??"Could not save enquiry.");
   const updated={...selected,internalNote:note.trim()||null,updatedAt:Math.floor(Date.now()/1000)};
   if(filter!=="all"&&filter!==updated.status)setSelected(null);else setSelected(updated);await load();setMessage("Enquiry updated.");
  }catch(e){setError(e instanceof Error?e.message:"Could not save enquiry.");}
  finally{setSaving(false);}
 };
 const deleteSelected=async()=>{
  if(!selected||!window.confirm(`Permanently delete the enquiry from ${selected.name}? This cannot be undone.`))return;
  setSaving(true);setError("");setMessage("");
  try{
   const response=await fetch(api+"/api/v1/admin/enquiries/"+selected.id,{method:"DELETE",credentials:"include"});
   const data=await response.json() as {error?:string};
   if(!response.ok)throw new Error(data.error??"Could not delete enquiry.");
   setSelected(null);setNote("");await load();setMessage("Enquiry permanently deleted.");
  }catch(e){setError(e instanceof Error?e.message:"Could not delete enquiry.");}
  finally{setSaving(false);}
 };
 return <main className="admin-page">
  <header className="page-header"><div><p className="eyebrow">COMMUNICATIONS</p><h1>Enquiries</h1><p>Every message from your public website, in one private inbox.</p></div><button onClick={()=>void load()} disabled={loading}><HugeiconsIcon icon={Refresh01Icon} size={16} strokeWidth={1.7} /> Refresh</button></header>
  <div className="toolbar"><label htmlFor="enquiry-search">Search</label><input id="enquiry-search" value={search} onChange={e=>{setSearch(e.target.value);setOffset(0);}} placeholder="Name, email, subject, or message"/><label htmlFor="enquiry-filter">Status</label><select id="enquiry-filter" value={filter} onChange={e=>{setFilter(e.target.value);setOffset(0);}}><option value="new">New</option><option value="in_progress">In progress</option><option value="responded">Responded</option><option value="archived">Archived</option><option value="all">All enquiries</option></select><span>{items.length} shown</span></div>
  {error&&<p role="alert" className="error-message">{error}</p>}{message&&<p className="editor-alert" role="status">{message}</p>}
  {loading?<div className="empty-state"><h2>Loading your inbox…</h2><p>Fetching messages securely.</p></div>:items.length===0?<div className="empty-state"><h2>{search?"No matching enquiries":"Your inbox is clear"}</h2><p>{search?"Try another search term.":"New messages from the website contact form will appear here."}</p></div>:
  <section className="enquiry-layout"><div className="enquiry-list" aria-label="Enquiry list">{items.map(item=><button className={selected?.id===item.id?"enquiry-item selected":"enquiry-item"} key={item.id} onClick={()=>open(item)}><span className="enquiry-item-top"><strong>{item.name}</strong><small>{new Date(item.createdAt*1000).toLocaleDateString()}</small></span><strong>{item.subject}</strong><span>{item.message.slice(0,110)}{item.message.length>110?"…":""}</span><small>{item.status.replace("_"," ")}</small></button>)}</div>
  <article className="enquiry-detail">{selected?<><div className="detail-heading"><div><p className="eyebrow">MESSAGE DETAILS</p><h2>{selected.subject}</h2><p>{selected.name} · <a href={`mailto:${selected.email}?subject=${encodeURIComponent("Re: "+selected.subject)}`}>{selected.email}</a>{selected.phone? ` · ${selected.phone}`:""}</p><small>Received {new Date(selected.createdAt*1000).toLocaleString()}</small></div></div><p className="message-body">{selected.message}</p><label>Status<select value={selected.status} onChange={e=>setSelected({...selected,status:e.target.value as Enquiry["status"]})}>{statuses.map(status=><option key={status} value={status}>{status.replace("_"," ")}</option>)}</select></label><label>Internal note<textarea rows={5} value={note} onChange={e=>setNote(e.target.value)} placeholder="Notes for the team only…"/></label><div className="detail-actions"><a className="button" href={`mailto:${selected.email}?subject=${encodeURIComponent("Re: "+selected.subject)}`}>Reply by email <HugeiconsIcon icon={ArrowRight02Icon} size={16} strokeWidth={1.7} /></a><button onClick={()=>void update()} disabled={saving}>{saving?"Saving…":"Save changes"}</button><button type="button" className="community-delete-button" onClick={()=>void deleteSelected()} disabled={saving}>Delete enquiry</button></div></>:<div className="empty-state"><h2>Select a message</h2><p>Choose an enquiry from the list to read it, add an internal note, update its status, or reply by email.</p></div>}</article></section>}
  {!loading&&(items.length>0||offset>0)&&<div className="enquiry-pagination"><span>Page {Math.floor(offset/50)+1}</span><button type="button" disabled={offset===0} onClick={()=>setOffset(current=>Math.max(0,current-50))}><HugeiconsIcon icon={ArrowLeft01Icon} size={16} strokeWidth={1.7} /> Previous</button><button type="button" disabled={!hasMore} onClick={()=>setOffset(current=>current+50)}>Next <HugeiconsIcon icon={ArrowRight01Icon} size={16} strokeWidth={1.7} /></button></div>}
 </main>;
}
