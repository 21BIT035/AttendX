import {api} from './apiConfig';
export const sessionStatus=s=>s.status==='active'&&Date.now()>=s.endsAt?'expired':s.status;
export const createSession=form=>api('/qr/sessions',{method:'POST',body:form});
export const sessionCommand=(id,action)=>api(`/qr/sessions/${encodeURIComponent(id)}/${action}`,{method:'POST'});
export const closeSession=id=>sessionCommand(id,'stop');
