"use client";
import {useEffect,useState,type FormEvent} from "react";
const API=(process.env.NEXT_PUBLIC_API_BASE_URL??"http://localhost:8787").replace(/\/$/,"");
export default function InvitePage(){
 const [token,setToken]=useState(""),[email,setEmail]=useState(""),[password,setPassword]=useState(""),[confirm,setConfirm]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState("");
 useEffect(()=>{const fragment=new URLSearchParams(window.location.hash.slice(1));const query=new URLSearchParams(window.location.search);setToken(fragment.get("token")??query.get("token")??"");},[]);
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();setError("");
  if(password!==confirm){setError("Passwords do not match.");return;}
  setBusy(true);
  try{
   const response=await fetch(`${API}/api/v1/auth/invitations/accept`,{method:"POST",credentials:"include",headers:{"content-type":"application/json"},body:JSON.stringify({token,password})});
   const data=await response.json() as {user?:{email:string};error?:string};
   if(!response.ok)throw new Error(data.error??"This invitation could not be accepted.");
   setEmail(data.user?.email??"");window.location.replace("/");
  }catch(cause){setError(cause instanceof Error?cause.message:"Could not accept invitation.");}
  finally{setBusy(false);}
 }
 return <main className="auth-page"><section className="auth-card"><img src="/brand-logo.svg" alt="Get Connected" /><small>STAFF INVITATION</small><h1>Create your password</h1><p>Choose a password to activate your staff account. Use at least 12 characters.</p>{error&&<p className="editor-alert error" role="alert">{error}</p>}<form onSubmit={submit}><label className="field-label">New password<input type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={password} onChange={event=>setPassword(event.target.value)} /></label><label className="field-label">Confirm password<input type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={confirm} onChange={event=>setConfirm(event.target.value)} /></label><button type="submit" disabled={busy||token.length<30}>{busy?"Activating…":"Activate account"}</button></form>{!token&&<p className="editor-alert error">This invitation link is missing its token.</p>}</section></main>;
}
