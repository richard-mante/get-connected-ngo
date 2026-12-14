export const securityHeaders:Record<string,string>={
 "x-content-type-options":"nosniff",
 "x-frame-options":"DENY",
 "referrer-policy":"strict-origin-when-cross-origin",
 "permissions-policy":"camera=(), microphone=(), geolocation=()"
};
export const json=(data:unknown,status=200,extra:Record<string,string>={})=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store",...securityHeaders,...extra}});
export const error=(message:string,status:number,headers:Record<string,string>={})=>json({error:message},status,headers);
