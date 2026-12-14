"use client";
import {useState,type FormEvent} from "react";
const API=(process.env.NEXT_PUBLIC_API_BASE_URL??"http://localhost:8787").replace(/\/$/,"");
export default function LoginPage(){
 const [email,setEmail]=useState(""),[password,setPassword]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState("");
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();setBusy(true);setError("");
  try{
   const response=await fetch(`${API}/api/v1/auth/login`,{method:"POST",credentials:"include",headers:{"content-type":"application/json"},body:JSON.stringify({email,password})});
   const data=await response.json() as {error?:string};
   if(!response.ok)throw new Error(data.error??"Could not sign in.");
   window.location.replace("/");
  }catch(cause){setError(cause instanceof Error?cause.message:"Could not sign in.");}
  finally{setBusy(false);}
 }
 return <main className="auth-page"><section className="auth-card"><img src="/brand-logo.svg" alt="Get Connected" /><small>ADMIN WORKSPACE</small><h1>Welcome back</h1><p>Sign in with your staff email and password.</p>{error&&<p className="editor-alert error" role="alert">{error}</p>}<form onSubmit={submit}><label className="field-label">Email address<input type="email" autoComplete="username" required value={email} onChange={event=>setEmail(event.target.value)} /></label><label className="field-label">Password<input type="password" autoComplete="current-password" required value={password} onChange={event=>setPassword(event.target.value)} /></label><button type="submit" disabled={busy}>{busy?"Signing in…":"Sign in"}</button></form><small>Forgot your password? Ask an owner to issue a secure reset link. Public visitors do not need an account.</small></section></main>;
}
