"use client";
import { useMemo, useState } from "react";
import { Armchair, Bell, Bookmark, Building2, CalendarClock, CheckCircle2, ChevronRight, Clock3, MapPin, Search, Star, Store, Users, X } from "lucide-react";

type Seat = { id: string; status: "available"|"booked"|"blocked" };
type TableData = { id: string; x: number; y: number; seats: Seat[] };
const initialTables: TableData[] = [
 {id:"A",x:10,y:12,seats:["A1","A2","A3","A4"].map(id=>({id,status:"available"}))},
 {id:"B",x:55,y:12,seats:["B1","B2","B3","B4","B5","B6"].map((id,i)=>({id,status:i<2?"booked":"available"}))},
 {id:"C",x:10,y:58,seats:["C1","C2","C3","C4","C5","C6"].map(id=>({id,status:"available"}))},
 {id:"D",x:55,y:58,seats:["D1","D2","D3","D4"].map(id=>({id,status:"available"}))}
];
const places = [
 {name:"The Orange Table",area:"Indiranagar, Bengaluru",rating:"8.7",hours:"11 AM – 10:30 PM",facilities:"AC · Wi-Fi · Parking"},
 {name:"Lakeview Kitchen",area:"Whitefield, Bengaluru",rating:"9.1",hours:"12 PM – 11 PM",facilities:"Outdoor seating · Family-friendly"},
 {name:"Corner House Café",area:"Koramangala, Bengaluru",rating:"8.4",hours:"9 AM – 10 PM",facilities:"AC · Wi-Fi"}
];
export default function Home(){
 const [role,setRole]=useState<"customer"|"owner">("customer"),[tab,setTab]=useState("discover"),[query,setQuery]=useState("");
 const [selected,setSelected]=useState<string[]>([]),[saved,setSaved]=useState<string[]>([]),[policy,setPolicy]=useState(false);
 const [tables,setTables]=useState(initialTables),[restaurant,setRestaurant]=useState(""),[address,setAddress]=useState(""),[phone,setPhone]=useState("");
 const [message,setMessage]=useState("Preview only — backend, authentication and payments are not connected.");
 const results=useMemo(()=>places.filter(p=>(p.name+" "+p.area).toLowerCase().includes(query.toLowerCase())),[query]);
 const count=selected.length;
 function toggle(id:string,owner=false){setTables(old=>old.map(t=>({...t,seats:t.seats.map(s=>s.id===id?{...s,status:owner?(s.status==="blocked"?"available":"blocked"):s.status}:s)})));if(!owner)setSelected(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);}
 return <main className="shell">
  <header><a className="brand"><span className="mark"><Armchair/></span>Lock<span>TheSeat</span></a><div className="right"><small>DEMO PREVIEW</small><Bell/><b>LS</b></div></header>
  <section className="hero"><div><p className="eyebrow">SMART RESTAURANT SEATING</p><h1>Make every seat <em>count.</em></h1><p>Discover restaurants, choose your seats and reserve with confidence.</p></div><div className="switch"><button className={role==="customer"?"active":""} onClick={()=>{setRole("customer");setTab("discover")}}>Customer</button><button className={role==="owner"?"active":""} onClick={()=>{setRole("owner");setTab("overview")}}>Restaurant owner</button></div></section>
  <div className="notice"><CheckCircle2 size={17}/>{message}</div>
  <div className="layout"><aside><label>{role==="customer"?"CUSTOMER SPACE":"OWNER SPACE"}</label>
   {(role==="customer"?[["discover","Discover"],["saved","Saved restaurants"],["bookings","My bookings"]]:[["overview","Overview"],["register","Register restaurant"],["ownerbookings","All bookings"],["floor","Seat matrix"],["reviews","Customer reviews"]]).map(([key,label])=><button key={key} className={tab===key?"nav activeNav":"nav"} onClick={()=>setTab(key)}>{label}<ChevronRight size={15}/></button>)}
   <div className="tip"><Clock3/><b>2-hour booking window</b><p>Arrive within your booking validity. The restaurant may extend the time.</p></div>
  </aside><section className="content">
  {role==="customer"&&tab==="discover"&&<><div className="heading"><div><label>FIND YOUR PLACE</label><h2>Discover restaurants</h2></div><small>{results.length} demo results</small></div><div className="search"><Search/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search restaurant name or location"/></div><div className="cards">{results.map((p,i)=><article className="card" key={p.name}><div className={"photo photo"+i}><button onClick={()=>setSaved(old=>old.includes(p.name)?old.filter(x=>x!==p.name):[...old,p.name])}><Bookmark fill={saved.includes(p.name)?"currentColor":"none"}/></button></div><div className="cardBody"><div className="title"><b>{p.name}</b><strong><Star size={13} fill="currentColor"/>{p.rating}/10</strong></div><p><MapPin size={13}/>{p.area}</p><p><Clock3 size={13}/>{p.hours}</p><small>{p.facilities}</small><button className="primary" onClick={()=>setTab("booking")}>View seats <ChevronRight size={15}/></button></div></article>)}</div></>}
  {role==="customer"&&tab==="saved"&&<><div className="heading"><h2>Saved restaurants</h2></div>{saved.length?saved.map(n=><div className="row" key={n}><Bookmark/>{n}<button onClick={()=>setSaved(old=>old.filter(x=>x!==n))}>Remove</button></div>):<div className="empty"><Bookmark/><h3>No saved restaurants yet</h3><p>Save a restaurant from Discover to find it here later.</p></div>}</>}
  {role==="customer"&&tab==="bookings"&&<div className="empty"><CalendarClock/><h3>My bookings</h3><p>Active, completed, cancelled and expired bookings will appear here after backend setup.</p></div>}
  {role==="customer"&&tab==="booking"&&<><button className="back" onClick={()=>setTab("discover")}>← Back to search</button><div className="heading"><h2>Choose your seats</h2><small>Top-down seat map · Demo</small></div><Floor tables={tables} selected={selected} onToggle={id=>toggle(id)}/><div className="summary"><b>{count} seats selected</b><b>₹{count*50} advance</b><small>{selected.join(", ")||"Select green seats"}</small></div><label className="policy"><input type="checkbox" checked={policy} onChange={e=>setPolicy(e.target.checked)}/> I understand the ₹50-per-seat advance policy, two-hour validity and ₹10-per-seat cancellation charge.</label><button className="primary wide" disabled={!count||!policy} onClick={()=>setMessage("Demo only: no payment was taken and no seats were reserved.")}>Continue to payment</button></>}
  {role==="owner"&&tab==="overview"&&<><div className="heading"><div><label>RESTAURANT CONTROL CENTRE</label><h2>Owner dashboard</h2></div></div><div className="stats">{["All bookings","Active","Paid / completed","Cancelled / expired"].map(x=><div><small>{x}</small><b>0</b><small>Backend not connected</small></div>)}</div><div className="empty"><Building2/><h3>Welcome to your owner space</h3><p>Register your restaurant to start configuring its profile and seat matrix.</p><button className="primary" onClick={()=>setTab("register")}>Register restaurant</button></div></>}
  {role==="owner"&&tab==="register"&&<><div className="heading"><h2>Restaurant registration</h2></div><div className="form"><label>Restaurant name<input value={restaurant} onChange={e=>setRestaurant(e.target.value)} placeholder="Restaurant name"/></label><label>Restaurant address<input value={address} onChange={e=>setAddress(e.target.value)} placeholder="Full address"/></label><label>Owner contact number<input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="Contact number"/></label><label>Restaurant photos<div className="upload">Photo upload is enabled after storage configuration.</div></label><button className="primary" onClick={()=>setMessage(restaurant&&address?"Demo only: registration details are not saved or published yet.":"Enter restaurant name and address.")}>Continue to seat matrix</button></div></>}
  {role==="owner"&&tab==="ownerbookings"&&<div className="empty"><Users/><h3>All bookings</h3><p>Booking records, receipts, payment status, cancellation and expiry actions will connect to the database.</p></div>}
  {role==="owner"&&tab==="floor"&&<><div className="heading"><h2>Seat matrix editor</h2></div><p className="sub">Click a seat to block or unblock it in this preview.</p><Floor tables={tables} selected={[]} onToggle={id=>toggle(id,true)}/><button className="primary" onClick={()=>setMessage("Demo only: seat matrix is not saved yet.")}>UPDATE MATRIX</button></>}
  {role==="owner"&&tab==="reviews"&&<div className="empty"><Star/><h3>Customer reviews</h3><p>Text-only reviews and ratings out of 10 from completed bookings will appear here.</p></div>}
  </section></div><footer>© 2026 LockTheSeat <span>Reserve smarter. Dine happier.</span></footer>
 </main>;
}
function Floor({tables,selected,onToggle}:{tables:TableData[],selected:string[],onToggle:(id:string)=>void}){return <div className="floor"><div className="legend"><span>🟢 Available</span><span>🔴 Booked</span><span>⚪ Blocked</span><span>🟠 Selected</span></div><div className="canvas">{tables.map(t=><div className="table" style={{left:t.x+"%",top:t.y+"%"}} key={t.id}><div className="tableTop">Table {t.id}</div><div className="seats">{t.seats.map(s=><button key={s.id} disabled={s.status==="booked"} className={`${s.status} ${selected.includes(s.id)?"chosen":""}`} onClick={()=>onToggle(s.id)}>{s.id}</button>)}</div></div>)}<span className="reception">RECEPTION</span><span className="wash">HANDWASH</span></div></div>}
