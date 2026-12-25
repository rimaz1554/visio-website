import { lazy, Suspense, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { Activity, ArrowRight, ArrowUpRight, Building2, CalendarDays, Camera, ChartNoAxesCombined, Clock, EyeOff, Hospital, Landmark, MapPin, ScanLine, ShieldCheck, Users, Workflow, Search, ChevronRight, ArrowDown, Sparkles, CircleCheck, Radio } from 'lucide-react';
import { useVisio } from '../../context/VisioContext';
import { calculateOccupancyPercentage, derivePublicCrowdStatus, formatRelativeTimestamp } from '../../utils/occupancy';
import { StatusBadge } from '../../components/common/StatusBadge';

const CrowdScene=lazy(()=>import("../../components/public/CrowdScene"));

const steps = [
 { icon: Camera, title:'Connect an authorised source', description:'The proposed system reuses compatible CCTV or a controlled webcam source.' },
 { icon: ScanLine, title:'Measure the monitored zone', description:'Person detection, polygon filtering and stabilised counts produce an occupancy estimate.' },
 { icon: Activity, title:'Recognise crowd risk', description:'Capacity, sustained thresholds and recent valid samples inform explainable alerts.' },
 { icon: Workflow, title:'Turn insight into action', description:'Staff manage incidents; visitors see aggregate status and historical visit patterns.' },
];

export const HomePage = () => {
 const { publicBranches, staffUser } = useVisio();
 const [selected,setSelected] = useState('');
 const [query,setQuery]=useState('');
 const navigate=useNavigate();
 const heroRef=useRef<HTMLElement>(null);
 const reduced=useReducedMotion();
 const {scrollYProgress: pageProgress}=useScroll();
 const {scrollYProgress: heroProgress}=useScroll({target:heroRef,offset:['start start','end start']});
 const backdropY=useTransform(heroProgress,[0,1],[0,100]);
 const previewY=useTransform(heroProgress,[0,1],[0,-22]);
 const reveal={initial:reduced?false:{opacity:0,y:24},whileInView:{opacity:1,y:0},viewport:{once:true,amount:0.12},transition:{duration:reduced?0:0.65,ease:[0.22,1,0.36,1] as const}};

 const available=publicBranches.filter(b=>b.isDataAvailable);
 const quieter=available.filter(b=>derivePublicCrowdStatus(calculateOccupancyPercentage(b.stabilisedPeopleCount,b.maxCapacity),true)==='Normal');
 const branch = publicBranches.find(b=>b.id===selected) || publicBranches[0];
 const occupancy = branch?.isDataAvailable ? calculateOccupancyPercentage(branch.stabilisedPeopleCount,branch.maxCapacity) : 0;
 const status = derivePublicCrowdStatus(occupancy,Boolean(branch?.isDataAvailable));
 const bars = branch?.hasSufficientHistory ? branch.hourlyPattern : [];
 const quietest=[...bars].sort((a,b)=>a.occupancy-b.occupancy)[0];
 const controlPath = staffUser ? '/control/overview' : '/control/login';
 return <div className="v2-home hero-edition hero-3d-edition">
  {!reduced&&<motion.div className="hero-scroll-progress" style={{scaleX:pageProgress}} aria-hidden="true"/>}
  <section className="hero-stage" ref={heroRef}>
   <motion.div className="hero-atmosphere" style={reduced?undefined:{y:backdropY}} aria-hidden="true"><div className="hero-grid"/><div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><div className="hero-orbit orbit-three"/><i className="hero-node node-one"/><i className="hero-node node-two"/><i className="hero-node node-three"/></motion.div>
   <div className="v2-hero v2-wrap">
   <motion.div className="v2-hero-copy" initial={reduced?false:{opacity:0,y:22}} animate={{opacity:1,y:0}} transition={{duration:reduced?0:0.7,ease:[0.22,1,0.36,1]}}>

    <div className="hero-kicker"><span><Radio size={15}/></span> INTELLIGENT CROWD MONITORING <small>DEMO</small></div>
    <h1>Know before<br/>you <em>go.</em></h1>
    <p>Less uncertainty. More time for what matters. Explore crowd patterns and discover quieter moments to visit public service institutions.</p>
    <form className="ux-hero-search" onSubmit={e=>{e.preventDefault();navigate('/branches'+(query.trim()?'?q='+encodeURIComponent(query.trim()):''));}}>
     <label htmlFor="hero-search">Where are you heading?</label>
     <div><Search size={20}/><input id="hero-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search a branch or city"/><button type="submit">Find branches <ArrowRight size={17}/></button></div>
    </form>
    <div className="ux-city-links"><span>Explore:</span>{['Colombo','Kandy','Galle','Matara'].map(city=><Link key={city} to={'/branches?q='+city}>{city}</Link>)}</div>
    <Link className="ux-secondary-link" to="/smart-visits"><CalendarDays size={17}/> Compare visiting times <ChevronRight size={16}/></Link>
    <div className="v2-trust"><span><ShieldCheck size={16}/> Privacy by design</span><span><Users size={16}/> No public sign-in required</span></div>
   </motion.div>
   <motion.div className="hero-visual" style={reduced?undefined:{y:previewY}} initial={reduced?false:{opacity:0}} animate={{opacity:1}} transition={{duration:reduced?0:0.8,delay:reduced?0:0.12,ease:[0.22,1,0.36,1]}}>
    <div className="hero-visual-heading"><span><span className="hero-window-dots"><i/><i/><i/></span> VISIO / VISITOR INTELLIGENCE</span><span><span className="hero-demo-dot"/> DEMO DATA</span></div>
   <div className="v2-preview">
    <Suspense fallback={<div className="crowd3d-loading">Loading 3D concept…</div>}><CrowdScene occupancy={occupancy} available={Boolean(branch?.isDataAvailable)}/></Suspense>
    {branch&&<div className="hero3d-data"><div><label htmlFor="home-branch">Explore a sample branch</label><select id="home-branch" value={branch.id} onChange={e=>setSelected(e.target.value)}>{publicBranches.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></div><div className="hero3d-reading"><span>Sample occupancy</span><strong>{branch.isDataAvailable?occupancy+"%":"—"}</strong><StatusBadge status={status}/></div></div>}
    {!branch&&<p className="v2-muted">Sample branch data unavailable.</p>}
    {branch&&<div className="hero3d-foot"><span>Illustrative data · Not live</span><Link to={'/branches/'+branch.id}>Branch details <ArrowUpRight size={15}/></Link></div>}
   </div>
   {quietest&&branch&&<Link className="hero-quiet-card" to={'/smart-visits?branch='+branch.id}><span className="hero-quiet-icon"><Sparkles size={20}/></span><span><small>LOWEST SAMPLE TIME</small><strong>{quietest.hour} <span>· {quietest.occupancy}% occupancy</span></strong></span><ArrowUpRight size={18}/></Link>}
   </motion.div>
   </div>
   <a className="hero-scroll-cue" href="#explore-visio"><span><ArrowDown size={16}/></span> Explore how it works</a>
  </section>
  <motion.section {...reveal} id="explore-visio" className="v2-wrap ux-snapshot" aria-label="Demonstration directory summary"><div><span>EXPLORE THE NETWORK</span><h2>One place to plan ahead.</h2><p>Sample branch information for demonstration only.</p></div><div><strong>{publicBranches.length}</strong><span>Sample branches</span></div><div><strong>{quieter.length}</strong><span>Normal crowd levels</span></div><div><strong>{new Set(publicBranches.map(b=>b.city)).size}</strong><span>Cities represented</span></div></motion.section>
  <motion.section {...reveal} className="v2-wrap v2-roles">
   <div className="v2-role"><div className="v2-role-icon"><MapPin size={26}/></div><div><span className="v2-kicker">01 / VISIO PUBLIC</span><h2>Visit with confidence.</h2><p>Search branches, compare crowd levels and see historical patterns. Only aggregate information is displayed.</p><Link to="/branches">Explore public portal <ArrowRight size={16}/></Link></div></div>
   <div className="v2-role v2-role-control"><div className="v2-role-icon"><Activity size={26}/></div><div><span className="v2-kicker">02 / VISIO CONTROL</span><h2>Manage crowd risk.</h2><p>Explore simulated camera health, zones, occupancy, threshold alerts, forecasting and incident response.</p><Link to={controlPath}>Open staff console <ArrowRight size={16}/></Link></div></div>
  </motion.section>
  <motion.section {...reveal} className="v2-pipeline"><div className="v2-wrap"><span className="v2-kicker">THE PROPOSED MONITORING PIPELINE</span><h2>From observation to informed action.</h2><p className="v2-section-sub">A transparent, camera-reuse approach that separates staff operations from public information.</p><div className="v2-step-grid">{steps.map((s,i)=><motion.article key={s.title} initial={reduced?false:{opacity:0,y:18}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:0.15}} transition={{duration:reduced?0:0.5,delay:reduced?0:i*0.1}}><div className="v2-step-top"><s.icon size={25}/><span>0{i+1}</span></div><h3>{s.title}</h3><p>{s.description}</p></motion.article>)}</div><Link className="v2-text-link" to="/about">Read about the architecture <ArrowRight size={16}/></Link></div></motion.section>
  <motion.section {...reveal} className="v2-wrap v2-institutions"><span className="v2-kicker">DESIGNED FOR PUBLIC SERVICE</span><h2>One approach. Different institutions.</h2><div className="v2-institution-grid">{[{Icon:Landmark,title:'Banks',desc:'Teller lobbies and service counters.'},{Icon:Hospital,title:'Hospitals',desc:'Waiting rooms and reception areas.'},{Icon:Building2,title:'Government offices',desc:'Registry desks and licensing facilities.'}].map(({Icon,title,desc})=><article key={title}><Icon size={26}/><h3>{title}</h3><p>{desc}</p></article>)}</div></motion.section>
  <motion.section {...reveal} className="v2-wrap v2-privacy"><div className="v2-privacy-inner"><div className="v2-role-icon"><EyeOff size={26}/></div><div><span className="v2-kicker">PRIVACY FIRST</span><h2>Crowd information, not identities.</h2><p>No institutional video is connected in this demonstration. The intended public interface receives aggregate crowd status and freshness, not private footage or staff incident records. Server-backed demonstration sessions and optional staff webcam frame tests are available. Authorised institutional camera integration remains pending.</p></div><Link className="v2-button v2-button-secondary" to="/about">Learn more <ArrowRight size={16}/></Link></div></motion.section>
 </div>;
};
