let chartPeriod='week',chartSelection=null;
function monthBounds(day){const start=day.slice(0,7)+'-01';return [start,addMonths(start,1)]}
function inRange(x,start,end){return x.date>=start&&x.date<end}
function metric(label,value,icon){return card('<span class="metric-icon">'+icon+'</span><div class="metric-value">'+esc(value)+'</div><div class="muted">'+t(label)+'</div>','metric')}
function emptyHint(){return '<div class="empty">'+t('No data yet. Add an entry to get started.')+'</div>'}
function chartBuckets(period){
  const d=today(),[m,end]=monthBounds(d);
  if(period==='week')return daysFrom(weekStart(d),7).map(day=>({start:day,end:addDays(day,1),label:dateLabel(day,{weekday:'short'})}));
  let out=[];for(let s=m;s<end;s=addDays(s,7))out.push({start:s,end:addDays(s,7)<end?addDays(s,7):end,label:dateLabel(s,{day:'numeric',month:'short'})});return out;
}
function financeChart(){
  const buckets=chartBuckets(chartPeriod).map(b=>({...b,income:sum(data.expenses.filter(x=>inRange(x,b.start,b.end)),'Income'),expense:sum(data.expenses.filter(x=>inRange(x,b.start,b.end)),'Expense')}));
  const max=Math.max(1,...buckets.flatMap(b=>[b.income,b.expense]));
  const controls='<div class="segmented">'+['week','month'].map(p=>'<button data-period="'+p+'" aria-pressed="'+(chartPeriod===p)+'" class="'+(chartPeriod===p?'selected':'')+'">'+t(p==='week'?'Week':'Month')+'</button>').join('')+'</div>';
  const chart=buckets.map(b=>'<button class="chart-column" data-bucket="'+b.start+'" aria-pressed="'+(chartSelection===b.start)+'" aria-label="'+esc(b.label+' · '+t('Income')+' '+money(b.income)+' · '+t('Expense')+' '+money(b.expense))+'"><div class="bar-pair"><i class="income-bar" style="height:'+b.income/max*100+'%"></i><i class="expense-bar" style="height:'+b.expense/max*100+'%"></i></div><small>'+esc(b.label)+'</small></button>').join('');
  const selectedBucket=buckets.find(b=>b.start===chartSelection);
  return card('<div class="sectionhead"><h2>'+t('Income vs Expenses')+'</h2>'+controls+'</div><div class="legend"><span><i class="income-dot"></i>'+t('Income')+'</span><span><i class="expense-dot"></i>'+t('Expense')+'</span></div>'+(max===1&&buckets.every(b=>!b.income&&!b.expense)?emptyHint():'<div class="bar-chart" aria-label="'+t('Income vs Expenses')+'">'+chart+'</div>')+
    (selectedBucket?'<p class="chart-detail">'+esc(selectedBucket.label)+' · '+t('Income')+' '+money(selectedBucket.income)+' · '+t('Expense')+' '+money(selectedBucket.expense)+'</p>':''),'chart-card');
}
function taskChart(){
  const buckets=chartBuckets('week').map(b=>({...b,tasks:data.tasks.filter(x=>inRange(x,b.start,b.end))}));
  const all=data.tasks, done=all.filter(x=>x.done).length, pct=all.length?Math.round(done/all.length*100):0;
  const max=Math.max(1,...buckets.map(b=>b.tasks.length));
  return card(head('Task completion')+'<div class="metric-value">'+pct+'%</div><p>'+t('Completed')+' '+done+' · '+t('Pending')+' '+(all.length-done)+'</p><div class="progress-track"><i style="width:'+pct+'%"></i></div>'+
    (buckets.some(b=>b.tasks.length)?'<div class="mini-chart">'+buckets.map(b=>'<div><div class="mini-stack" title="'+esc(b.label)+'"><i style="height:'+b.tasks.filter(x=>x.done).length/max*100+'%"></i><i style="height:'+b.tasks.filter(x=>!x.done).length/max*100+'%"></i></div><small>'+esc(b.label)+'</small></div>').join('')+'</div>':emptyHint()),'chart-card');
}
function goalProgress(){
  const goals=data.goals.filter(x=>Number(x.progress)<100).sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999'));
  const milestones=goals.filter(x=>x.milestone&&x.date>=today());
  return card(head('Goals progress','goals')+(goals.length?goals.map(x=>'<div class="goal-row"><div class="sectionhead"><b>'+esc(x.title)+'</b><span>'+Number(x.progress)+'%</span></div><div class="progress-track"><i style="width:'+Math.min(100,Math.max(0,Number(x.progress)))+'%"></i></div><small>'+esc([x.milestone,x.date].filter(Boolean).join(' · '))+'</small></div>').join(''):'<div class="empty">'+t('No active goals')+'</div>')+'<p>'+t('Upcoming milestones')+'</p>'+(milestones.length?'<small>'+esc(milestones[0].milestone+' · '+milestones[0].date)+'</small>':'<small>'+t('No upcoming milestones')+'</small>'),'');
}
function activityChart(){
  const days=daysFrom(weekStart(today()),7);
  return card(head('Weekly activity')+'<div class="activity-grid">'+days.map(d=>{
    const tasks=data.tasks.filter(x=>x.date===d).length, events=calendarEntries(d).filter(x=>['event','study','class'].includes(x.kind)).length, habits=data.habits.filter(x=>(x.days||[]).includes(d)).length;
    return '<button data-open-day="'+d+'" class="activity-day '+(d===today()?'is-today':'')+'"><b>'+esc(dateLabel(d,{weekday:'short'}))+'</b><small>'+esc(dateLabel(d))+'</small><span>☑ '+tasks+'</span><span>▦ '+events+'</span><span>◎ '+habits+'</span></button>'
  }).join('')+'</div>','full');
}
function overviewSections(){
  const d=today(), upcoming=daysFrom(d,30).flatMap(day=>calendarEntries(day).filter(x=>['event','study','class'].includes(x.kind)).map(x=>({day,entry:x}))).slice(0,5);
  const todayEvents=calendarEntries(d).filter(x=>x.kind!=='holiday');
  const due=data.tasks.filter(x=>!x.done&&x.date<=addDays(d,7)).sort((a,b)=>a.date.localeCompare(b.date));
  const recent=[...data.expenses].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);
  return card(head("Today’s schedule",'events')+calendarEntryList(todayEvents,d),'')+
    card(head('Upcoming events')+(upcoming.length?upcoming.map(({day,entry})=>'<div><small>'+esc(dateLabel(day))+'</small>'+calendarEntryList([entry],day)+'</div>').join(''):emptyHint()),'')+
    card(head('Recent transactions','expenses')+rows('expenses',recent),'')+
    card(head('Tasks due soon','tasks')+rows('tasks',due.slice(0,6)),'')+
    card(head('Habit tracker','habits')+rows('habits',data.habits),'');
}
function renderOverview(){
  const d=today(),[start,end]=monthBounds(d),fin=data.expenses.filter(x=>inRange(x,start,end)),income=sum(fin,'Income'),expense=sum(fin,'Expense');
  const done=data.tasks.filter(x=>x.done).length,habitDone=data.habits.filter(x=>(x.days||[]).includes(d)).length;
  return '<div class="dash-title"><div class="eyebrow">'+esc(dateLabel(d,{weekday:'long',day:'numeric',month:'long'}))+'</div><h1>'+t('Overview')+'</h1></div>'+
    '<div class="metrics-grid">'+metric('Income this month',money(income),'↗')+metric('Expenses this month',money(expense),'↘')+metric('Balance',money(income-expense),'◈')+
    metric('Completed tasks',done,'☑')+metric('Pending tasks',data.tasks.length-done,'◷')+metric('Active goals',data.goals.filter(x=>Number(x.progress)<100).length,'◇')+
    metric('Habit completion',(data.habits.length?Math.round(habitDone/data.habits.length*100):0)+'%','◎')+'</div>'+
    '<div class="dashboard-panels">'+financeChart()+taskChart()+goalProgress()+activityChart()+overviewSections()+'</div>';
}
function renderAnalytics(){return '<div class="intro"><h1>'+t('Analytics')+'</h1></div><div class="dashboard-panels">'+financeChart()+taskChart()+goalProgress()+activityChart()+'</div>'}
document.addEventListener('click',e=>{
  const period=e.target.closest('[data-period]'),bucket=e.target.closest('[data-bucket]');
  if(period){chartPeriod=period.dataset.period;chartSelection=null;render()}
  if(bucket){chartSelection=bucket.dataset.bucket;render()}
});
