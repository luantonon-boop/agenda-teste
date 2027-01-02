const $ = id => document.getElementById(id);
function authMessage(error){return ({'auth/invalid-credential':'E-mail ou senha incorretos.','auth/email-already-in-use':'E-mail já cadastrado.','auth/weak-password':'Use pelo menos seis caracteres.','auth/network-request-failed':'Falha de comunicação com o Firebase.'})[error.code] || `${error.code || 'Erro'}: ${error.message}`;}
function authForm(id,fn){$(id).addEventListener('submit',async e=>{e.preventDefault();const b=e.target.querySelector('button');b.disabled=true;$('message').textContent='';try{await fn();}catch(err){$('message').textContent=authMessage(err);$('status').textContent=authMessage(err);}finally{b.disabled=false;}});}
$('showRegister').onclick=()=>{$('loginForm').hidden=true;$('registerForm').hidden=false;};$('showLogin').onclick=()=>{$('loginForm').hidden=false;$('registerForm').hidden=true;};
authForm('loginForm',()=>auth.signInWithEmailAndPassword($('loginEmail').value.trim(),$('loginPassword').value));
authForm('registerForm',async()=>{const name=$('registerName').value.trim();const result=await auth.createUserWithEmailAndPassword($('registerEmail').value.trim(),$('registerPassword').value);await result.user.updateProfile({displayName:name});await db.collection('users').doc(result.user.uid).set({name,email:result.user.email,createdAt:firebase.firestore.FieldValue.serverTimestamp()},{merge:true});$('userName').textContent=name;});
$('forgotPassword').onclick=async()=>{try{await auth.sendPasswordResetEmail($('loginEmail').value.trim());$('message').textContent='Se a conta existir, confira seu e-mail.';}catch(e){$('message').textContent=authMessage(e);}};
$('logoutBtn').onclick=async()=>{try{if(!navigator.onLine){alert('Conecte-se à internet antes de sair, para sincronizar e limpar os dados locais.');return;}await NexusAgenda.saveNotes();await db.waitForPendingWrites();await auth.signOut();await db.terminate();try{await db.clearPersistence();}catch(e){alert('Não foi possível limpar o cache local. Feche outras abas do Nexus e limpe os dados do site se este dispositivo for compartilhado.');}location.reload();}catch(e){$('status').textContent=authMessage(e);}};
function theme(t){document.documentElement.dataset.theme=t;try{localStorage.setItem('nexus-theme',t);}catch(e){}}theme(localStorage.getItem('nexus-theme')||'light');$('themeBtn').onclick=()=>theme(document.documentElement.dataset.theme==='dark'?'light':'dark');
function selectPage(page,animate=true){const panel=$(page+'Panel');for(const name of ['agenda','finance','reading']){const active=name===page;$(name+'Panel').hidden=!active;const btn=$(name+'Tab');btn.classList.toggle('secondary',!active);if(active)btn.setAttribute('aria-current','page');else btn.removeAttribute('aria-current');}if(animate){panel.classList.remove('page-enter');void panel.offsetWidth;panel.classList.add('page-enter');}if(page==='agenda')NexusAgenda.resize();else if(page==='finance')NexusFinance.render();else if(auth.currentUser&&!$('readingFrame').hasAttribute('src'))$('readingFrame').src='reading.html?v=412r19#'+encodeURIComponent(auth.currentUser.uid);}
const mobileNav=matchMedia('(max-width:700px)'),agendaMenu=$('agendaMenu');
function closeAgendaMenu(){agendaMenu.hidden=true;$('agendaTab').setAttribute('aria-expanded','false');}
$('agendaTab').setAttribute('aria-expanded','false');$('agendaTab').setAttribute('aria-controls','agendaMenu');
$('agendaTab').onclick=()=>{selectPage('agenda');if(mobileNav.matches){agendaMenu.hidden=!agendaMenu.hidden;$('agendaTab').setAttribute('aria-expanded',String(!agendaMenu.hidden));}else closeAgendaMenu();};
$('readingTab').onclick=()=>{closeAgendaMenu();selectPage('reading');};
$('financeTab').onclick=()=>{closeAgendaMenu();selectPage('finance');};
agendaMenu.querySelectorAll('button').forEach(b=>b.onclick=()=>{selectPage('agenda');NexusAgenda.switchView(b.dataset.agendaView);closeAgendaMenu();});
document.addEventListener('click',e=>{if(!e.target.closest('#mainNav'))closeAgendaMenu();});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeAgendaMenu();});mobileNav.addEventListener('change',closeAgendaMenu);

NexusOffline.ready.then(()=>auth.onAuthStateChanged(user=>{closeAgendaMenu();$('readingFrame').removeAttribute('src');$('readingPanel').hidden=true;NexusAgenda.stop();NexusFinance.stop();NexusOffline.reset(!!user);$('status').textContent='';$('authScreen').hidden=!!user;$('dashboardScreen').hidden=!user;if(user){$('userName').textContent=user.displayName||user.email;selectPage('agenda',false);NexusAgenda.start(user.uid);NexusFinance.start(user.uid);}else{$('loginForm').reset();$('registerForm').reset();$('loginForm').hidden=false;$('registerForm').hidden=true;}}));

window.NexusReading={
 collection(uid){if(!auth.currentUser||auth.currentUser.uid!==uid)throw Error('Sem sessão');return db.collection('users').doc(auth.currentUser.uid).collection('reading');},
 batch(){return db.batch();},
};
