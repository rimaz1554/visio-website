import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, AlertTriangle, ArrowRight, ArrowUpRight, Camera, ClipboardList, CheckCircle2, Gauge, Users, TrendingUp, Wifi, WifiOff, ShieldCheck, Pentagon, Clock } from 'lucide-react';
import { useVisio } from '../../context/VisioContext';
import { calculateOccupancyPercentage, deriveStaffCrowdStatus, formatRelativeTimestamp } from '../../utils/occupancy';
import { OccupancyTrendChart } from '../../components/charts/OccupancyTrendChart';
import { StatusBadge } from '../../components/common/StatusBadge';
import { SimulatedCctvCanvas } from '../../components/staff/SimulatedCctvCanvas';
import { apiRequest } from '../../services/api';

const tone=(s:string)=>s==='Critical'?'#C43242':s==='Warning'?'#A15C05':s==='Unavailable'?'#65778A':'#087E77';
export const OverviewPage:React.FC=()=>{
 const {cameras,zones,alerts,incidents,historyByCamera,forecastByCamera,settings,publicBranches,selectedBranchId,connectionMode,lastSync,staffUser}=useVisio();
 const branch=publicBranches.find(b=>b.id===selectedBranchId);
 const scope=cameras.filter(c=>c.branchId===selectedBranchId);
 const ids=new Set(scope.map(c=>c.id));
 const activeAlerts=alerts.filter(a=>ids.has(a.cameraId)&&!a.acknowledged);
 const activeIncidents=incidents.filter(i=>ids.has(i.cameraId)&&i.status!=='Resolved');
 const [selected,setSelected]=useState('');
 const primary=scope.find(c=>c.id===selected)||scope[0];
 const zone=zones.find(z=>z.cameraId===primary?.id);
 const valid=Boolean(primary?.enabled&&primary.isConnected&&primary.status!=='Offline');
 const capacity=zone?.maxCapacity||primary?.maxCapacity||0;
 const pct=valid&&primary?calculateOccupancyPercentage(primary.stabilisedCount,capacity):0;
 const warning=zone?.warningThreshold??settings.warningThreshold,critical=zone?.criticalThreshold??settings.criticalThreshold;
 const status=deriveStaffCrowdStatus(pct,valid,warning,critical);
 const history=historyByCamera[primary?.id||'']||[];
 const forecast=forecastByCamera[primary?.id||''];
 const connected=scope.filter(c=>c.enabled&&c.isConnected&&c.status!=='Offline').length;
 const [vision,setVision]=useState('Checking');
 const [api,setApi]=useState('Checking');
 useEffect(()=>{let alive=true;const check=()=>{apiRequest<{status:string}>('/health').then(r=>alive&&setApi(r.status==='UP'?'Available':'Unavailable')).catch(()=>alive&&setApi('Unavailable'));apiRequest<{status:string}>('/staff/vision/health').then(r=>alive&&setVision(r.status==='ready'?'Ready for tests':'Unavailable')).catch(()=>alive&&setVision('Unavailable'));};check();const t=window.setInterval(check,30000);return()=>{alive=false;clearInterval(t);};},[]);
 const metrics=[
 {label:'Occupancy',value:valid?pct+'%':'—',detail:'Selected camera zone',Icon:Gauge,color:tone(status),to:'/control/live'},
 {label:'People counted',value:valid?String(primary?.stabilisedCount):'—',detail:capacity?'Capacity '+capacity:'No capacity configured',Icon:Users,color:'#087E77',to:'/control/live'},
 {label:'Available cameras',value:connected+'/'+scope.length,detail:'Simulated connections',Icon:Camera,color:'#3159AD',to:'/control/cameras'},
 {label:'Open alerts',value:String(activeAlerts.length),detail:'Awaiting acknowledgement',Icon:AlertTriangle,color:activeAlerts.length?'#A15C05':'#087E77',to:'/control/alerts'},
 {label:'Active incidents',value:String(activeIncidents.length),detail:'Open or in review',Icon:ClipboardList,color:activeIncidents.length?'#C43242':'#087E77',to:'/control/incidents'}
 ];
 return <div className="ux-overview space-y-6">
  <div className="ux-dashboard-heading"><div><p className="ux-eyebrow">WORKSPACE / OPERATIONS</p><h1>Operations overview</h1><p>{branch?.name||'Selected branch'} · {staffUser?.workspaceMode==='pilot'?'Private pilot':'Demonstration workspace'}</p></div><Link className="ux-primary" to="/control/live"><Activity size={18}/> Open live monitor <ArrowRight size={17}/></Link></div>
  <div className="ux-workspace-strip"><div><ShieldCheck size={19}/><span><strong>Simulation mode</strong><small>No institutional camera feeds connected.</small></span></div><span className="ux-sync"><span className={'ux-sync-dot '+(connectionMode==='live'?'on':'')}/>{connectionMode==='live'?'Live API updates':connectionMode==='polling'?'Polling fallback':'Connecting'}{lastSync&&<small>· Synced {formatRelativeTimestamp(lastSync)}</small>}</span></div>
  <div className="ux-metrics">{metrics.map(({label,value,detail,Icon,color,to})=><Link to={to} className="ux-metric" key={label}><div><span className="ux-metric-icon" style={{color,background:color+'12'}}><Icon size={19}/></span><ArrowUpRight size={15} className="ux-metric-arrow"/></div><span>{label}</span><strong style={{color}}>{value}</strong><small>{detail}</small></Link>)}</div>
  <div className="ux-overview-grid">
   <section className="ux-panel"><div className="ux-panel-head"><div><h2>Occupancy intelligence</h2><p>Selected camera · stabilised sample history</p></div><select aria-label="Choose overview camera" value={primary?.id||''} onChange={e=>setSelected(e.target.value)} disabled={!scope.length}>{scope.length?scope.map(c=><option value={c.id} key={c.id}>{c.name}</option>):<option>No cameras</option>}</select></div>
   {primary?<><div className="ux-chart-summary"><strong>{valid?pct+'%':'Unavailable'}</strong><StatusBadge status={status}/><span>{zone?.name||primary.location}</span></div>{valid&&history.length?<OccupancyTrendChart data={history} warningThreshold={warning} criticalThreshold={critical} height={252}/>:<div className="ux-empty-chart"><TrendingUp size={28}/><strong>{valid?'No sample history yet':'Camera unavailable'}</strong><p>{valid?'Use Live Monitoring to generate sample observations.':'Reconnect the simulated camera to resume monitoring.'}</p></div>}<div className="ux-chart-legend"><span><i style={{background:'#087E77'}}/> Occupancy</span><span><i style={{background:'#A15C05'}}/> Warning {warning}%</span><span><i style={{background:'#C43242'}}/> Critical {critical}%</span></div></>:<div className="ux-empty-chart"><Camera size={28}/><strong>No cameras in this branch</strong><Link to="/control/cameras">Configure cameras →</Link></div>}
   </section>
   <section className="ux-panel ux-attention"><div className="ux-panel-head"><div><h2>Needs attention</h2><p>Unacknowledged alerts in this branch</p></div><Link to="/control/alerts">All alerts <ArrowRight size={14}/></Link></div>{activeAlerts.length?activeAlerts.slice().sort((a,b)=>Number(b.severity==='Critical')-Number(a.severity==='Critical')||b.timestamp.localeCompare(a.timestamp)).slice(0,4).map(a=><Link to="/control/alerts" key={a.id} className="ux-alert-row"><span className="ux-alert-symbol" style={{color:a.severity==='Critical'?'#C43242':'#A15C05',background:a.severity==='Critical'?'#FDEBED':'#FFF3DC'}}><AlertTriangle size={18}/></span><div><strong>{a.zoneName}</strong><p>{a.currentOccupancy}% occupancy · {formatRelativeTimestamp(a.timestamp)}</p><StatusBadge status={a.severity}/></div><ArrowRight size={15}/></Link>):<div className="ux-empty-chart"><CheckCircle2 size={30}/><strong>Nothing awaiting review</strong><p>No unacknowledged alerts for this branch.</p></div>}<Link className="ux-panel-foot" to="/control/incidents">Review {activeIncidents.length} active incident{activeIncidents.length===1?'':'s'} <ArrowRight size={15}/></Link></section>
  </div>
  <div className="ux-overview-grid">
   <section className="ux-panel"><div className="ux-panel-head"><div><h2>Camera preview</h2><p>{primary?.name||'No camera selected'} · Simulation</p></div><Link to="/control/live">Monitor <ArrowRight size={15}/></Link></div>{primary?<SimulatedCctvCanvas cameraName={primary.name} zoneName={zone?.name||primary.location} status={primary.status} peopleCount={primary.stabilisedCount} polygonPoints={zone?.polygonPoints||[]} compact/>:<div className="ux-empty-chart">Select a branch with cameras.</div>}</section>
   <section className="ux-panel"><div className="ux-panel-head"><div><h2>Next 15 minutes</h2><p>Experimental server forecast</p></div><Link to="/control/predictions">Forecasts <ArrowRight size={15}/></Link></div>{valid&&settings.forecastEnabled&&forecast?.steps.length?<><div className="ux-forecast-trend"><TrendingUp size={19}/><strong>{forecast.trend}</strong><span>Estimated trend</span></div><div className="ux-forecast-grid">{forecast.steps.map(f=><div key={f.horizonLabel}><small>{f.horizonLabel}</small><strong style={{color:f.estimatedOccupancy>=critical?'#C43242':f.estimatedOccupancy>=warning?'#A15C05':'#087E77'}}>{f.estimatedOccupancy}%</strong></div>)}</div><p className="ux-small">{forecast.reason} Not a guarantee.</p></>:<div className="ux-empty-chart"><Clock size={27}/><strong>Forecast unavailable</strong><p>Requires an enabled camera and sufficient sample history.</p></div>}</section>
  </div>
  <div className="ux-overview-grid">
   <section className="ux-panel"><div className="ux-panel-head"><div><h2>Camera connections</h2><p>{connected} of {scope.length} simulated sources available</p></div><Link to="/control/cameras">Manage <ArrowRight size={15}/></Link></div>{scope.length?scope.map(c=><div key={c.id} className="ux-camera-row"><span className="ux-metric-icon"><Camera size={18}/></span><div><strong>{c.name}</strong><small>{c.location}</small></div><span className={'ux-health '+(c.enabled&&c.isConnected?'good':'')}>{c.enabled&&c.isConnected?<Wifi size={14}/>:<WifiOff size={14}/>} {c.enabled?c.status:'Disabled'}</span></div>):<p className="ux-small">No configured cameras.</p>}</section>
   <section className="ux-panel"><div className="ux-panel-head"><div><h2>System services</h2><p>Current service checks</p></div><Link to="/control/settings">Settings <ArrowRight size={15}/></Link></div>{[{name:'Spring Boot API',value:api},{name:'MySQL connectivity',value:api==='Available'?'Available':api},{name:'YOLOX inference',value:vision},{name:'Institutional RTSP',value:'Not configured'}].map(x=><div className="ux-service-row" key={x.name}><span>{x.name}</span><span className={'ux-health '+(['Available','Ready for tests'].includes(x.value)?'good':'')}><i/>{x.value}</span></div>)}<p className="ux-small">Threshold persistence: {settings.alertPersistenceSeconds} seconds. Inference readiness is not a live camera connection.</p></section>
  </div>
 </div>;
};
