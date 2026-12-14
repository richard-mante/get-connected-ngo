"use client";

import {useCallback,useEffect,useState,type FormEvent} from "react";

const API=(process.env.NEXT_PUBLIC_API_BASE_URL??"http://localhost:8787").replace(/\/$/,"");
type StaffUser={email:string;role:"owner"|"admin"|"editor";status:"active"|"disabled";createdAt:number;updatedAt:number};\ntype StaffInvite={email:string;role:"admin"|"editor";createdAt:number;expiresAt:number};

export default function StaffAccessPage(){
 const [items,setItems]=useState<StaffUser[]>([]);\n const [invites,setInvites]=useState<StaffInvite[]>([]);\n const [invitationLink,setInvitationLink]=useState("");
 const [email,setEmail]=useState("");
 const [newRole,setNewRole]=useState<"admin"|"editor">("admin");
 const [loading,setLoading]=useState(true);
 const [saving,setSaving]=useState(false);
 const [message,setMessage]=useState("");
 const [failed,setFailed]=useState(false);

 const load=useCallback(async()=>{
  setLoading(true);setFailed(false);
  try{
   const response=await fetch(`${API}/api/v1/admin/staff`,{credentials:"include",cache:"no-store"});
   const data=await response.json() as {items?:StaffUser[];invites?:StaffInvite[];error?:string};
   if(!response.ok)throw new Error(data.error??"Could not load staff access.");
   setItems(data.items??[]);setInvites(data.invites??[]);
  }catch(error){setFailed(true);setMessage(error instanceof Error?error.message:"Could not load staff access.");}
  finally{setLoading(false);}
 },[]);

 useEffect(()=>{void load();},[load]);

 async function addStaff(event:FormEvent<HTMLFormElement>){
  event.preventDefault();setSaving(true);setMessage("");setFailed(false);
  try{
   const response=await fetch(`${API}/api/v1/admin/staff`,{method:"POST",credentials:"include",headers:{"content-type":"application/json"},body:JSON.stringify({email,role:newRole})});
   const data=await response.json() as {error?:string};
   if(!response.ok)throw new Error(data.error??"Could not add staff member.");
   setEmail("");setNewRole("admin");setMessage("Staff access record added. The email must also be allowed by the Cloudflare Access application policy.");
   await load();
  }catch(error){setFailed(true);setMessage(error instanceof Error?error.message:"Could not add staff member.");}
  finally{setSaving(false);}
 }

 async function changeRole(user:StaffUser,role:"admin"|"editor"){
  setMessage("");setFailed(false);
  try{
   const response=await fetch(`${API}/api/v1/admin/staff/${encodeURIComponent(user.email)}`,{method:"PATCH",credentials:"include",headers:{"content-type":"application/json"},body:JSON.stringify({role})});
   const data=await response.json() as {error?:string};
   if(!response.ok)throw new Error(data.error??"Could not update staff role.");
   setMessage(`Updated ${user.email} to ${role==="admin"?"administrator":"content editor"}.`);
   await load();
  }catch(error){setFailed(true);setMessage(error instanceof Error?error.message:"Could not update staff role.");}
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
  <header className="content-list-header"><div><small>WORKSPACE / SECURITY</small><h1>Staff access</h1><p>Manage staff accounts, roles and access to the admin workspace.</p></div></header>
  {message&&<p className={failed?"editor-alert error":"editor-alert"} role="status">{message}</p>}
  {invitationLink&&<div className="editor-card"><h2>Staff invitation link</h2><p className="settings-note">This link grants account setup to the invited email. Share it privately; it is shown only now.</p><p><code>{invitationLink}</code></p><button type="button" onClick={()=>void navigator.clipboard.writeText(invitationLink)}>Copy invitation link</button></div>}\n  <div className="editor-grid"><section className="editor-main">
   <div className="editor-card settings-form-card"><h2>Add staff access</h2><p className="settings-note">Create a one-time invitation link. The staff member uses it to set their own password. The link expires after 7 days; send it to them through your trusted channel.</p>
    <form onSubmit={addStaff} className="settings-save-row"><label className="field-label">Staff email address<input id="staff-email" type="email" autoComplete="email" required value={email} onChange={event=>setEmail(event.target.value)} placeholder="person@example.org"/></label><label className="field-label">Role<select value={newRole} onChange={event=>setNewRole(event.target.value as "admin"|"editor")}><option value="admin">Administrator</option><option value="editor">Content editor</option></select></label><button type="submit" disabled={saving}>{saving?"Adding…":"Add staff member"}</button></form>
   </div>
   <div className="editor-card"><h2>Authorized staff</h2>
    {loading?<p className="media-empty">Loading staff…</p>:items.length===0?<p className="media-empty">No staff accounts have been created yet.</p>:<div className="content-table"><div className="content-table-head"><span>Email</span><span>Role</span><span>Status</span><span>Access</span></div>{items.map(user=><div className="content-table-row" key={user.email}><div><strong>{user.email}</strong></div><span>{user.role==="owner"? "Owner":user.role==="admin"?"Administrator":"Content editor"}</span><span>{user.status}</span><div>{user.role==="owner"?<small>Bootstrap owner</small>:<><select aria-label={`Role for ${user.email}`} value={user.role} onChange={event=>void changeRole(user,event.target.value as "admin"|"editor")}><option value="admin">Administrator</option><option value="editor">Content editor</option></select><button type="button" onClick={()=>void setStatus(user,user.status==="active"?"disabled":"active")}>{user.status==="active"?"Disable":"Enable"}</button></>}</div></div>)}</div>}
   </div>
  </section><aside className="editor-sidebar"><section><h2>Staff roles</h2><p><strong>Owner</strong> has full access and manages staff accounts.</p><p><strong>Administrator</strong> manages content, media, enquiries, registrations, opportunities and organization settings.</p><p><strong>Content editor</strong> manages stories, programmes, events and media. Editors cannot access operational records or delete media.</p><small>Passwords are stored as salted PBKDF2 hashes. Disabling an account revokes its active sessions. Owner accounts cannot be changed from this screen.</small></section></aside></div>
 </section></main>;
}
