"use client";
import {useState,type FormEvent} from "react";
const API=(process.env.NEXT_PUBLIC_API_BASE_URL??"http://localhost:8787").replace(/\/$/,"");
export default function SetupPage(){
 const [email,setEmail]=useState(""),[password,setPassword]=useState(""),[token,setToken]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState("");
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();setBusy(true);setError("");
  try{
   const response=await fetch(`${API}/api/v1/auth/bootstrap`,{method:"POST",credentials:"include",headers:{"content-type":"application/json","x-admin-bootstrap-token":token},body:JSON.stringify({email,password})});
   const data=await response.json() as {error?:string};
   if(!response.ok)throw new Error(data.error??"Could not create the owner account.");
   window.location.replace("/");
  }catch(cause){setError(cause instanceof Error?cause.message:"Could not complete setup.");}
  finally{setBusy(false);}
 }
 return <main className="auth-page"><section className="auth-card"><img src="/brand-logo.svg" alt="Get Connected" /><small>ONE-TIME OWNER SETUP</small><h1>Create the owner account</h1><p>Use the email configured in ADMIN_BOOTSTRAP_EMAILS and the one-time setup secret configured in the API environment. Remove the bootstrap secret after setup. If the owner loses access, an authorized operator can temporarily re-enable the secret for password recovery.</p>{error&&<p className="editor-alert error" role="alert">{error}</p>}<form onSubmit={submit}><label className="field-label">Owner email<input type="email" autoComplete="username" required value={email} onChange={event=>setEmail(event.target.value)} /></label><label className="field-label">Setup secret<input type="password" autoComplete="off" required value={token} onChange={event=>setToken(event.target.value)} /></label><label className="field-label">Password<input type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={password} onChange={event=>setPassword(event.target.value)} /></label><button type="submit" disabled={busy}>{busy?"Creating account…":"Create owner account"}</button></form></section></main>;
}
