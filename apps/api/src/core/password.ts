const encoder=new TextEncoder();
const iterations=310000;
function toBase64(bytes:Uint8Array){let binary="";for(const byte of bytes)binary+=String.fromCharCode(byte);return btoa(binary);}
function fromBase64(value:string){const binary=atob(value);return Uint8Array.from(binary,char=>char.charCodeAt(0));}
export async function hashPassword(password:string):Promise<string>{
 const salt=crypto.getRandomValues(new Uint8Array(16));
 const key=await crypto.subtle.importKey("raw",encoder.encode(password),"PBKDF2",false,["deriveBits"]);
 const bits=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt,iterations},key,256);
 return `pbkdf2-sha256$${iterations}$${toBase64(salt)}$${toBase64(new Uint8Array(bits))}`;
}
export async function verifyPassword(password:string,stored:string):Promise<boolean>{
 try{
  const [algorithm,rounds,saltText,hashText]=stored.split("$");
  const count=Number(rounds);
  if(algorithm!=="pbkdf2-sha256"||!Number.isInteger(count)||count<100000||count>1000000)return false;
  const key=await crypto.subtle.importKey("raw",encoder.encode(password),"PBKDF2",false,["deriveBits"]);
  const bits=new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:fromBase64(saltText),iterations:count},key,256));
  const expected=fromBase64(hashText);
  if(bits.length!==expected.length)return false;
  let difference=0;for(let index=0;index<bits.length;index++)difference|=bits[index]^expected[index];
  return difference===0;
 }catch{return false;}
}
export function randomToken(){return toBase64(crypto.getRandomValues(new Uint8Array(32))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"");}
export async function digestToken(token:string){const digest=await crypto.subtle.digest("SHA-256",encoder.encode(token));return Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,"0")).join("");}

export async function hmacDigest(value:string,secret:string){
 const key=await crypto.subtle.importKey("raw",encoder.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 const signature=await crypto.subtle.sign("HMAC",key,encoder.encode(value));
 return Array.from(new Uint8Array(signature),byte=>byte.toString(16).padStart(2,"0")).join("");
}

export const DUMMY_PASSWORD_HASH="pbkdf2-sha256$310000$Z2V0LWNvbm5lY3RlZC1kdW1teQ==$CKiM4dHur8lgZGOhoR+tSWi7cN8aKpM2opDVWwsMhGA=";
