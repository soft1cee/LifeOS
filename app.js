const $=s=>document.querySelector(s);
const menus=[['Dashboard','◫'],['To-do List','☑'],['Calendar','▦'],['Expenses','◈'],['Habits','◎'],['Notes','▤'],['Reminders','◷'],['Statistics','▥']];
const keys={'To-do List':'tasks',Calendar:'events',Expenses:'expenses',Habits:'habits',Notes:'notes',Reminders:'reminders'};
const today=()=>{let d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
let data;try{data=JSON.parse(localStorage.getItem('lifeos-v1'))}catch{}
data=Object.assign({tasks:[],events:[],expenses:[],habits:[],notes:[],reminders:[]},data||{});
const save=()=>localStorage.setItem('lifeos-v1',JSON.stringify(data));
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>new Intl.NumberFormat('th-TH',{style:'currency',currency:'THB',maximumFractionDigits:2}).format(n);
const sum=(arr,t)=>arr.filter(x=>x.type===t).reduce((a,x)=>a+Number(x.amount),0);
let active='Dashboard', selected=today(), month=today().slice(0,7), editing=null;
const names={tasks:'Task',events:'Appointment',expenses:'Transaction',habits:'Habit',notes:'Note',reminders:'Reminder'};
const fields={tasks:[['title','Task','text'],['date','Due date','date']],events:[['title','Appointment','text'],['date','Date','date'],['time','Time','time']],expenses:[['title','Description','text'],['type','Type',['Expense','Income']],['amount','Amount (THB)','number'],['date','Date','date']],habits:[['title','Habit','text']],notes:[['title','Title','text'],['body','Note','textarea']],reminders:[['title','Reminder','text'],['date','Date','date'],['time','Time','time']]};
function card(html,cls=''){return '<article class="card enter '+cls+'">'+html+'</article>'}
function heading(title,sub){return '<div class="intro"><div class="eyebrow">PERSONAL WORKSPACE</div><h1>'+title+'</h1><p>'+sub+'</p></div>'}
function btn(k,id=''){return '<button class="primary" data-edit="'+k+'" data-id="'+id+'">'+(id?'Edit':'＋ Add')+'</button>'}
function head(t,k){return '<div class="sectionhead"><h2>'+t+'</h2>'+(k?btn(k):'')+'</div>'}
function rows(k,items){return items.length?items.map(x=>{let done=k==='habits'?(x.days||[]).includes(today()):x.done;return '<div class="row '+(done?'done':'')+'">'+(['tasks','habits','reminders'].includes(k)?'<input class="check" type="checkbox" data-toggle="'+k+'" data-id="'+x.id+'" '+(done?'checked':'')+'>':'')+'<div class="text">'+esc(x.title)+'<small>'+esc([x.date,x.time,x.type,k==='expenses'?money(x.amount):'',k==='notes'?x.body:''].filter(Boolean).join(' · '))+'</small></div><button data-edit="'+k+'" data-id="'+x.id+'">Edit</button><button class="danger" aria-label="Delete" data-delete="'+k+'" data-id="'+x.id+'">×</button></div>'}).join(''):'<div class="empty">No entries yet.</div>'}
function stat(icon,label,val){return card('<span class="symbol">'+icon+'</span><div class="number">'+val+'</div><div class="muted">'+label+'</div>','stat')}
function render(){
$('#current').textContent=active;
$('#nav').innerHTML=menus.map(([m,i])=>'<button class="'+(m===active?'active':'')+'" data-menu="'+m+'" '+(m===active?'aria-current="page"':'')+'><span class="ico">'+i+'</span>'+m+'</button>').join('');
let d=today(), tasks=data.tasks.filter(x=>x.date===d), habits=data.habits.filter(x=>(x.days||[]).includes(d)), expenses=data.expenses.filter(x=>x.date===d), events=data.events.filter(x=>x.date===d).sort((a,b)=>a.time.localeCompare(b.time));
let html='';
if(active==='Dashboard'){
html=heading('Dashboard','ภาพรวมชีวิตประจำวันของคุณ')+'<div class="grid">'+card('<div class="orb"></div><div class="eyebrow">TODAY · '+esc(d)+'</div><h2 style="margin-top:12px;font-size:25px">Your day at a glance</h2><p>จัดการงาน เวลา และเป้าหมายในพื้นที่เดียว</p>','hero')+
stat('☑','Tasks completed',tasks.filter(x=>x.done).length+'/'+tasks.length)+stat('▦','Appointments',events.length)+stat('◎','Habits today',habits.length+'/'+data.habits.length)+stat('◈','Spent today',money(sum(expenses,'Expense')))+
card(head('Today’s tasks','tasks')+rows('tasks',tasks),'wide')+card(head('Schedule','events')+rows('events',events),'wide')+
card(head('Habit check-in','habits')+rows('habits',data.habits),'wide')+card(head('Reminders','reminders')+rows('reminders',data.reminders.filter(x=>!x.done).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).slice(0,5)),'wide')+'</div>';
}else if(active==='Calendar'){
let first=new Date(month+'-01T12:00:00'), count=new Date(first.getFullYear(),first.getMonth()+1,0).getDate();
html=heading('Calendar','ตารางนัดหมายของคุณ')+'<div class="pagegrid">'+card('<div class="sectionhead"><button data-month="-1">‹</button><h2>'+first.toLocaleDateString('en-US',{month:'long',year:'numeric'})+'</h2><button data-month="1">›</button></div><div class="calendar">'+['Su','Mo','Tu','We','Th','Fr','Sa'].map(s=>'<small style="text-align:center">'+s+'</small>').join('')+'<span></span>'.repeat(first.getDay())+Array.from({length:count},(_,i)=>{let date=month+'-'+String(i+1).padStart(2,'0');return '<button class="day '+(date===selected?'selected ':'')+(data.events.some(x=>x.date===date)?'marked':'')+'" data-day="'+date+'">'+(i+1)+'</button>'}).join('')+'</div>')+card(head(selected,'events')+rows('events',data.events.filter(x=>x.date===selected).sort((a,b)=>a.time.localeCompare(b.time))))+'</div>';
}else if(active==='Statistics'){
let daily=data.expenses.filter(x=>x.date===d), monthly=data.expenses.filter(x=>x.date.startsWith(d.slice(0,7)));
html=heading('Statistics','สรุปสถิติรายวันและรายเดือน')+'<div class="grid">'+[ ['Today',daily],['This month',monthly] ].map(([label,arr])=>card(head(label)+'<p>Income</p><div class="number">'+money(sum(arr,'Income'))+'</div><p>Expenses</p><div class="number">'+money(sum(arr,'Expense'))+'</div><p>Balance · '+money(sum(arr,'Income')-sum(arr,'Expense'))+'</p>','wide')).join('')+card(head('Habit completion today')+'<div class="number">'+habits.length+'/'+data.habits.length+'</div><div class="bartrack"><div class="bar" style="width:'+(data.habits.length?habits.length/data.habits.length*100:0)+'%"></div></div>','full')+'</div>';
}else{
let k=keys[active];html=heading(active,({tasks:'จัดการสิ่งที่ต้องทำ',expenses:'บันทึกรายรับรายจ่าย',habits:'ติดตามนิสัยประจำวัน',notes:'พื้นที่จดบันทึก',reminders:'ติดตามสิ่งสำคัญ'})[k])+'<div class="grid">'+card(head(active,k)+rows(k,data[k]),'full')+'</div>';
if(k==='expenses')html+='<div class="grid" style="margin-top:15px">'+stat('◈','Income',money(sum(data.expenses,'Income')))+stat('◈','Expenses',money(sum(data.expenses,'Expense')))+'</div>';
}
$('#page').innerHTML=html;
document.querySelectorAll('#page .enter').forEach((el,i)=>el.style.setProperty('--delay',Math.min(i*65,450)+'ms'));
}
function openEditor(k,id){let x=data[k].find(x=>x.id===id)||{};editing={k,id};$('#editTitle').textContent=(id?'Edit ':'Add ')+names[k];$('#fields').innerHTML=fields[k].map(([key,label,type])=>{let v=x[key]??(key==='date'?(active==='Calendar'?selected:today()):key==='time'?'09:00':'');let input=Array.isArray(type)?'<select name="'+key+'">'+type.map(t=>'<option '+(v===t?'selected':'')+'>'+t+'</option>').join('')+'</select>':type==='textarea'?'<textarea name="'+key+'">'+esc(v)+'</textarea>':'<input name="'+key+'" type="'+type+'" value="'+esc(v)+'" '+(type==='number'?'min="0" step="0.01" ':'')+'required>';return '<label>'+label+input+'</label>'}).join('');$('#editor').showModal()}
$('#editForm').onsubmit=e=>{e.preventDefault();let {k,id}=editing, obj=Object.fromEntries(new FormData(e.target));if(k==='expenses')obj.amount=Number(obj.amount);if(id)Object.assign(data[k].find(x=>x.id===id),obj);else data[k].push({...obj,id:crypto.randomUUID()});save();$('#editor').close();render();toast('Saved')};
$('#cancel').onclick=()=>$('#editor').close();
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;let a=b.dataset;if(a.menu){active=a.menu;render()}if(a.edit)openEditor(a.edit,a.id);if(a.delete&&confirm('Delete this entry?')){data[a.delete]=data[a.delete].filter(x=>x.id!==a.id);save();render()}if(a.day){selected=a.day;render()}if(a.month){let dt=new Date(month+'-01T12:00:00');dt.setMonth(dt.getMonth()+Number(a.month));month=dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0');selected=month+'-01';render()}});
document.addEventListener('change',e=>{let a=e.target.dataset;if(!a.toggle)return;let x=data[a.toggle].find(x=>x.id===a.id);if(a.toggle==='habits'){x.days=x.days||[];x.days=e.target.checked?[...new Set([...x.days,today()])]:x.days.filter(d=>d!==today())}else x.done=e.target.checked;save();render()});
function toast(s){$('#toast').textContent=s;$('#toast').style.display='block';clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').style.display='none',2200)}
function tick(){ $('#clock').textContent=new Date().toLocaleString('en-GB',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});let now=Date.now();data.reminders.filter(x=>!x.done&&!x.notified&&new Date(x.date+'T'+x.time).getTime()<=now).forEach(x=>{x.notified=true;save();toast('Reminder: '+x.title)})}
tick();setInterval(tick,15000);render();
