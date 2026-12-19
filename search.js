const searchTypes=[['tasks','Task'],['events','Event'],['expenses','Transaction'],['habits','Habit'],['notes','Note'],['reminders','Reminder'],['goals','Goal'],['classes','Class timetable']];
function searchResults(){
  const q=$('#globalSearch').value.trim().toLowerCase();
  const pages=navItems().filter(x=>!q||t(x[1]).toLowerCase().includes(q)||x[0].toLowerCase().includes(q)).map(x=>'<button class="sheet-item" data-menu="'+x[0]+'">'+icon(navIcons[x[0]])+' '+esc(t(x[1]))+'</button>');
  const records=q?searchTypes.flatMap(([k,label])=>(data[k]||[]).filter(x=>[x.title,x.body,x.description].join(' ').toLowerCase().includes(q)).slice(0,6).map(x=>'<button class="sheet-item" data-search-type="'+k+'" data-id="'+esc(x.id)+'">'+esc(x.title)+' <small>'+t(label)+'</small></button>')):[];
  $('#searchResults').innerHTML=[...pages,...records].slice(0,18).join('')||'<p>'+t('No entries yet.')+'</p>';
}
function openSearch(){
  $('#searchDialogTitle').textContent=t('Search or type a command');
  $('#globalSearch').placeholder=t('Search');$('#globalSearch').value='';searchResults();
  $('#searchDialog').showModal();$('#globalSearch').focus();
}
$('#globalSearch').addEventListener('input',searchResults);
$('#closeSearch').onclick=()=>$('#searchDialog').close();
document.addEventListener('keydown',e=>{
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!$('#workspace').hidden){e.preventDefault();if(!$('#searchDialog').open)openSearch()}
});
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='searchTrigger')openSearch();
  if($('#searchDialog').open&&b.dataset.menu)$('#searchDialog').close();
  if(b.dataset.searchType){$('#searchDialog').close();openEditor(b.dataset.searchType,b.dataset.id)}
});
