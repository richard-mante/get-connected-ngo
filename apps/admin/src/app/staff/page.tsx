"use client";

import {useCallback,useEffect,useState} from "react";

const API=(process.env.NEXT_PUBLIC_API_BASE_URL??"http://localhost:8787").replace(/\/$/,"");
type StaffUser={email:string;role:"owner"|"admin";status:"active"|"disabled";createdAt:number;updatedAt:number};

export default function StaffAccessPage(){
 const [items,setItems]=useState<StaffUser[]>([]);
 const [email,setEmail]=useState("");
 const [loading,setLoading]=useState(true);
 const [saving,setSaving]=useState(false);
 const [message,setMessage]=useState("");
 const [failed,setFailed]=useState(false);

 const load=useCallback(async()=>{
  setLoading(true);setFailed(false);
  try{
   const response=await fetch(`${API}/api/v1/admin/staff`,{credentials:"include",cache:"no-store"});
   const data=await response.json() as {items?:StaffUser[];error?:string};
   if(!response.ok)throw new Error(data.error??"Could not load staff access.");
   setItems(data.items??[]);
  }catch(error){setFailed(true);setMessage(error instanceof Error?error.message:"Could not load staff access.");}
  finally{setLoading(false);}
 },[]);

 useEffect(()=>{void load();},[load]);

 async function addStaff(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();setSaving(true);setMessage("");setFailed(false);
  try{
   const response=await fetch(`${API}/api/v1/admin/staff`,{method:"POST",credentials:"include",headers:{"content-type":"application/json"},body:JSON.stringify({email})});
   const data=await response.json() as {error?:string};
   if(!response.ok)throw new Error(data.error??"Could not add staff member.");
   setEmail("");setMessage("Staff access record added. The email must also be allowed by the Cloudflare Access application policy.");
   await load();
  }catch(error){setFailed(true);setMessage(error instanceof Error?error.message:"Could not add staff member.");}
  finally{setSaving(false);}
 }

 async function setStatus(user:StaffUser,status:"active"|"disabled"){
  setMessage("");setFailed(false);
  try{
   const response=await fetch(`${API}/api/v1/admin/staff/${encodeURIComponent(user.email)}`,{method:"PATCH",credentials:"include",headers:{"content-type":"application/json"},body:JSON.stringify({status})});
   const data=await response.json() as {error?:string};
   if(!response.ok)throw new Error(data.error??"Could not update staff access.");
   setMessage(status==="active"?"Staff access enabled.":"Staff access disabled.");
   await load();
  }catch(error){setFailed(true);setMessage(error instanceof Error?error.message:"Could not update staff access.");}
 }

 return <main className="main cms-main"><section className="content-list">
  <header className="content-list-header"><div><small>WORKSPACE / SECURITY</small><h1>Staff access</h1><p>Manage which Cloudflare Access-authenticated people can use the admin workspace.</p></div></header>
  {message&&<p className={failed?"editor-alert error":"editor-alert"} role="status">{message}</p>}
  <div className="editor-grid"><section className="editor-main">
   <div className="editor-card settings-form-card"><h2>Add an administrator</h2><p className="settings-note">The person must also be permitted by the Cloudflare Access policy. Adding an email here does not send an invitation or create a login.</p>
    <form onSubmit={addStaff} className="settings-save-row"><label className="field-label" htmlFor="staff-email">Staff email address</label><input id="staff-email" type="email" autoComplete="email" required value={email} onChange={event=>setEmail(event.target.value)} placeholder="person@example.org"/><button type="submit" disabled={saving}>{saving?"Adding…":"Add administrator"}</button></form>
   </div>
   <div className="editor-card"><h2>Authorized staff</h2>
    {loading?<p className="media-empty">Loading staff…</p>:items.length===0?<p className="media-empty">No staff records found. Configure an initial owner email in ADMIN_BOOTSTRAP_EMAILS and sign in through Cloudflare Access.</p>:<div className="content-table"><div className="content-table-head"><span>Email</span><span>Role</span><span>Status</span><span>Access</span></div>{items.map(user=><div className="content-table-row" key={user.email}><div><strong>{user.email}</strong></div><span>{user.role}</span><span>{user.status}</span><div>{user.role==="owner"?<small>Bootstrap owner</small>:<button type="button" onClick={()=>void setStatus(user,user.status==="active"?"disabled":"active")}>{user.status==="active"?"Disable":"Enable"}</button>}</div></div>)}</div>}
   </div>
  </section><aside className="editor-sidebar"><section><h2>Two layers of protection</h2><p><strong>Cloudflare Access</strong> verifies identity and controls who can reach the admin hostname and API.</p><p><strong>Staff records</strong> determine which verified identities are active in this application.</p><small>Initial owners are provisioned only from the explicit ADMIN_BOOTSTRAP_EMAILS Worker variable. Owner accounts cannot be disabled from this screen.</small></section></aside></div>
 </section></main>;
}
