import {createContext,useContext,useState,useCallback,useEffect} from 'react';
import {authenticate,getSession,signOut,saveProfile} from '../services/authService';
import {message} from 'antd';
const AuthContext=createContext(null);
export function AuthProvider({children}){const [user,setUser]=useState(null),[loading,setLoading]=useState(true),[error,setError]=useState('');
useEffect(()=>{let alive=true;const expired=()=>setUser(null);window.addEventListener('attendx:unauthorized',expired); // Remove legacy plaintext mock credentials and data.
for(const storage of [localStorage,sessionStorage]){storage.removeItem('attendx_auth');storage.removeItem('attendx_db');}
getSession().then(u=>{if(alive)setUser(u)}).catch(e=>{if(alive&&e.status!==401)setError(e.message)}).finally(()=>{if(alive)setLoading(false)});return()=>{alive=false;window.removeEventListener('attendx:unauthorized',expired)}},[]);
const login=useCallback(async(email,password,remember)=>{const u=await authenticate(email,password,remember);setUser(u);return u},[]);
const logout=useCallback(async()=>{try{await signOut();setUser(null)}catch(e){if(e.status===401)setUser(null);else message.error(e.message)}},[]);
const updateProfile=async values=>{const u=await saveProfile(user,values);setUser(u);return u};
if(loading)return <div className="min-h-screen grid place-items-center text-ink-500">Connecting to AttendX…</div>;
if(error&&!user)return <div className="min-h-screen grid place-items-center"><div className="card p-6 space-y-4"><p>{error}</p><button className="btn-primary" onClick={()=>window.location.reload()}>Retry connection</button></div></div>;
return <AuthContext.Provider value={{user,login,logout,updateProfile,role:user?.role,isAuthenticated:!!user}}>{children}</AuthContext.Provider>}
export function useAuth(){const ctx=useContext(AuthContext);if(!ctx)throw Error('AuthProvider missing');return ctx}
export function usePageTitle(title){useEffect(()=>{document.title=title?`${title} · AttendX`:'AttendX'},[title])}
export const ROLE_HOME={admin:'/admin',faculty:'/faculty',student:'/student',parent:'/parent'};
