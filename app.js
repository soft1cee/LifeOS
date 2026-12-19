const menus=[['Dashboard','◫'],['To-do List','☑'],['Calendar','▦'],['Expenses','◈'],['Habits','◎'],['Notes','▤'],['Reminders','◷'],['Statistics','▥']];
const keys={'To-do List':'tasks',Calendar:'events',Expenses:'expenses',Habits:'habits',Notes:'notes',Reminders:'reminders'};
const today=()=>bangkokDate(new Date());
let lang=localStorage.getItem('lifeos-lang')||'th';

const normalize=o=>Object.assign({tasks:[],events:[],expenses:[],habits:[],notes:[],reminders:[],goals:[],classes:[]},o||{});
let data=normalize(),syncQueue=Promise.resolve();
let pendingWrites=0,syncFailed=false,syncConflict=false;
function syncStatus(){
 const el=$('#syncStatus');el.hidden=!pendingWrites&&!syncFailed;
 el.querySelector('span').textContent=t(syncConflict?'Workspace changed on another device':syncFailed?(!session?'Session expired. Please sign in again.':'Sync failed. Retry'):'Saving…');
 $('#retrySync').textContent=t(!session?'Sign in':'Retry');$('#retrySync').hidden=!syncFailed||syncConflict;
 $('#exportLocal').hidden=!syncConflict;$('#reloadCloud').hidden=!syncConflict;
 $('#exportLocal').textContent=t('Export');$('#reloadCloud').textContent=t('Reload cloud');
}
function save(){
 if(!session){syncFailed=true;syncStatus();return Promise.resolve(false)}
 const uid=session.user.id,snapshot=JSON.parse(JSON.stringify(data));pendingWrites++;syncStatus();
 const job=syncQueue.then(async()=>{if(session?.user.id!==uid)return false;await dbRequest('POST',{user_id:uid,content:snapshot,updated_at:new Date().toISOString()});return true});
 syncQueue=job.then(ok=>{syncFailed=!ok;syncConflict=false;return ok},err=>{syncFailed=true;syncConflict=err.message==='Workspace changed on another device';return false}).finally(()=>{pendingWrites--;syncStatus()});
 return syncQueue;
}
$('#retrySync').onclick=async()=>{if(!await refreshSession()){syncStatus();openReauth();return}save()};
$('#exportLocal').onclick=()=>{
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='lifeos-unsynced.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
$('#reloadCloud').onclick=async()=>{
 if(!confirm(t('Discard unsynced local changes and reload cloud data?')))return;
 try{
  const result=await dbRequest('GET');workspaceVersion=result[0]?.updated_at||null;data=normalize(result[0]?.content);
  syncFailed=false;syncConflict=false;applyPreferences();syncStatus();render();
 }catch(e){toast(e.message)}
};
window.addEventListener('beforeunload',e=>{if(pendingWrites||syncFailed){e.preventDefault();e.returnValue=''}});
function switchLanguage(){
 const next=lang==='th'?'en':'th';
 if(session){updatePreferences({language:next});return}
 lang=next;localStorage.setItem('lifeos-lang',lang);document.documentElement.lang=lang;authLabels();render();
}
$('#language').onclick=switchLanguage;$('#authLang').onclick=switchLanguage;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>new Intl.NumberFormat('th-TH',{style:'currency',currency:'THB',maximumFractionDigits:2}).format(n);
const sum=(arr,t)=>arr.filter(x=>x.type===t).reduce((a,x)=>a+Number(x.amount),0);
let active='Dashboard', selected=today(), month=today().slice(0,7), editing=null;
const names={tasks:'Task',events:'Appointment',expenses:'Transaction',habits:'Habit',notes:'Note',reminders:'Reminder'};
const fields={tasks:[['title','Task','text'],['date','Due date','date']],events:[['title','Appointment','text'],['date','Date','date'],['time','Time','time']],expenses:[['title','Description','text'],['type','Type',['Expense','Income']],['amount','Amount (THB)','number'],['date','Date','date']],habits:[['title','Habit','text']],notes:[['title','Title','text'],['body','Note','textarea']],reminders:[['title','Reminder','text'],['date','Date','date'],['time','Time','time']]};
function card(html,cls=''){return '<article class="card enter '+cls+'">'+html+'</article>'}
function heading(title,sub){return '<div class="intro"><div class="eyebrow">'+t('PERSONAL WORKSPACE')+'</div><h1>'+t(title)+'</h1><p>'+sub+'</p></div>'}
function btn(k,id=''){return '<button class="primary" data-edit="'+k+'" data-id="'+id+'">'+(id?t('Edit'):t('＋ Add'))+'</button>'}
function head(label,k){return '<div class="sectionhead"><h2>'+t(label)+'</h2>'+(k?btn(k):'')+'</div>'}
function rows(k,items){return items.length?items.map(x=>{let done=k==='habits'?(x.days||[]).includes(today()):x.done;return '<div class="row '+(done?'done':'')+'">'+(['tasks','habits','reminders'].includes(k)?'<input class="check" type="checkbox" data-toggle="'+k+'" data-id="'+x.id+'" '+(done?'checked':'')+'>':'')+'<div class="text">'+esc(x.title)+'<small>'+esc([x.date,x.time,x.type?t(x.type):'',k==='expenses'?money(x.amount):'',k==='notes'?x.body:''].filter(Boolean).join(' · '))+'</small></div><button data-edit="'+k+'" data-id="'+x.id+'">'+t('Edit')+'</button><button class="danger" aria-label="'+t('Delete')+'" data-delete="'+k+'" data-id="'+x.id+'">×</button></div>'}).join(''):'<div class="empty">'+t('No entries yet.')+'</div>'}
function stat(icon,label,val){return card('<span class="symbol">'+icon+'</span><div class="number">'+val+'</div><div class="muted">'+label+'</div>','stat')}
function render(){renderV2()}
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;let a=b.dataset;if(a.menu){active=a.menu;render()}if(a.openDay){selected=a.openDay;month=selected.slice(0,7);active='Calendar';render()}if(a.edit)openEditor(a.edit,a.id);if(a.delete&&confirm(lang==='th'?'ลบรายการนี้?':'Delete this entry?')){data[a.delete]=data[a.delete].filter(x=>x.id!==a.id);save();render()}if(a.day){selected=a.day;month=selected.slice(0,7);render()}if(a.month){let dt=new Date(month+'-01T12:00:00');dt.setMonth(dt.getMonth()+Number(a.month));month=dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0');selected=month+'-01';render()}});
document.addEventListener('change',e=>{let a=e.target.dataset;if(!a.toggle)return;let x=data[a.toggle].find(x=>x.id===a.id);if(a.toggle==='habits'){x.days=x.days||[];x.days=e.target.checked?[...new Set([...x.days,today()])]:x.days.filter(d=>d!==today())}else x.done=e.target.checked;save();render()});
function toast(s){$('#toast').textContent=s;$('#toast').style.display='block';clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').style.display='none',2200)}
function tick(){ $('#clock').textContent=new Date().toLocaleString(lang==='th'?'th-TH':'en-GB',{timeZone:ZONE,weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});let now=Date.now();data.reminders.filter(x=>!x.done&&!x.notified&&new Date(x.date+'T'+x.time+'+07:00').getTime()<=now).forEach(x=>{x.notified=true;save();toast(t('Reminder')+': '+x.title)})}
applyTheme(localStorage.getItem('lifeos-theme')||'dark');document.documentElement.lang=lang;$('#cancel').textContent=t('Cancel');$('.actions .primary').textContent=t('Save');render();startAuth();setInterval(tick,15000);
