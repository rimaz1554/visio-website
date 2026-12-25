export const API_CONFIG = {
  baseUrl: '/api',
  wsUrl: '',
  useMockData: false,
};
export interface ApiResponse<T> { data:T; simulated:boolean; timestamp:string; }
export class ApiError extends Error {
  constructor(public status:number,message:string){super(message);}
}
export async function apiRequest<T>(endpoint:string,options?:RequestInit):Promise<T>{
 const res=await fetch(API_CONFIG.baseUrl+endpoint,{...options,credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json',...(options?.headers||{})}});
 if(!res.ok){
  const message=res.status===401?'Invalid credentials or session expired.':res.status===409?'The requested action conflicts with an existing record.':res.status===429?'Too many requests. Please try again later.':res.status===400?'Please check the supplied information.':res.status===403?'This action is not permitted.':'The VISIO server is temporarily unavailable.';
  throw new ApiError(res.status,message);
 }
 return await res.json() as T;
}
