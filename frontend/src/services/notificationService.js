export const visibleNotifications=(db,user)=>!user?[]:db.notifications.filter(n=>n.recipientId===user.id);
export const markRead=(db,user,ids)=>db.notifications.forEach(n=>{if(n.recipientId===user.id&&ids.includes(n.id))n.readBy=[...new Set([...(n.readBy||[]),user.id])]});
