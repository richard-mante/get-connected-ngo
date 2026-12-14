import type {Env} from "./env";

/**
 * Produces a stable, keyed identifier for abuse-prevention rate limits.
 * The raw IP address and user-agent are never persisted.
 */
export async function hashClientIdentifier(request:Request,env:Env){
 const secret=env.RATE_LIMIT_SECRET;
 if(typeof secret!=="string"||new TextEncoder().encode(secret).byteLength<32){
  throw new Error("RATE_LIMIT_SECRET must contain at least 32 bytes.");
 }
 const key=await crypto.subtle.importKey(
  "raw",
  new TextEncoder().encode(secret),
  {name:"HMAC",hash:"SHA-256"},
  false,
  ["sign"]
 );
 const ip=request.headers.get("CF-Connecting-IP")??"unknown";
 const agent=request.headers.get("user-agent")??"";
 const signature=await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(ip+"|"+agent));
 return Array.from(new Uint8Array(signature)).map(byte=>byte.toString(16).padStart(2,"0")).join("");
}
