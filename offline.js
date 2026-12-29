// Initialize before any Firestore listeners. Persistent cache is for personal devices.
const NexusOffline = (()=>{
 let enabled=false, active=false;
 const states=new Map(), expected=9;
 function render(){const el=document.getElementById('syncIndicator');if(!el)return;el.hidden=!active;if(!active)return;const values=[...states.values()], pending=values.some(v=>v.hasPendingWrites), complete=values.length===expected&&!values.some(v=>v.error), server=complete&&values.every(v=>!v.fromCache);let state, message;if(pending){state='pending';message='Alterações aguardando sincronização';}else if(!navigator.onLine){state='offline';message=complete?'Offline · nenhuma alteração pendente detectada':'Offline · verificando dados locais';}else if(server){state='synced';message='Dados sincronizados';}else{state='checking';message=values.some(v=>v.error)?'Não foi possível confirmar a sincronização':'Verificando sincronização…';}if(!enabled)message+=' · cache persistente indisponível';el.dataset.state=state;el.textContent=message;}
 function reset(on){states.clear();active=on;render();}
 function observe(name,metadata){if(active){states.set(name,metadata);render();}}
 window.addEventListener('online',render);window.addEventListener('offline',render);
 const ready=db.enablePersistence({synchronizeTabs:true}).then(()=>{enabled=true;}).catch(e=>{console.warn('Cache persistente indisponível:',e);});
 return {ready,reset,observe,get enabled(){return enabled;}};
})();
