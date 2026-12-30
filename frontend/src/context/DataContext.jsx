import {createContext,useContext,useEffect,useRef,useState,useCallback} from 'react';
import {Modal,message} from 'antd';
import {useAuth} from './AuthContext';
import {api,getData} from '../services/apiConfig';
import {applyChange} from '../services/entityService';
const DataContext=createContext(null);
export function DataProvider({children}){const {user}=useAuth();return <ScopedData key={user?.id||'guest'} user={user}>{children}</ScopedData>}
function ScopedData({children,user}){const [db,setDB]=useState(null),[error,setError]=useState('');const ref=useRef(null),seq=useRef(0),alive=useRef(false),pending=useRef(false);const refresh=useCallback(async()=>{if(!user)return;const id=++seq.current;try{const next=await getData();if(alive.current&&id===seq.current){ref.current=next;setDB(next);setError('')}return next}catch(e){if(alive.current&&id===seq.current)setError(e.message);throw e}},[user?.id]);
useEffect(()=>{alive.current=true;if(user){refresh().catch(()=>{});const t=setInterval(()=>{if(!pending.current)refresh().catch(()=>{})},5000);return()=>{alive.current=false;clearInterval(t)}}return()=>{alive.current=false}},[refresh,user?.id]);
const run=async fn=>{if(pending.current)throw Error('Another change is being saved.');pending.current=true;try{const result=await fn();try{await refresh()}catch{message.warning('Saved, but refreshing failed. Retry connection.')}return result}catch(e){message.error(e.message);if(e.status===409)await refresh().catch(()=>{});throw e}finally{pending.current=false}};
const update=fn=>run(async()=>{const before=ref.current,after=structuredClone(before);fn(after);const result=await applyChange(before,after,user);if(result?.credentials?.length)Modal.info({title:'New account credentials — copy now',content:<div className="space-y-3">{result.credentials.map(x=><div key={x.email}><b>{x.email}</b><p className="font-mono select-all">{x.password}</p></div>)}<p>Share securely and ask the user to change their password.</p></div>});return result});
if(user&&!db)return <div className="min-h-screen grid place-items-center"><div className="card p-6 space-y-3"><p>{error||'Loading your attendance workspace…'}</p>{error&&<button className="btn-primary" onClick={()=>refresh().catch(()=>{})}>Retry</button>}</div></div>;
return <DataContext.Provider value={{db,update,refresh,run}}>{user&&error&&<div role="alert" className="bg-amber-100 text-amber-900 px-4 py-2 text-sm">Connection interrupted — showing last loaded data. <button className="underline" onClick={()=>refresh().catch(()=>{})}>Retry</button></div>}{children}</DataContext.Provider>}
export function useData(){const ctx=useContext(DataContext);if(!ctx)throw Error('DataProvider missing');return ctx}
export const DEMO_ACCOUNTS = [
  { role: 'admin', label: 'Administrator', email: 'admin@drngpasc.ac.in', name: 'Dr. K. Ramesh Chandra', desc: 'Full system control, analytics, geofencing' },
  { role: 'faculty', label: 'Faculty', email: 'faculty@drngpasc.ac.in', name: 'Prof. S. Vasanth Kumar', desc: 'QR sessions, classes, records, reports' },
  { role: 'student', label: 'Student', email: 'student@drngpasc.ac.in', name: 'Aarav Sharma', desc: 'View attendance, reports, calendar' },
  { role: 'parent', label: 'Parent', email: 'parent@drngpasc.ac.in', name: 'Mr. Rajesh Sharma', desc: 'Track linked child, alerts, reports' },
]
