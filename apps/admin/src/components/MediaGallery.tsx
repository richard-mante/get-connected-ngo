"use client";

import { useEffect, useMemo, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, GridViewIcon, Image01Icon, ListViewIcon, Refresh01Icon, Upload04Icon } from "@hugeicons/core-free-icons";

const API_BASE=(process.env.NEXT_PUBLIC_API_BASE_URL??"http://localhost:8787").replace(/\/$/,"");
export type MediaItem = {
  id:string;filename:string;contentType:string;size:number;alt:string|null;caption:string|null;url:string;visibility:"public"|"private";
};
type Props={items?:MediaItem[];onSelect?:(item:MediaItem)=>void;publicOnly?:boolean};

export function MediaGallery({items,onSelect,publicOnly=false}:Props){
 const [loaded,setLoaded]=useState<MediaItem[]>(items??[]);
 const [query,setQuery]=useState("");const [kind,setKind]=useState("all");const [view,setView]=useState<"grid"|"list">("grid");
 const [loading,setLoading]=useState(!items);const [error,setError]=useState("");const [uploadError,setUploadError]=useState("");const [selected,setSelected]=useState<MediaItem|null>(null);const [editAlt,setEditAlt]=useState("");const [editCaption,setEditCaption]=useState("");const [editVisibility,setEditVisibility]=useState<"private"|"public">("private");const [savingMetadata,setSavingMetadata]=useState(false);const [file,setFile]=useState<File|null>(null);const [alt,setAlt]=useState("");const [caption,setCaption]=useState("");const [visibility,setVisibility]=useState<"private"|"public">("private");const [uploading,setUploading]=useState(false);
 const refresh=async()=>{
  setLoading(true);setError("");
  try{const response=await fetch(`${API_BASE}/api/v1/admin/media`,{credentials:"include"});if(!response.ok)throw new Error(response.status===401?"Sign in through the configured Cloudflare Access admin app to view media.":"Unable to load the media library.");
   const data=await response.json() as {items:MediaItem[]};setLoaded(data.items??[]);
  }catch(e){setError(e instanceof Error?e.message:"Unable to load media.");}finally{setLoading(false);}
 };
 useEffect(()=>{if(!items)void refresh();},[items]);
 const source=items??loaded;
 const filtered=useMemo(()=>source.filter(item=>{
  const matchesQuery=item.filename.toLowerCase().includes(query.toLowerCase())||(item.alt??"").toLowerCase().includes(query.toLowerCase())||(item.caption??"").toLowerCase().includes(query.toLowerCase());
  const matchesKind=kind==="all"||(kind==="images"?item.contentType.startsWith("image/"):kind==="video"?item.contentType.startsWith("video/"):item.contentType==="application/pdf");
  return matchesQuery&&matchesKind;
 }),[source,query,kind]);
 const saveMetadata=async()=>{
  if(!selected)return;setSavingMetadata(true);setUploadError("");
  try{const response=await fetch(`${API_BASE}/api/v1/admin/media/${selected.id}`,{method:"PATCH",credentials:"include",headers:{"content-type":"application/json"},body:JSON.stringify({alt:editAlt,caption:editCaption,visibility:editVisibility})});
   const data=await response.json() as {item?:{alt:string|null;caption:string|null;visibility:"public"|"private"};error?:string};if(!response.ok)throw new Error(data.error??"Could not update media.");
   const updated={...selected,...data.item,url:editVisibility==="public"?`${API_BASE}/media/${selected.id}`:`${API_BASE}/api/v1/admin/media/${selected.id}/file`};setSelected(updated);setLoaded(current=>current.map(item=>item.id===selected.id?updated:item));setUploadError("Media details saved.");
  }catch(e){setUploadError(e instanceof Error?e.message:"Could not update media.");}finally{setSavingMetadata(false);}
 };
 const deleteSelected=async()=>{
  if(!selected||!window.confirm(`Delete "${selected.filename}" from the media library? This cannot be undone.`))return;
  setSavingMetadata(true);setUploadError("");
  try{const response=await fetch(`${API_BASE}/api/v1/admin/media/${selected.id}`,{method:"DELETE",credentials:"include"});if(!response.ok){const data=await response.json() as {error?:string};throw new Error(data.error??"Could not delete media.");}
   setLoaded(current=>current.filter(item=>item.id!==selected.id));setSelected(null);setUploadError("Media deleted.");
  }catch(e){setUploadError(e instanceof Error?e.message:"Could not delete media.");}finally{setSavingMetadata(false);}
 };
 const submitUpload=async()=>{
  if(!file)return;setUploading(true);setUploadError("");
  try{
   const requestBody={filename:file.name,contentType:file.type,size:file.size,alt,caption,visibility};
   const signedResponse=await fetch(`${API_BASE}/api/v1/admin/media/presign`,{method:"POST",credentials:"include",headers:{"content-type":"application/json"},body:JSON.stringify(requestBody)});
   const signedData=await signedResponse.json() as {upload?:{mediaId:string;objectKey:string;uploadUrl:string;headers:Record<string,string>;filename:string;contentType:string;size:number;alt:string|null;caption:string|null;visibility:"public"|"private"};error?:string};
   if(!signedResponse.ok||!signedData.upload)throw new Error(signedData.error??"Could not prepare the R2 upload.");
   const signed=signedData.upload;
   const uploadResponse=await fetch(signed.uploadUrl,{method:"PUT",headers:signed.headers,body:file});
   if(!uploadResponse.ok)throw new Error("Direct R2 upload failed. Check the R2 bucket CORS policy and ensure the signed Content-Type matches the file.");
   const completedResponse=await fetch(`${API_BASE}/api/v1/admin/media/complete`,{method:"POST",credentials:"include",headers:{"content-type":"application/json"},body:JSON.stringify({mediaId:signed.mediaId,objectKey:signed.objectKey,filename:signed.filename,contentType:signed.contentType,size:signed.size,alt:signed.alt,caption:signed.caption,visibility:signed.visibility})});
   const completedData=await completedResponse.json() as {item?:MediaItem;error?:string};
   if(!completedResponse.ok||!completedData.item)throw new Error(completedData.error??"Upload completed but the media record could not be saved.");
   if(items){setUploadError("Upload succeeded. Refresh this picker to see the new asset.");}else{setLoaded(current=>[completedData.item!,...current]);}
   setFile(null);setAlt("");setCaption("");
  }catch(e){setUploadError(e instanceof Error?e.message:"Upload failed.");}finally{setUploading(false);}
 };
 return <section className="media-library">
  <header className="media-header"><div><small>ASSETS / LIBRARY</small><h1>{publicOnly?"Choose an image":"Media library"}</h1><p>{publicOnly?"Select a public image to insert into this story.":"Manage approved images and files reused across the website."}</p></div>
   {!publicOnly&&<label className="upload-label"><HugeiconsIcon icon={Upload04Icon} size={16} strokeWidth={1.7} />Upload media<input type="file" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,application/pdf" onChange={e=>{const selected=e.target.files?.[0]??null;setFile(selected);setAlt("");setUploadError("");}} /></label>}
  </header>
  {file&&!publicOnly&&<div className="upload-panel"><strong>{file.name}</strong><small>{Math.ceil(file.size/1024)} KB · {file.type}</small>
   {file.type.startsWith("image/")&&<label className="field-label">Alt text{visibility==="public"?" (required)":" (recommended)"}<input value={alt} onChange={e=>setAlt(e.target.value)} maxLength={300} placeholder="Describe the meaningful content of the image"/></label>}
   <label className="field-label">Caption<input value={caption} onChange={e=>setCaption(e.target.value)} maxLength={500} placeholder="Optional caption"/></label>
   <label className="field-label">Visibility<select value={visibility} onChange={e=>setVisibility(e.target.value as "private"|"public")}><option value="private">Private — admin only</option><option value="public">Public — usable on website</option></select></label>
   <div className="upload-actions"><button type="button" disabled={uploading||!file||(visibility==="public"&&file.type.startsWith("image/")&&!alt.trim())} onClick={()=>void submitUpload()}><HugeiconsIcon icon={Upload04Icon} size={16} strokeWidth={1.7} />{uploading?"Uploading…":"Upload to media library"}</button><button type="button" className="secondary" disabled={uploading} onClick={()=>setFile(null)}><HugeiconsIcon icon={Cancel01Icon} size={16} strokeWidth={1.7} />Cancel</button></div>
  </div>}
  {uploadError&&<p className="media-error" role="alert">{uploadError}</p>}
  {error&&<div className="media-error" role="alert"><p>{error}</p><button type="button" onClick={()=>void refresh()}><HugeiconsIcon icon={Refresh01Icon} size={16} strokeWidth={1.7} />Try again</button></div>}
  <div className="media-tools"><input aria-label="Search media" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search files, captions or alt text…"/><select aria-label="Filter media type" value={kind} onChange={e=>setKind(e.target.value)}><option value="all">All media</option><option value="images">Images</option><option value="video">Videos</option><option value="pdf">PDFs</option></select><div className="view-toggle"><button type="button" aria-label="Grid view" title="Grid view" aria-pressed={view==="grid"} onClick={()=>setView("grid")}><HugeiconsIcon icon={GridViewIcon} size={17} strokeWidth={1.7} /></button><button type="button" aria-label="List view" title="List view" aria-pressed={view==="list"} onClick={()=>setView("list")}><HugeiconsIcon icon={ListViewIcon} size={17} strokeWidth={1.7} /></button></div></div>
  {loading?<div className="media-empty"><h2>Loading media…</h2></div>:filtered.length?<div className={view==="grid"?"media-grid":"media-list"}>{filtered.map(item=>{
   const disabled=publicOnly&&item.visibility!=="public";
   return <button className="media-item" key={item.id} type="button" disabled={disabled} onClick={()=>{if(onSelect)onSelect(item);else{setSelected(item);setEditAlt(item.alt??"");setEditCaption(item.caption??"");setEditVisibility(item.visibility);setUploadError("");}}} title={disabled?"Private media cannot be inserted into public content":item.filename}>
    <div className="media-preview">{item.contentType.startsWith("image/")?<img src={item.url} alt={item.alt??""} crossOrigin={item.visibility==="private"?"use-credentials":"anonymous"}/>:<span>{item.contentType.startsWith("video/")?"VIDEO":item.contentType==="application/pdf"?"PDF":"FILE"}</span>}</div>
    <div><strong>{item.filename}</strong><small>{item.alt||"Alt text not added"} · {Math.ceil(item.size/1024)} KB</small><small className={item.visibility==="public"?"media-public":"media-private"}>{item.visibility}</small></div>
   </button>;
  })}</div>:<div className="media-empty"><div className="media-empty-icon"><HugeiconsIcon icon={Image01Icon} size={26} strokeWidth={1.6} /></div><h2>{query?"No matching media":error?"Media library unavailable":"Your media library is ready"}</h2><p>{query?"Try a different search or media type.":publicOnly?"Upload and publish an image in the media library first.":"Upload approved images and files here, then reuse them across pages, stories, and programs."}</p><small>{publicOnly?"Only explicitly public media can be inserted into public content.":"Uploads are stored in R2 and metadata is managed in D1."}</small></div>}
  {selected&&!publicOnly&&<section className="media-details"><div><small>SELECTED ASSET</small><h2>{selected.filename}</h2><p>{selected.contentType} · {Math.ceil(selected.size/1024)} KB</p></div>
   {selected.contentType.startsWith("image/")&&<label className="field-label">Alt text<input value={editAlt} onChange={e=>setEditAlt(e.target.value)} maxLength={300}/></label>}
   <label className="field-label">Caption<input value={editCaption} onChange={e=>setEditCaption(e.target.value)} maxLength={500}/></label>
   <label className="field-label">Visibility<select value={editVisibility} onChange={e=>setEditVisibility(e.target.value as "private"|"public")}><option value="private">Private — admin only</option><option value="public">Public — website asset</option></select></label>
   <div className="media-detail-actions"><button type="button" disabled={savingMetadata||(selected.contentType.startsWith("image/")&&editVisibility==="public"&&!editAlt.trim())} onClick={()=>void saveMetadata()}><HugeiconsIcon icon={Upload04Icon} size={16} strokeWidth={1.7} />{savingMetadata?"Working…":"Save details"}</button><button type="button" className="delete-media" disabled={savingMetadata} onClick={()=>void deleteSelected()}>Delete media</button><button type="button" className="secondary" disabled={savingMetadata} onClick={()=>setSelected(null)}><HugeiconsIcon icon={Cancel01Icon} size={16} strokeWidth={1.7} />Close</button></div>
  </section>}
 </section>;
}