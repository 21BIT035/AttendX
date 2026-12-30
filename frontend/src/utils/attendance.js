export const today=()=>{return new Date(Date.now()+19800000).toISOString().slice(0,10)}
export const stats=rows=>{const present=rows.filter(r=>r.status==='present').length;return {total:rows.length,present,absent:rows.length-present,pct:rows.length?Math.round(present/rows.length*1000)/10:0}}
export const nameOf=(db,key,id)=>db[key].find(x=>x.id===id)?.name||'—'
export const facultyClasses=(db,id)=>db.classes.filter(c=>c.classTeacherId===id||db.faculty.find(f=>f.id===id)?.classIds?.includes(c.id)||db.subjects.some(s=>s.facultyId===id&&s.classIds?.includes(c.id)))
export const facultyRecords=(db,id)=>db.attendance.filter(r=>r.facultyId===id)
export const childrenOf=(db,id)=>db.students.filter(s=>s.parentId===id)
export const distance=(a,b,c,d)=>{const rad=x=>x*Math.PI/180;const h=Math.sin(rad(c-a)/2)**2+Math.cos(rad(a))*Math.cos(rad(c))*Math.sin(rad(d-b)/2)**2;return 6371000*2*Math.asin(Math.min(1,Math.sqrt(h)))}
export const trend=rows=>[...new Set(rows.map(r=>r.date))].sort().slice(-14).map(date=>({name:date.slice(5),Attendance:stats(rows.filter(r=>r.date===date)).pct}))
