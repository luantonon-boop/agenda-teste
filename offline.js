// Initialize before any Firestore listeners. Persistent cache is for personal devices.
const NexusOffline = (()=>{
 let enabled=false;
 const ready=db.enablePersistence({synchronizeTabs:true}).then(()=>{enabled=true;}).catch(e=>{console.warn('Cache persistente indisponível:',e);});
 return {ready,get enabled(){return enabled;}};
})();
