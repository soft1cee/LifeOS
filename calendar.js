// Government-office holidays, 2026. Review annually against official announcements.
const thaiHolidaySource='https://www.banhwa.go.th/index/add_file/25691118_DFS9zGu.pdf';
const thaiHolidays2026=[
 ['01-01','New Year’s Day','วันขึ้นปีใหม่'],['01-02','Special public holiday','วันหยุดพิเศษ'],
 ['03-03','Makha Bucha','วันมาฆบูชา'],['04-06','Chakri Day','วันจักรี'],
 ['04-13','Songkran','วันสงกรานต์'],['04-14','Songkran','วันสงกรานต์'],['04-15','Songkran','วันสงกรานต์'],
 ['05-01','Labour Day (private sector)','วันแรงงาน (เอกชน)'],['05-04','Coronation Day','วันฉัตรมงคล'],
 ['05-11','Royal Ploughing Ceremony','วันพืชมงคล'],['06-01','Visakha Bucha substitute','ชดเชยวันวิสาขบูชา'],
 ['06-03','Queen Suthida’s Birthday','วันเฉลิมพระชนมพรรษาพระราชินี'],
 ['07-28','King’s Birthday','วันเฉลิมพระชนมพรรษาพระมหากษัตริย์'],['07-29','Asalha Bucha','วันอาสาฬหบูชา'],
 ['07-30','Buddhist Lent','วันเข้าพรรษา'],['08-12','Mother’s Day','วันแม่แห่งชาติ'],
 ['10-13','King Bhumibol Memorial Day','วันนวมินทรมหาราช'],['10-23','Chulalongkorn Day','วันปิยมหาราช'],
 ['12-05','National and Father’s Day','วันชาติและวันพ่อแห่งชาติ'],['12-07','Substitute holiday','วันหยุดชดเชย'],
 ['12-10','Constitution Day','วันรัฐธรรมนูญ'],['12-31','New Year’s Eve','วันสิ้นปี']
];
let calendarView='month',calendarSearch='',calendarCategory='All categories';
function occursOn(event,day){
  if(!event.date||day<event.date)return false;
  if(event.until&&day>event.until)return false;
  if(day===event.date)return true;
  if(event.repeat==='Daily')return true;
  return event.repeat==='Weekly'&&weekday(day)===weekday(event.date);
}
function calendarEntries(day){
  const events=data.events.filter(x=>occursOn(x,day)).map(x=>({...x,kind:(x.category||'Personal')==='Holiday'?'holiday':x.category==='Study'?'study':'event'}));
  const tasks=data.tasks.filter(x=>x.date===day).map(x=>({...x,kind:'task'}));
  const reminders=data.reminders.filter(x=>x.date===day).map(x=>({...x,kind:'reminder'}));
  const classes=data.classes.filter(x=>x.start<=day&&x.end>=day&&x.weekday===weekdays[weekday(day)]).map(x=>({...x,kind:'class'}));
  const holidays=day.startsWith('2026-')?thaiHolidays2026.filter(x=>x[0]===day.slice(5)).map(([d,en,th])=>({title:lang==='th'?th:en,kind:'holiday',source:'dataset',date:day})):[];
  return [...holidays,...events,...classes,...tasks,...reminders].sort((a,b)=>(a.time||'00:00').localeCompare(b.time||'00:00'));
}
function entryKind(x){return x.category||({event:'Personal',study:'Study',class:'Class timetable',task:'Task',reminder:'Reminder',holiday:'Holiday'})[x.kind]||'Event'}
function calendarEntryList(items,day=selected){
  if(!items.length)return '<div class="empty">'+t('No events')+'</div>';
  return '<div class="calendar-list">'+items.map(x=>'<button class="calendar-entry" data-detail="'+esc(x.id||'')+'" data-kind="'+x.kind+'" data-day-ref="'+esc(day)+'"><span class="category-dot '+x.kind+'"></span><span><b>'+esc(x.title)+'</b><small>'+esc([x.allDay?t('All day'):x.time,t(entryKind(x)),x.location||x.room].filter(Boolean).join(' · '))+'</small></span></button>').join('')+'</div>';
}
function filteredEntries(day){
  return calendarEntries(day).filter(x=>(calendarCategory==='All categories'||entryKind(x)===calendarCategory||x.category===calendarCategory)&&(!calendarSearch||[x.title,x.description,x.location,x.instructor,x.room].join(' ').toLowerCase().includes(calendarSearch.toLowerCase())));
}
function renderCalendar(){
  const start=weekStart(month+'-01'),next=addMonths(month+'-01',1);
  const count=Math.ceil((new Date(next+'T12:00:00Z')-new Date(start+'T12:00:00Z'))/86400000/7)*7;
  const tabs='<div class="segmented">'+['day','week','month'].map(v=>'<button data-view="'+v+'" class="'+(v===calendarView?'selected':'')+'" aria-pressed="'+(v===calendarView)+'">'+t(({day:'Day',week:'Week',month:'Month'})[v])+'</button>').join('')+'</div>';
  let body='';
  if(calendarView==='month')body='<div class="calendar-grid">'+weekdays.map(w=>'<small>'+esc(dateLabel(addDays('2026-01-05',weekdays.indexOf(w)),{weekday:'short'}))+'</small>').join('')+daysFrom(start,count).map(d=>'<button data-day="'+d+'" class="calendar-day '+(d===selected?'selected ':'')+(!d.startsWith(month)?'outside':'')+'"><b>'+Number(d.slice(-2))+'</b><span class="day-dots">'+filteredEntries(d).slice(0,4).map(x=>'<i class="category-dot '+x.kind+'"></i>').join('')+'</span></button>').join('')+'</div>';
  else if(calendarView==='week')body='<div class="week-agenda">'+daysFrom(weekStart(selected),7).map(d=>'<div><button data-day="'+d+'" class="week-date">'+esc(dateLabel(d,{weekday:'short',day:'numeric'}))+'</button>'+calendarEntryList(filteredEntries(d),d)+'</div>').join('')+'</div>';
  else body=calendarEntryList(filteredEntries(selected));
  return '<div class="intro"><h1>'+t('Calendar')+'</h1><p>'+t('Personal workspace')+' · Asia/Bangkok</p></div>'+
    card('<div class="sectionhead"><button data-cal-step="-1" aria-label="'+t('Previous')+'">‹</button><h2>'+esc(dateLabel(calendarView==='month'?month+'-01':selected,calendarView==='month'?{month:'long',year:'numeric'}:{day:'numeric',month:'long',year:'numeric'}))+'</h2><button data-cal-step="1" aria-label="'+t('Next')+'">›</button></div>'+
    tabs+'<div class="calendar-filters"><label>'+t('Search')+'<input id="calSearch" type="search" value="'+esc(calendarSearch)+'"></label><label>'+t('Category')+'<select id="calCategory">'+['All categories',...eventCategories,'Task','Reminder','Class timetable'].map(c=>'<option value="'+c+'" '+(calendarCategory===c?'selected':'')+'>'+t(c)+'</option>').join('')+'</select></label></div>'+body,'calendar-panel')+
    '<div class="grid calendar-bottom">'+card(head(dateLabel(selected,{weekday:'long',day:'numeric',month:'short'}))+calendarEntryList(filteredEntries(selected))+'<button class="primary" data-edit="events">'+t('Add')+' · '+t('Event')+'</button>')+
    card(head('Class timetable','classes')+rows('classes',data.classes)+'<button data-holiday="1">'+t('Custom holiday')+'</button><p class="muted">'+t('Thai holidays')+' · 2026</p><p class="muted">'+t('Holiday data may change. Check the source.')+' <a href="'+thaiHolidaySource+'" target="_blank" rel="noopener noreferrer">↗</a></p>')+'</div>';
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.view){calendarView=b.dataset.view;render()}
  if(b.dataset.calStep){const n=Number(b.dataset.calStep);selected=calendarView==='month'?addMonths(selected,n):addDays(selected,n*(calendarView==='week'?7:1));month=selected.slice(0,7);render()}
  if(b.dataset.holiday)openEditor('events',undefined,{category:'Holiday',allDay:true});
  if(b.dataset.kind){
    const day=b.dataset.dayRef||selected, kind=b.dataset.kind;
    const x=calendarEntries(day).find(v=>v.kind===kind&&(b.dataset.detail?v.id===b.dataset.detail:!v.id));
    if(!x)return;
    const k=({event:'events',study:'events',holiday:'events',class:'classes',task:'tasks',reminder:'reminders'})[kind];
    $('#sheetTitle').textContent=x.title;
    $('#sheetBody').innerHTML='<p>'+esc([day,x.time,x.endTime,t(entryKind(x)),x.location,x.room,x.instructor,x.description].filter(Boolean).join(' · '))+'</p>'+(x.id?'<button class="primary" data-detail-edit="'+k+'" data-id="'+esc(x.id)+'">'+t('Edit')+'</button>':'');
    $('#sheet').showModal();
  }
  if(b.dataset.detailEdit){$('#sheet').close();openEditor(b.dataset.detailEdit,b.dataset.id)}
});
document.addEventListener('change',e=>{
  if(e.target.id==='calSearch'){calendarSearch=e.target.value;render()}
  if(e.target.id==='calCategory'){calendarCategory=e.target.value;render()}
});
