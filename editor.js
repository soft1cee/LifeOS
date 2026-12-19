const eventCategories=['Personal','Study','Work','Important','Holiday'];
const extraFields={
  events:[['title','Title','text'],['date','Date','date'],['time','Start time','time'],['endTime','End time','time'],['allDay','All day','checkbox'],['description','Description','textarea'],['location','Location','text'],['category','Category',eventCategories],['repeat','Repeat',['None','Daily','Weekly']],['until','Repeat until','date']],
  goals:[['title','Goal','text'],['progress','Progress (%)','number'],['milestone','Milestone','text'],['date','Target date','date']],
  classes:[['title','Subject','text'],['instructor','Instructor','text'],['room','Classroom','text'],['weekday','Weekday',weekdays],['time','Start time','time'],['endTime','End time','time'],['semester','Semester','text'],['start','Period start','date'],['end','Period end','date']]
};
function openEditor(k,id,defaults={}){
  const existing=(data[k]||[]).find(x=>x.id===id);
  const x={date:active==='Calendar'?selected:today(),time:'09:00',category:'Personal',repeat:'None',progress:0,...defaults,...existing};
  editing={k,id};
  $('#editTitle').textContent=t(id?'Edit':'Add')+' · '+t(({tasks:'Task',events:'Event',expenses:'Transaction',habits:'Habit',notes:'Note',reminders:'Reminder',goals:'Goal',classes:'Class timetable'})[k]);
  const specs=extraFields[k]||fields[k];
  $('#fields').innerHTML=specs.map(([key,label,type])=>{
    const v=x[key]??'';
    const required=['title','date','amount','time','start','end','progress','type','weekday'].includes(key)&&!(k==='events'&&key==='time');
    let input;
    if(Array.isArray(type))input='<select name="'+key+'">'+type.map(o=>'<option value="'+esc(o)+'" '+(o===v?'selected':'')+'>'+esc(t(o))+'</option>').join('')+'</select>';
    else if(type==='textarea')input='<textarea name="'+key+'">'+esc(v)+'</textarea>';
    else input='<input name="'+key+'" type="'+type+'" '+(type==='checkbox'?(v?'checked':''):'value="'+esc(v)+'"')+' '+(type==='number'?'min="0" '+(key==='progress'?'max="100" step="1"':'step="0.01"'):'')+' '+(required?'required':'')+'>';
    return '<label class="'+(type==='checkbox'?'check-label':'')+'">'+esc(t(label))+input+'</label>';
  }).join('');
  $('#editor').showModal();
}
$('#editForm').onsubmit=async e=>{
  e.preventDefault();const {k,id}=editing, form=e.target, fd=new FormData(form), obj=Object.fromEntries(fd);
  if(k==='events')obj.allDay=fd.has('allDay');
  if(k==='expenses')obj.amount=Number(obj.amount);
  if(k==='goals')obj.progress=Number(obj.progress);
  if((k==='events'||k==='classes')&&!obj.allDay&&obj.endTime&&obj.time&&obj.endTime<obj.time){toast(t('End time')+' ≥ '+t('Start time'));return}
  if(k==='classes'&&obj.end<obj.start){toast(t('Period end')+' ≥ '+t('Period start'));return}
  if(k==='events'&&obj.repeat!=='None'&&obj.until&&obj.until<obj.date){toast(t('Repeat until')+' ≥ '+t('Date'));return}
  const submit=form.querySelector('[type=submit]');submit.disabled=true;
  if(id)Object.assign(data[k].find(x=>x.id===id),obj);else data[k].push({...obj,id:crypto.randomUUID()});
  const ok=await save();submit.disabled=false;
  if(ok){$('#editor').close();render();toast(t('Saved'))}
  else {$('#editor').close();render()}
};
$('#cancel').onclick=()=>$('#editor').close();
