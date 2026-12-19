const navigation = [
  ['Workspace',[['Dashboard','Overview','◫'],['To-do List','Tasks','☑'],['Calendar','Calendar','▦'],['Expenses','Finance','◈'],['Habits','Habits','◎'],['Notes','Notes','▤']]],
  ['Planning',[['Goals','Goals & Projects','◇'],['Reminders','Reminders','◷'],['Statistics','Analytics','▥']]],
  ['Account',[['Settings','Settings','⚙']]]
];
const navItems=()=>navigation.flatMap(g=>g[1]);
const navIcons={'Dashboard':'overview','To-do List':'tasks',Calendar:'calendar',Expenses:'finance',Habits:'habits',Notes:'notes',Goals:'goals',Reminders:'reminders',Statistics:'analytics',Settings:'settings'};
let collapsed=localStorage.getItem('lifeos-collapsed')==='1', moreOpen=false;
function renderNavigation(){
  const nav=$('#nav');
  nav.innerHTML=navigation.map(([group,items])=>'<div class="nav-group"><div class="nav-label">'+t(group)+'</div>'+items.map(([id,label])=>'<button class="nav-item '+(active===id?'active':'')+'" data-menu="'+id+'" title="'+t(label)+'" '+(active===id?'aria-current="page"':'')+'><span class="nav-icon">'+icon(navIcons[id])+'</span><span class="nav-text">'+t(label)+'</span></button>').join('')+'</div>').join('');
  $('.side-brand .logo').innerHTML=brandMark();
  $('.auth-box .logo').innerHTML=brandMark();
  $('.mobile-mark').innerHTML=brandMark();
  $('#searchTrigger').innerHTML=icon('search')+'<span>'+t('Search or type a command')+'</span><kbd>⌘ K</kbd>';
  $('#searchTrigger').setAttribute('aria-label',t('Search or type a command'));
  $('#notifications').innerHTML=icon('reminders')+(data.reminders.some(x=>!x.done)?'<i class="notification-dot"></i>':'');
  $('#notifications').title=t('Reminders');
  $('#sideLogout').innerHTML=icon('logout')+'<span>'+t('Sign out')+'</span>';
  $('#workspace').classList.toggle('collapsed',collapsed);
  $('#collapse').textContent=collapsed?'»':'«';
  $('#collapse').setAttribute('aria-label',t(collapsed?'Expand':'Collapse'));
  const primary=['Dashboard','To-do List','Calendar','Expenses'];
  $('#bottomNav').innerHTML=primary.map(id=>{const item=navItems().find(x=>x[0]===id);return '<button class="'+(active===id?'active':'')+'" data-menu="'+id+'"><span>'+icon(navIcons[id])+'</span><small>'+t(item[1])+'</small></button>'}).join('')+'<button data-action="more" class="'+(!primary.includes(active)?'active':'')+'"><span>•••</span><small>'+t('More')+'</small></button>';
  document.title='LifeOS · '+t(navItems().find(x=>x[0]===active)?.[1]||'Overview');
  $('#quickAdd').innerHTML=icon('plus')+'<span>'+t('Quick add')+'</span>';
  $('#quickAdd').setAttribute('aria-label',t('Quick add'));
  $('#account').textContent=data.profile?.avatar||'◈';
  $('#account').title=t('Settings');
}
function renderV2(){
  renderNavigation();
  let html;
  if(active==='Dashboard') html=renderOverview();
  else if(active==='Calendar') html=renderCalendar();
  else if(active==='Settings') html=renderSettings();
  else if(active==='Statistics') html=renderAnalytics();
  else {
    const k=active==='Goals'?'goals':keys[active];
    const label=navItems().find(x=>x[0]===active)?.[1]||active;
    const items=data[k]||[];
    const content=k==='goals'?items.map(x=>'<div class="goal-row"><div class="sectionhead"><b>'+esc(x.title)+'</b><span>'+Number(x.progress)+'%</span></div><div class="progress-track"><i style="width:'+Math.min(100,Math.max(0,Number(x.progress)))+'%"></i></div>'+rows(k,[x])+'</div>').join('')||emptyHint():rows(k,items);
    html=heading(label,t('Personal workspace'))+'<div class="grid">'+card(head(label,k)+content,'full')+'</div>';
  }
  $('#page').innerHTML=html;
  document.querySelectorAll('#page .enter').forEach((el,i)=>el.style.setProperty('--delay',Math.min(i*40,280)+'ms'));
}
function openMore(){
  $('#sheetTitle').textContent=t('More');
  $('#sheetBody').innerHTML=navItems().filter(x=>!['Dashboard','To-do List','Calendar','Expenses'].includes(x[0])).map(([id,label,icon])=>'<button class="sheet-item" data-menu="'+id+'"><span>'+icon+'</span>'+t(label)+'</button>').join('');
  $('#sheet').showModal();
}
function openQuick(){
  $('#sheetTitle').textContent=t('Quick add');
  $('#sheetBody').innerHTML=[['tasks','Task'],['events','Event'],['expense','Expense'],['income','Income'],['notes','Note'],['reminders','Reminder'],['goals','Goal']].map(([k,l])=>'<button class="sheet-item" data-quick="'+k+'">'+icon('plus')+' '+t(l)+'</button>').join('');
  $('#sheet').showModal();
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='collapse'){collapsed=!collapsed;localStorage.setItem('lifeos-collapsed',collapsed?'1':'0');render()}
  if(b.dataset.action==='more')openMore();
  if(b.id==='quickAdd')openQuick();
  if(b.id==='sideLogout')signOut();
  if(b.id==='notifications'){active='Reminders';render();$('#page').scrollTop=0}
  if(b.dataset.menu)$('#page').scrollTop=0;
  if(b.dataset.close)$('#'+b.dataset.close).close();
  if(b.dataset.menu && $('#sheet').open)$('#sheet').close();
  if(b.dataset.quick){$('#sheet').close();let k=b.dataset.quick;openEditor(k==='expense'||k==='income'?'expenses':k,undefined,{type:k==='income'?'Income':k==='expense'?'Expense':undefined})}
});
