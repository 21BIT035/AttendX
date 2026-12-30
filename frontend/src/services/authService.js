import {api} from './apiConfig';
export const authenticate=(email,password,remember)=>api('/auth/login',{method:'POST',body:{email:email.trim().toLowerCase(),password,remember}});
export const getSession=()=>api('/auth/me');
export const signOut=()=>api('/auth/logout',{method:'POST'});
export const saveProfile=(_user,values)=>api('/auth/profile',{method:'PATCH',body:values});
export const changePassword=(_user,old,next)=>api('/auth/password',{method:'POST',body:{old,next}});
