"use client";
import {useCallback,useEffect,useState,type FormEvent} from "react";
const API=(process.env.NEXT_PUBLIC_API_BASE_URL??"http://localhost:8787").replace(/\/$/,"");
type StaffUser={email:string;role:"owner"|"admin"|"editor";status:"active"|"disabled";createdAt:number;updatedAt:number};
export default function StaffAccessPage(){
 const [items,setItems]=useState<StaffUser[]>([]);
 const [email,setEmail]=useState("");
 const [password,setPassword]=useState("");
 const [newRole,setNewRole]=useState<"admin"|"editor">("admin");
 const [loading,setLoading]=useState(true),[saving,setSaving]=useState(false),[message,setMessage]=useState(""),[failed,setFailed]=useState(false);
 const load=useCallback(async()=>{
  setLoading(true);setFailed(false);
  try{
   const response=await fetch(API+"/api/v1/admin/staff",{credentials:"include",cache:"no-store"});
   const data=await response.json() as {items?:StaffUser[];error?:string};
   if(!response.ok)throw new Error(data.error??"Could not load staff accounts.");
   setItems(data.items??[]);
  }catch(cause){setFailed(true);setMessage(cause instanceof Error?cause.message:"Could not load staff accounts.");}
  finally{setLoading(false);}
 },[]);
 useEffect(()=>{void load();},[load]);
 async function saveStaff(event:FormEvent<HTMLFormElement>){
  event.preventDefault();setSaving(true);setMessage("");setFailed(false);
  try{
   const response=await fetch(API+"/api/v1/admin/staff",{method:"POST",credentials:"include",headers:{"content-type":"application/json"},body:JSON.stringify({email,password,role:newRole})});
   const data=await response.json() as {error?:string};
   if(!response.ok)throw new Error(data.error??"Could not save staff account.");
   setEmail("");setPassword("");setNewRole("admin");
   setMessage("Staff account saved. Share the email and temporary password privately. If the account existed, its password was reset.");
   await load();
  }catch(cause){setFailed(true);setMessage(cause instanceof Error?cause.message:"Could not save staff account.");}
  finally{setSaving(false);}
 }
 async function update(user:StaffUser,fields:{role?:"admin"|"editor";status?:"active"|"disabled"}){
  setMessage("");setFailed(false);
  try{
   const response=await fetch(API+"/api/v1/admin/staff/"+encodeURIComponent(user.email),{method:"PATCH",credentials:"include",headers:{"content-type":"application/json"},body:JSON.stringify(fields)});
   const data=await response.json() as {error?:string};if(!response.ok)throw new Error(data.error??"Could not update staff account.");
   setMessage(fields.status==="disabled"?"Staff account disabled and active sessions revoked.":"Staff account updated.");
   await load();
  }catch(cause){setFailed(true);setMessage(cause instanceof Error?cause.message:"Could not update staff account.");}
 }
 return <main className="main cms-main"><section className="content-list">
  <header className="content-list-header"><div><small>WORKSPACE / SECURITY</small><h1>Staff access</h1><p>Create staff accounts and manage their roles.</p></div></header>
  {message&&<p className={failed?"editor-alert error":"editor-alert"} role="status">{message}</p>}
  <div className="editor-grid"><section className="editor-main">
   <div className="editor-card settings-form-card"><h2>Add or reset a staff account</h2><p className="settings-note">Enter the staff member’s email and a temporary password. Existing accounts are updated and their previous sessions are signed out. Use at least 12 characters.</p>
    <form onSubmit={saveStaff} className="settings-save-row">
     <label className="field-label">Staff email<input type="email" autoComplete="email" required value={email} onChange={event=>setEmail(event.target.value)} placeholder="person@example.org"/></label>
     <label className="field-label">Temporary password<input type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={password} onChange={event=>setPassword(event.target.value)} placeholder="At least 12 characters"/></label>
     <label className="field-label">Role<select value={newRole} onChange={event=>setNewRole(event.target.value as "admin"|"editor")}><option value="admin">Administrator</option><option value="editor">Content editor</option></select></label>
     <button type="submit" disabled={saving}>{saving?"Saving…":"Save staff account"}</button>
    </form>
   </div>
   <div className="editor-card"><h2>Staff accounts</h2>
    {loading?<p className="media-empty">Loading staff…</p>:items.length===0?<p className="media-empty">No staff accounts have been created yet.</p>:<div className="content-table"><div className="content-table-head"><span>Email</span><span>Role</span><span>Status</span><span>Access</span></div>{items.map(user=><div className="content-table-row" key={user.email}><div><strong>{user.email}</strong></div><span>{user.role==="owner"?"Owner":user.role==="admin"?"Administrator":"Content editor"}</span><span>{user.status}</span><div>{user.role==="owner"?<small>Owner account</small>:<><select aria-label={"Role for "+user.email} value={user.role} onChange={event=>void update(user,{role:event.target.value as "admin"|"editor"})}><option value="admin">Administrator</option><option value="editor">Content editor</option></select><button type="button" onClick={()=>void update(user,{status:user.status==="active"?"disabled":"active"})}>{user.status==="active"?"Disable":"Enable"}</button></>}</div></div>)}</div>}
   </div>
  </section><aside className="editor-sidebar"><section><h2>Staff roles</h2><p><strong>Owner</strong> creates accounts and manages all access.</p><p><strong>Administrator</strong> manages the workspace except staff accounts.</p><p><strong>Content editor</strong> manages stories, programmes, events and media.</p><small>Passwords are stored as salted PBKDF2 hashes. Disabling an account revokes its active sessions. Share temporary passwords privately.</small></section></aside></div>
 </section></main>;
}
