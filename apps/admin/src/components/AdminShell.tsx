const navigation=[
 {label:"Overview",href:"/",icon:"⌂",group:"WORKSPACE"},
 {label:"Website content",href:"/website-content",icon:"✦"},
 {label:"Content library",href:"/content",icon:"▤"},
 {label:"Programs",href:"/content?type=program",icon:"◎"},
 {label:"Events",href:"/content?type=event",icon:"◷"},
 {label:"Media gallery",href:"/media",icon:"▧",group:"LIBRARY"},
 {label:"Contact inbox",href:"/enquiries",icon:"✉"},
 {label:"Organization settings",href:"/settings",icon:"⚙",group:"SETTINGS"}
];
export function AdminShell({children}:{children:React.ReactNode}){
 return <div className="admin-shell"><aside className="admin-sidebar"><a className="admin-brand" href="/" aria-label="Get Connected Global admin home"><img className="admin-brand-logo" src="/brand-logo.svg" alt="Get Connected Global" /><span className="admin-brand-caption">CONTENT STUDIO</span></a><nav aria-label="Admin navigation">{navigation.map((item,index)=><div key={item.href}>{item.group&&<p className="admin-nav-group">{item.group}</p>}<a className={index===0?"admin-nav-link overview-link":"admin-nav-link"} href={item.href}><span aria-hidden="true">{item.icon}</span>{item.label}</a></div>)}</nav><div className="admin-sidebar-footer"><span className="admin-status-dot"/> CMS workspace <small>Get Connected NGO</small></div></aside><div className="admin-workspace"><header className="admin-topbar"><span>Get Connected <span>/</span> Admin workspace</span><a href="/website-content">Edit website ↗</a></header>{children}</div></div>;
}
