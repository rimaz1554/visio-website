import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_SYSTEM_SETTINGS,
  INITIAL_ALERTS,
  INITIAL_CAMERAS,
  INITIAL_INCIDENTS,
  INITIAL_PUBLIC_BRANCHES,
  INITIAL_TREND_SERIES,
  INITIAL_ZONES,
} from '../data/mockData';
import {
  AlertItem,
  Branch,
  Camera,
  CustomerAccount,
  Incident,
  MonitoringZone,
  OccupancyTrendPoint,
  StaffAccount,
  SystemSettings,
} from '../types';
import { apiRequest, ApiError } from '../services/api';
import type { computeSimulatedPredictions } from '../utils/occupancy';

interface AuditEntry { id:string; timestamp:string; actor:string; action:string; target:string; }
interface VisioContextValue {
  auditLog: AuditEntry[];
  connectionMode: "connecting"|"live"|"polling";
  lastSync: string;
  saving: boolean;
  setScenario: (id:string,count:number)=>Promise<boolean>;
  publicBranches: Branch[];
  cameras: Camera[];
  zones: MonitoringZone[];
  alerts: AlertItem[];
  incidents: Incident[];
  trendSeries: OccupancyTrendPoint[];
  historyByCamera: Record<string,OccupancyTrendPoint[]>;
  forecastByCamera: Record<string,ReturnType<typeof computeSimulatedPredictions>>;
  settings: SystemSettings;
  selectedBranchId: string;
  setSelectedBranchId: (id: string) => void;
  staffUser: StaffAccount | null;
  customerUser: CustomerAccount | null;

  // Interactive simulation & monitoring actions
  setCameraPeopleCount: (cameraId: string, nextRawCount: number) => Promise<boolean>;
  toggleCameraConnection: (cameraId: string) => Promise<boolean>;
  addCamera: (camera: Omit<Camera, 'id' | 'lastConnected' | 'lastValidDetection' | 'rawCount' | 'stabilisedCount'>) => Promise<boolean>;
  updateCamera: (camera: Camera) => Promise<boolean>;
  deleteCamera: (cameraId: string) => Promise<boolean>;
  toggleCameraEnabled: (cameraId: string) => Promise<boolean>;

  // Zone configuration actions
  saveZone: (zone: MonitoringZone) => Promise<boolean>;
  deleteZone: (zoneId: string) => Promise<boolean>;

  // Alert & Incident workflow actions
  acknowledgeAlert: (alertId: string) => Promise<boolean>;
  acknowledgeIncident: (incidentId: string) => Promise<boolean>;
  recordIncidentAction: (incidentId: string, note: string) => Promise<boolean>;
  resolveIncident: (incidentId: string, resolutionNotes: string) => Promise<boolean>;

  // Settings persistence (non-sensitive only)
  updateSettings: (partial: Partial<SystemSettings>) => Promise<boolean>;
  resetSettings: () => Promise<boolean>;

  // Auth demo actions
  setStaffSession: (user: StaffAccount | null, remember?: boolean) => void;
  setCustomerSession: (user: CustomerAccount | null, remember?: boolean) => void;
  logoutStaff: () => void;
  logoutCustomer: () => void;
}

const VisioContext = createContext<VisioContextValue | undefined>(undefined);

interface ServerState {
 revision:number; auditLog:AuditEntry[];
 cameras:Camera[]; zones:MonitoringZone[]; alerts:AlertItem[]; incidents:Incident[];
 trendSeries:OccupancyTrendPoint[]; historyByCamera:Record<string,OccupancyTrendPoint[]>; forecastByCamera:Record<string,ReturnType<typeof computeSimulatedPredictions>>; settings:SystemSettings; simulation:boolean;
}
const emptyState:ServerState={revision:0,auditLog:[],cameras:[],zones:[],alerts:[],incidents:[],trendSeries:[],historyByCamera:{},forecastByCamera:{},settings:DEFAULT_SYSTEM_SETTINGS,simulation:true};
export const VisioProvider:React.FC<{children:React.ReactNode}>=({children})=>{
 const [publicBranches,setPublicBranches]=useState<Branch[]>([]);
 const [server,setServer]=useState<ServerState>(emptyState);
 const [staffUser,setStaffUser]=useState<StaffAccount|null>(null);
 const [customerUser,setCustomerUser]=useState<CustomerAccount|null>(null);
 const [selectedBranchId,setSelectedBranchId]=useState(DEFAULT_SYSTEM_SETTINGS.branchId);
 const [initializing,setInitializing]=useState(true);
 const [staffReady,setStaffReady]=useState(false);
 const [error,setError]=useState('');
 const [connectionMode,setConnectionMode]=useState<"connecting"|"live"|"polling">("connecting");
 const [lastSync,setLastSync]=useState('');
 const [saving,setSaving]=useState(false);
 const revision=useRef(-1);
 const apply=useCallback((s:ServerState)=>{if(s.revision>=revision.current){revision.current=s.revision;setServer(s);setLastSync(new Date().toISOString());}},[]);
 const queue=useRef<Promise<void>>(Promise.resolve());
 const generation=useRef(0);
 const outstanding=useRef(0);
 const staffRef=useRef<StaffAccount|null>(null);
 const loadPublic=useCallback(async()=>{try{setPublicBranches(await apiRequest<Branch[]>('/public/branches'));}catch{setError('Public occupancy data is currently unavailable.');}},[]);
 const restore=useCallback(async()=>{
  const [staff,customer]=await Promise.all([apiRequest<StaffAccount>('/auth/staff/me').catch(()=>null),apiRequest<CustomerAccount>('/auth/customer/me').catch(()=>null)]);
  staffRef.current=staff;setStaffUser(staff);setCustomerUser(customer);
  if(staff){try{const s=await apiRequest<ServerState>('/staff/state');apply(s);setSelectedBranchId(s.settings.branchId);setStaffReady(true);}catch{staffRef.current=null;setStaffUser(null);}}
 },[apply]);
 useEffect(()=>{Promise.all([loadPublic(),restore()]).finally(()=>setInitializing(false));},[loadPublic,restore]);
 const setStaffSession=useCallback((user:StaffAccount|null,_remember=false)=>{
  generation.current++;revision.current=-1;setConnectionMode("connecting");staffRef.current=user;setStaffUser(user);setStaffReady(false);
  if(!user){setServer(emptyState);setLastSync("");return;}
  const g=generation.current;apiRequest<ServerState>('/staff/state').then(s=>{if(g===generation.current){apply(s);setSelectedBranchId(s.settings.branchId);setStaffReady(true);}}).catch(e=>{if(g===generation.current){setError(e.message);staffRef.current=null;setStaffUser(null);}});
 },[apply]);
 const setCustomerSession=useCallback((user:CustomerAccount|null,_remember=false)=>setCustomerUser(user),[]);
 const logoutStaff=useCallback(()=>{setStaffSession(null);void apiRequest('/auth/staff/logout',{method:'POST',body:'{}'}).catch(e=>setError(e.message));},[setStaffSession]);
 const logoutCustomer=useCallback(()=>{setCustomerUser(null);void apiRequest('/auth/customer/logout',{method:'POST',body:'{}'}).catch(e=>setError(e.message));},[]);
 const action=useCallback((type:string,args:Record<string,unknown>={}):Promise<boolean>=>{
  const g=generation.current;if(!staffRef.current)return Promise.resolve(false);outstanding.current++;setSaving(true);
  const result=queue.current.catch(()=>{}).then(async()=>{
   if(g!==generation.current)return false;
   try{const s=await apiRequest<ServerState>('/staff/action',{method:'POST',body:JSON.stringify({type,args})});if(g===generation.current){apply(s);setError('');return true;}}
   catch(e){if(g===generation.current){setError(e instanceof Error?e.message:'Unable to save changes.');if(e instanceof ApiError&&e.status===401)setStaffSession(null);}}
   return false;
  }).finally(()=>{outstanding.current--;if(outstanding.current===0)setSaving(false);});
  queue.current=result.then(()=>{});return result;
 },[setStaffSession,apply]);
 useEffect(()=>{
  if(!staffUser||!staffReady)return;
  let active=true,connected=false,refreshing=false;
  const tick=async()=>{if(outstanding.current||refreshing)return;refreshing=true;const g=generation.current;try{const s=await apiRequest<ServerState>('/staff/state');if(active&&g===generation.current)apply(s);}catch(e){if(active&&e instanceof ApiError&&e.status===401)setStaffSession(null);}finally{refreshing=false;}};
  const events=new EventSource('/api/staff/events');
  events.onopen=()=>{if(active){connected=true;setConnectionMode('live');void tick();}};
  events.addEventListener('revision',(event)=>{if(active&&Number((event as MessageEvent).data)>revision.current)void tick();});
  events.onerror=()=>{if(active){connected=false;setConnectionMode('polling');void tick();}};
  const interval=window.setInterval(()=>{if(!connected)void tick();},2500);
  const safety=window.setInterval(()=>void tick(),15000);
  return()=>{active=false;events.close();window.clearInterval(interval);window.clearInterval(safety);};
 },[staffUser,staffReady,setStaffSession,apply]);
 if(initializing||(staffUser&&!staffReady))return <div className="min-h-screen flex items-center justify-center text-[#14243B] bg-[#F4F8FC]">Connecting to VISIO...</div>;
 return <VisioContext.Provider value={{
  publicBranches,...server,connectionMode,lastSync,saving,setScenario:(id,count)=>action("scenario",{id,count}),selectedBranchId,setSelectedBranchId,staffUser,customerUser,
  setCameraPeopleCount:(id,count)=>action('count',{id,count}),
  toggleCameraConnection:id=>action('toggleConnection',{id}),
  addCamera:camera=>action('addCamera',{camera}),
  updateCamera:camera=>action('updateCamera',{camera}),
  deleteCamera:id=>action('deleteCamera',{id}),
  toggleCameraEnabled:id=>action('toggleEnabled',{id}),
  saveZone:zone=>action('saveZone',{zone}),
  deleteZone:id=>action('deleteZone',{id}),
  acknowledgeAlert:id=>action('ackAlert',{id}),
  acknowledgeIncident:id=>action('ackIncident',{id}),
  recordIncidentAction:(id,note)=>action('recordAction',{id,note}),
  resolveIncident:(id,note)=>action('resolveIncident',{id,note:note.trim()||'Crowd congestion cleared.'}),
  updateSettings:partial=>action('settings',{partial}),
  resetSettings:()=>action('resetSettings'),
  setStaffSession,setCustomerSession,logoutStaff,logoutCustomer
 }}>
 {error&&<div role="alert" className="fixed bottom-4 right-4 z-[100] max-w-sm rounded-lg bg-white border border-[#C43242] p-4 text-sm text-[#14243B] shadow-lg"><p>{error}</p><button onClick={()=>setError('')} className="mt-2 font-semibold text-[#087E77]">Dismiss</button></div>}
 {children}
 </VisioContext.Provider>;
};
export function useVisio(): VisioContextValue {
  const ctx = useContext(VisioContext);
  if (!ctx) {
    throw new Error('useVisio must be used within a VisioProvider');
  }
  return ctx;
}
