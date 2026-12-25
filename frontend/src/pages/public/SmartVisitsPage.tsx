import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, CalendarDays, CheckCircle2, Clock, Info, MapPin, BarChart3, ChevronRight, Sparkles } from 'lucide-react';
import { useVisio } from '../../context/VisioContext';
import { derivePublicCrowdStatus } from '../../utils/occupancy';
import { HourlyOccupancyChart } from '../../components/charts/HourlyOccupancyChart';
import { StatusBadge } from '../../components/common/StatusBadge';

function localDate(offset=0){const d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
export function SmartVisitsPage(){
 const {publicBranches}=useVisio();
 const [params,setParams]=useSearchParams();
 const [date,setDate]=useState(localDate(1));
 const [a,setA]=useState('09:00');const [b,setB]=useState('14:00');
 const branch=publicBranches.find(x=>x.id===params.get('branch'))||publicBranches[0];
 const adjustment=useMemo(()=>{const day=new Date(date+'T12:00:00').getDay();return day===1||day===5?6:day===0||day===6?-10:0;},[date]);
 const hourly=useMemo(()=>branch?.hasSufficientHistory?branch.hourlyPattern.map(x=>({...x,occupancy:Math.max(0,Math.min(100,x.occupancy+adjustment))})):[],[branch,adjustment]);
 const ranked=[...hourly].sort((x,y)=>x.occupancy-y.occupancy||x.hour.localeCompare(y.hour));
 const best=ranked[0], options=ranked.slice(0,3);
 const slotA=hourly.find(x=>x.hour===a)||hourly[0];const slotB=hourly.find(x=>x.hour===b)||hourly[hourly.length-1];
 const dateLabel=date?new Date(date+'T12:00:00').toLocaleDateString('en-LK',{weekday:'long',day:'numeric',month:'long'}):'Choose a date';
 const setBranch=(id:string)=>setParams({branch:id},{replace:true});
 return <div className="ex-page">
  <div className="ex-crumb"><Link to="/">Home</Link><ChevronRight size={14}/> Plan a visit</div>
  <header className="ex-page-head"><div><span className="ex-kicker">VISIO / SMART VISITS</span><h1>Find a quieter moment.</h1><p>Compare expected crowd levels before choosing when to visit.</p></div><span className="ex-demo"><Info size={14}/> Sample data only</span></header>
  <div className="ex-planner">
   <aside className="ex-card ex-plan-controls"><div className="ex-step"><span>01</span><div><h2>Plan your visit</h2><p>Choose a branch and preferred day.</p></div></div>
    <label htmlFor="sv-branch">Branch</label><select id="sv-branch" value={branch?.id||''} onChange={e=>setBranch(e.target.value)} disabled={!publicBranches.length}>{publicBranches.length?publicBranches.map(x=><option key={x.id} value={x.id}>{x.name} · {x.city}</option>):<option>No branches available</option>}</select>
    {branch&&<div className="ex-location"><MapPin size={17}/><div><strong>{branch.city} · {branch.institutionType}</strong><p>{branch.openingHours}</p></div></div>}
    <label htmlFor="sv-date">Visit date</label><input id="sv-date" type="date" min={localDate()} value={date} onChange={e=>setDate(e.target.value)}/>
    <div className="ex-date-options">{[0,1,2].map((n)=><button key={n} type="button" aria-pressed={date===localDate(n)} onClick={()=>setDate(localDate(n))}>{n===0?'Today':n===1?'Tomorrow':new Date(localDate(n)+'T12:00:00').toLocaleDateString('en-LK',{weekday:'short'})}</button>)}</div>
    <div className="ex-note"><Info size={17}/><p>All dates, opening hours and occupancy estimates are demonstration values. Confirm actual opening hours before travelling.</p></div>
    {branch&&<Link className="ex-text-link" to={'/branches/'+branch.id}>View branch details <ArrowRight size={15}/></Link>}
   </aside>
   <div className="ex-plan-content">
    {best&&date?<><section className="ex-recommend"><div><div className="ex-recommend-label"><Sparkles size={17}/> LOWEST SAMPLE OCCUPANCY</div><h2>{best.hour}</h2><p>{dateLabel} · {branch?.city}</p><div className="ex-recommend-caption"><CheckCircle2 size={16}/> Based on the selected sample pattern</div></div><div className="ex-recommend-number"><span>Estimated occupancy</span><strong>{best.occupancy}%</strong><StatusBadge status={derivePublicCrowdStatus(best.occupancy,true)}/></div></section>
    <section className="ex-card"><div className="ex-step"><span>02</span><div><h2>Explore the day</h2><p>{dateLabel} · illustrative hourly estimates</p></div></div>
      <HourlyOccupancyChart data={hourly} height={250}/>
      <div className="ex-legend"><span><i style={{background:'#15803D'}}/> Normal</span><span><i style={{background:'#A15C05'}}/> Busy</span><span><i style={{background:'#C43242'}}/> Very busy</span></div>
      <h3 className="ex-subhead">Lowest three sample time slots</h3><div className="ex-slots">{options.map((x,i)=><button type="button" key={x.hour} onClick={()=>setA(x.hour)} aria-label={'Compare '+x.hour} aria-pressed={slotA?.hour===x.hour}><span>{i===0?'Lowest estimate':'Alternative'}</span><strong><Clock size={17}/>{x.hour}</strong><small>{x.occupancy}% occupancy</small></button>)}</div>
    </section>
    <section className="ex-card"><div className="ex-step"><span>03</span><div><h2>Compare two times</h2><p>Choose the option that best suits your day.</p></div></div>
     <div className="ex-compare">{[{label:'Option A',slot:slotA,set:setA},{label:'Option B',slot:slotB,set:setB}].map(({label,slot,set},i)=><div key={label} className="ex-compare-item"><label htmlFor={'compare-'+i}>{label}</label><select id={'compare-'+i} value={slot?.hour||''} onChange={e=>set(e.target.value)}>{hourly.map(x=><option value={x.hour} key={x.hour}>{x.hour}</option>)}</select><strong>{slot?.occupancy??'—'}%</strong>{slot&&<StatusBadge status={derivePublicCrowdStatus(slot.occupancy,true)}/>}<div className="ex-meter"><i style={{width:(slot?.occupancy||0)+'%'}}/></div></div>)}</div>
     {slotA&&slotB&&<div className="ex-compare-result"><BarChart3 size={19}/><span>{slotA.occupancy===slotB.occupancy?'Both times have the same estimated occupancy.':(slotA.occupancy<slotB.occupancy?slotA.hour:slotB.hour)+' has '+Math.abs(slotA.occupancy-slotB.occupancy)+' percentage points lower estimated occupancy.'} This is not a waiting-time guarantee.</span></div>}
    </section></>:<section className="ex-card ex-empty"><CalendarDays size={36}/><h2>{!date?'Choose a visit date':'Not enough sample history'}</h2><p>Choose another branch or date to explore available illustrative estimates.</p><Link to="/branches" className="ex-text-link">Browse branches <ArrowRight size={16}/></Link></section>}
   </div>
  </div>
 </div>;
}
