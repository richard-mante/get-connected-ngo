"use client";

import { useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowUpRight01Icon,
  FloppyDiskIcon,
  Heading01Icon,
  ImageAdd01Icon,
  LeftToRightListBulletIcon,
  QuoteDownIcon,
  Redo01Icon,
  TextBoldIcon,
  TextItalicIcon,
  Undo02Icon,
} from "@hugeicons/core-free-icons";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import { MediaGallery } from "./MediaGallery";

const API_BASE=(process.env.NEXT_PUBLIC_API_BASE_URL??"http://localhost:8787").replace(/\/$/,"");
type ContentStatus="draft"|"review"|"published"|"archived";
// GET CONNECTED GLOBAL schedules events in Ghana (Africa/Accra), which is UTC year-round.
const toGhanaDateTimeInput=(value:string|undefined)=>{if(!value)return "";const date=new Date(value);if(!Number.isFinite(date.getTime()))return value.slice(0,16);return `${date.getUTCFullYear()}-${String(date.getUTCMonth()+1).padStart(2,"0")}-${String(date.getUTCDate()).padStart(2,"0")}T${String(date.getUTCHours()).padStart(2,"0")}:${String(date.getUTCMinutes()).padStart(2,"0")}`;};
const fromGhanaDateTimeInput=(value:string)=>value?`${value}:00+00:00`:"";
export function ContentEditor({contentId:initialContentId=null,contentType="story"}:{contentId?:string|null;contentType?:"story"|"program"|"event"|"page"}){
 const [title,setTitle]=useState("");const [slug,setSlug]=useState("");const [summary,setSummary]=useState("");const [savedBody,setSavedBody]=useState('{"type":"doc","content":[{"type":"paragraph"}]}');
 const [showMediaPicker,setShowMediaPicker]=useState(false);const [contentId,setContentId]=useState<string|null>(initialContentId);const [busy,setBusy]=useState(false);const [notice,setNotice]=useState("");const [noticeError,setNoticeError]=useState(false);const [status,setStatus]=useState<ContentStatus>("draft");const [type,setType]=useState<"story"|"program"|"event"|"page">(contentType);const [metadata,setMetadata]=useState<Record<string,string>>({});
 const editor=useEditor({immediatelyRender:false,extensions:[StarterKit,Image.configure({allowBase64:false,inline:false}),Placeholder.configure({placeholder:"Start writing…"})],content:{type:"doc",content:[{type:"paragraph"}]},onUpdate:({editor})=>setSavedBody(JSON.stringify(editor.getJSON()))});
 useEffect(()=>{if(!initialContentId||!editor)return;let active=true;(async()=>{try{const response=await fetch(`${API_BASE}/api/v1/admin/content/${initialContentId}`,{credentials:"include"});if(!response.ok)throw new Error(response.status===401?"Sign in through Cloudflare Access to edit this story.":"Could not load this story.");const data=await response.json() as {item:{id:string;type:string;title:string;slug:string;summary:string|null;body:string|null;status:ContentStatus;metadata:Record<string,string>|null}};if(!active)return;const item=data.item;setContentId(item.id);setType(item.type as "story"|"program"|"event"|"page");setTitle(item.title);setSlug(item.slug);setSummary(item.summary??"");setStatus(item.status);setMetadata(item.metadata??{});const body=item.body??"{}";setSavedBody(body);editor.commands.setContent(JSON.parse(body));}catch(e){if(active){setNoticeError(true);setNotice(e instanceof Error?e.message:"Could not load this story.");}}})();return()=>{active=false;};},[initialContentId,editor]);
 const updateTitle=(value:string)=>{setTitle(value);setSlug(value.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""));};
 const save=async(nextStatus:"draft"|"published")=>{
  if(!title.trim()||!slug.trim()){setNoticeError(true);setNotice("Add a title and valid URL slug before saving.");return;}
  setBusy(true);setNotice("");setNoticeError(false);
  try{const payload={type,title:title.trim(),slug:slug.trim(),summary:summary.trim()||undefined,body:savedBody,metadata,status:nextStatus};
   const response=await fetch(contentId?`${API_BASE}/api/v1/admin/content/${contentId}`:`${API_BASE}/api/v1/admin/content`,{method:contentId?"PUT":"POST",credentials:"include",headers:{"content-type":"application/json"},body:JSON.stringify(payload)});
   const data=await response.json() as {item?:{id:string};error?:string};if(!response.ok)throw new Error(data.error??"Could not save this story.");
   if(data.item?.id)setContentId(data.item.id);setStatus(nextStatus);setNotice(nextStatus==="published"?`${type[0].toUpperCase()+type.slice(1)} published.`:"Draft saved.");setNoticeError(false);
  }catch(e){setNoticeError(true);setNotice(e instanceof Error?e.message:"Could not save this story.");}finally{setBusy(false);}
 };
 return <div className="content-editor-page">
  <header className="editor-header"><div><small>CONTENT / {contentId?`EDIT ${type.toUpperCase()}`:`NEW ${type.toUpperCase()}`}</small><h1>{contentId?`Edit ${type}`:`Create ${type}`}</h1><p>Manage published {type} information for Get Connected.</p></div><span className="draft-pill">{status==="published"?"Published":status==="review"?"In review":status==="archived"?"Archived":"Draft"}</span></header>
  {notice&&<p className={noticeError?"editor-alert error":"editor-alert"} role="status">{notice}</p>}
  <div className="editor-grid"><section className="editor-main">
   {!contentId&&<label className="field-label">Content type<select value={type} onChange={e=>setType(e.target.value as typeof type)}><option value="story">Story / news</option><option value="program">Program</option><option value="event">Event</option><option value="page">Page</option></select></label>}<label className="field-label">Title<input value={title} onChange={e=>updateTitle(e.target.value)} placeholder="Enter a clear title"/></label>
   <label className="field-label">URL slug<input value={slug} onChange={e=>setSlug(e.target.value)} placeholder="story-url"/></label>
   <label className="field-label">Short summary<textarea value={summary} onChange={e=>setSummary(e.target.value)} rows={3} placeholder="A short introduction for cards and search results"/></label>{type==="event"&&<div className="editor-card event-meta-card"><h2>Event details</h2><label className="field-label">Event category<select value={metadata.eventCategory??"general"} onChange={e=>setMetadata(m=>({...m,eventCategory:e.target.value}))}><option value="general">General event</option><option value="mentorship_session">Mentorship session</option></select></label><label className="field-label">Start date and time (Ghana time, GMT)<input type="datetime-local" value={toGhanaDateTimeInput(metadata.startAt)} onChange={e=>setMetadata(m=>({...m,startAt:fromGhanaDateTimeInput(e.target.value)}))}/></label><label className="field-label">End date and time (optional, Ghana time, GMT)<input type="datetime-local" value={toGhanaDateTimeInput(metadata.endAt)} onChange={e=>setMetadata(m=>({...m,endAt:fromGhanaDateTimeInput(e.target.value)}))}/></label><label className="field-label">Location or venue<input value={metadata.location??""} onChange={e=>setMetadata(m=>({...m,location:e.target.value}))} placeholder="Venue or online details"/></label><label className="field-label">Registration or information URL (optional)<input type="url" value={metadata.registrationUrl??""} onChange={e=>setMetadata(m=>({...m,registrationUrl:e.target.value}))} placeholder="https://…"/></label></div>}{type==="program"&&<div className="editor-card event-meta-card"><h2>Program details</h2><label className="field-label">Programme category<select value={metadata.programCategory??"general"} onChange={e=>setMetadata(m=>({...m,programCategory:e.target.value}))}><option value="general">General programme</option><option value="mentorship">Mentorship programme</option></select></label><label className="field-label">Focus area<input value={metadata.focusArea??""} onChange={e=>setMetadata(m=>({...m,focusArea:e.target.value}))}/></label><label className="field-label">Who the program serves<input value={metadata.beneficiaries??""} onChange={e=>setMetadata(m=>({...m,beneficiaries:e.target.value}))}/></label><label className="field-label">Objectives<textarea rows={3} value={metadata.objectives??""} onChange={e=>setMetadata(m=>({...m,objectives:e.target.value}))}/></label></div>}
   <div className="editor-card"><div className="editor-toolbar" aria-label="Text formatting">
    <button type="button" aria-label="Bold" title="Bold" onClick={()=>editor?.chain().focus().toggleBold().run()} aria-pressed={editor?.isActive("bold")}><HugeiconsIcon icon={TextBoldIcon} size={17} strokeWidth={1.7} /></button><button type="button" aria-label="Italic" title="Italic" onClick={()=>editor?.chain().focus().toggleItalic().run()} aria-pressed={editor?.isActive("italic")}><HugeiconsIcon icon={TextItalicIcon} size={17} strokeWidth={1.7} /></button><button type="button" aria-label="Heading" title="Heading" onClick={()=>editor?.chain().focus().toggleHeading({level:2}).run()} aria-pressed={editor?.isActive("heading",{level:2})}><HugeiconsIcon icon={Heading01Icon} size={17} strokeWidth={1.7} /></button><button type="button" aria-label="Bulleted list" title="Bulleted list" onClick={()=>editor?.chain().focus().toggleBulletList().run()} aria-pressed={editor?.isActive("bulletList")}><HugeiconsIcon icon={LeftToRightListBulletIcon} size={17} strokeWidth={1.7} /></button><button type="button" aria-label="Quote" title="Quote" onClick={()=>editor?.chain().focus().toggleBlockquote().run()} aria-pressed={editor?.isActive("blockquote")}><HugeiconsIcon icon={QuoteDownIcon} size={17} strokeWidth={1.7} /></button><button type="button" aria-label="Insert image" title="Insert image" onClick={()=>setShowMediaPicker(value=>!value)} aria-expanded={showMediaPicker}><HugeiconsIcon icon={ImageAdd01Icon} size={17} strokeWidth={1.7} /></button><button type="button" aria-label="Undo" title="Undo" onClick={()=>editor?.chain().focus().undo().run()}><HugeiconsIcon icon={Undo02Icon} size={17} strokeWidth={1.7} /></button><button type="button" aria-label="Redo" title="Redo" onClick={()=>editor?.chain().focus().redo().run()}><HugeiconsIcon icon={Redo01Icon} size={17} strokeWidth={1.7} /></button>
   </div><EditorContent editor={editor} className="tiptap-content"/></div>
   {showMediaPicker&&<div className="editor-media-picker"><MediaGallery publicOnly onSelect={item=>{editor?.chain().focus().setImage({src:item.url,alt:item.alt??""}).run();setShowMediaPicker(false);}}/><button type="button" className="picker-close" onClick={()=>setShowMediaPicker(false)}>Close media picker</button></div>}
   <p className="editor-note">Content is stored as structured Tiptap JSON. Save and publish requests use the authenticated CMS API.</p><details className="content-json"><summary>Editor document preview</summary><pre>{savedBody}</pre></details>
  </section><aside className="editor-sidebar">
   <section><h2>Publishing</h2><p>{status==="published"?"This story is marked as published.":"Save a draft or publish the story when it is ready."}</p><button type="button" className="secondary" disabled={busy||!title.trim()||!slug.trim()} onClick={()=>void save("draft")}><HugeiconsIcon icon={FloppyDiskIcon} size={16} strokeWidth={1.7} />{busy?"Saving…":"Save draft"}</button><button type="button" disabled={busy||!title.trim()||!slug.trim()} onClick={()=>void save("published")}><HugeiconsIcon icon={ArrowUpRight01Icon} size={16} strokeWidth={1.7} />{busy?"Saving…":"Publish story"}</button><small>Cloudflare Access protects CMS write endpoints.</small></section>
   <section><h2>Featured image</h2><p>Insert approved public images into the story using the media picker.</p><button type="button" className="secondary" onClick={()=>setShowMediaPicker(true)}><HugeiconsIcon icon={ImageAdd01Icon} size={16} strokeWidth={1.7} />Choose from media</button></section>
   <section><h2>Story details</h2><p>Type: {type}</p><p>Status: {status}</p><p>Body format: Tiptap JSON</p>{contentId&&<small>Record ID: {contentId}</small>}</section>
  </aside></div>
 </div>;
}