"use client";
import {useCallback,useEffect,useState,type FormEvent} from "react";
const API=(process.env.NEXT_PUBLIC_API_BASE_URL??"http://localhost:8787").replace(/\/$/,"");
type StaffUser={email:string;role:"owner"|"admin"|"editor";status:"active"|"disabled";createdAt:number;updatedAt:number};
type StaffInvite={email:string;role:"admin"|"editor";createdAt:number;expiresAt:number};
export default function StaffAccessPage(){
 const [items,setItems]=useState<StaffUser[]>([]);
 const [invites,setInvites]=useState<StaffInvite[]>([]);
 const [invitationLink,setInvitationLink]=useState("");
 const [email,setEmail]=useState("");
 const [newRole,setNewRole]=useState<"admin"|"editor">("admin");
 const [loading,setLoading]=useState(true),[saving,setSaving]=useState(false),[message,setMessage]=useState(""),[failed,setFailed]=useState(false);
 const load=useCallback(async()=>{
  setLoading(true);setFailed(false);
  try{
   const response=await fetch(`${API}/api/v1/admin/staff`,{credentials:"include",cache:"no-store"});
   const data=await response.json() as {items?:StaffUser[];invites?:StaffInvite[];error?:string};
   if(!response.ok)throw new Error(data.error??"Could not load staff access.");
   setItems(data.items??[]);setInvites(data.invites??[]);
  }catch(cause){setFailed(true);setMessage(cause instanceof Error?cause.message:"Could not load staff access.");}
  finally{setLoading(false);}
 },[]);
 useEffect(()=>{void load();},[load]);
 async function addStaff(event:FormEvent<HTMLFormElement>){
  event.preventDefault();setSaving(true);setMessage("");setFailed(false);setInvitationLink("");
  try{
   const response=await fetch(`${API}/api/v1/admin/staff`,{method:"POST",credentials:"include",headers:{"content-type":"application/json"},body:JSON.stringify({email,role:newRole})});
   const data=await response.json() as {invite?:{token:string};error?:string};
   if(!response.ok)throw new Error(data.error??"Could not create staff invitation.");
   const link=new URL("/invite",window.location.origin);link.hash=new URLSearchParams({token:data.invite?.token??""}).toString();setInvitationLink(link.toString());
   setEmail("");setNewRole("admin");setMessage("Invitation created. Copy the secure link and send it privately. It expires in 7 days.");
   await load();
  }catch(cause){setFailed(true);setMessage(cause instanceof Error?cause.message:"Could not create staff invitation.");}
  finally{setSaving(false);}
 }
 async function changeRole(user:StaffUser,role:"admin"|"editor"){
  setMessage("");setFailed(false);
  try{
   const response=await fetch(`${API}/api/v1/admin/staff/${encodeURIComponent(user.email)}`,{method:"PATCH",credentials:"include",headers:{"content-type":"application/json"},body:JSON.stringify({role})});
   const data=await response.json() as {error?:string};if(!response.ok)throw new Error(data.error??"Could not update staff role.");
   setMessage(`Updated ${user.email} to ${role==="admin"?"administrator":"content editor"}.`);await load();
  }catch(cause){setFailed(true);setMessage(cause instanceof Error?cause.message:"Could not update staff role.");}
 }
 async function setStatus(user:StaffUser,status:"active"|"disabled"){
  setMessage("");setFailed(false);
  try{
   const response=await fetch(`${API}/api/v1/admin/staff/${encodeURIComponent(user.email)}`,{method:"PATCH",credentials:"include",headers:{"content-type":"application/json"},body:JSON.stringify({status})});
   const data=await response.json() as {error?:string};if(!response.ok)throw new Error(data.error??"Could not update staff access.");
   setMessage(status==="active"?"Staff access enabled.":"Staff access disabled; existing sessions have been revoked.");await load();
  }catch(cause){setFailed(true);setMessage(cause instanceof Error?cause.message:"Could not update staff access.");}
 }
 return <main className="main cms-main"><section className="content-list">
  <header className="content-list-header"><div><small>WORKSPACE / SECURITY</small><h1>Staff access</h1><p>Manage staff accounts, roles and access to the admin workspace.</p></div></header>
  {message&&<p className={failed?"editor-alert error":"editor-alert"} role="status">{message}</p>}
  {invitationLink&&<div className="editor-card"><h2>Staff invitation link</h2><p className="settings-note">This one-time link is shown only now. Share it privately with the invited staff member.</p><p><code>{invitationLink}</code></p><button type="button" onClick={()=>void navigator.clipboard.writeText(invitationLink)}>Copy invitation link</button></div>}
  <div className="editor-grid"><section className="editor-main">
   <div className="editor-card settings-form-card"><h2>Invite or reset a staff account</h2><p className="settings-note">Create a one-time invitation or password-reset link. The staff member uses it to set or reset their own password. It expires after 7 days. Email delivery is not configured, so share the link through your trusted channel.</p>
    <form onSubmit={addStaff} className="settings-save-row"><label className="field-label">Staff email address<input id="staff-email" type="email" autoComplete="email" required value={email} onChange={event=>setEmail(event.target.value)} placeholder="person@example.org"/></label><label className="field-label">Role<select value={newRole} onChange={event=>setNewRole(event.target.value as "admin"|"editor")}><option value="admin">Administrator</option><option value="editor">Content editor</option></select></label><button type="submit" disabled={saving}>{saving?"Creating…":"Create secure link"}</button></form>
   </div>
   <div className="editor-card"><h2>Authorized staff</h2>
    {loading?<p className="media-empty">Loading staff…</p>:items.length===0?<p className="media-empty">No staff accounts have been created yet.</p>:<div className="content-table"><div className="content-table-head"><span>Email</span><span>Role</span><span>Status</span><span>Access</span></div>{items.map(user=><div className="content-table-row" key={user.email}><div><strong>{user.email}</strong></div><span>{user.role==="owner"?"Owner":user.role==="admin"?"Administrator":"Content editor"}</span><span>{user.status}</span><div>{user.role==="owner"?<small>Owner account</small>:<><select aria-label={`Role for ${user.email}`} value={user.role} onChange={event=>void changeRole(user,event.target.value as "admin"|"editor")}><option value="admin">Administrator</option><option value="editor">Content editor</option></select><button type="button" onClick={()=>void setStatus(user,user.status==="active"?"disabled":"active")}>{user.status==="active"?"Disable":"Enable"}</button></>}</div></div>)}</div>}
    {invites.length>0&&<div className="settings-note"><strong>Pending invitations</strong>{invites.map(invite=><p key={invite.email}>{invite.email} · {invite.role==="admin"?"Administrator":"Content editor"} · expires {new Date(invite.expiresAt*1000).toLocaleDateString()}</p>)}</div>}
   </div>
  </section><aside className="editor-sidebar"><section><h2>Staff roles</h2><p><strong>Owner</strong> has full access and manages staff.</p><p><strong>Administrator</strong> manages content, media, enquiries, registrations, opportunities and organization settings.</p><p><strong>Content editor</strong> manages stories, programmes, events and media. Editors cannot access operational records or delete media.</p><small>Passwords are stored as salted PBKDF2 hashes. Disabling an account revokes its active sessions. Owner accounts cannot be changed from this screen.</small></section></aside></div>
 </section></main>;
}
