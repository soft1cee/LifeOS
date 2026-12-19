const ZONE='Asia/Bangkok';
function bangkokDate(date){
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:ZONE,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);
  const get=k=>parts.find(p=>p.type===k).value;
  return get('year')+'-'+get('month')+'-'+get('day');
}
function addDays(day,n){const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function weekday(day){return (new Date(day+'T12:00:00Z').getUTCDay()+6)%7}
function weekStart(day){return addDays(day,-weekday(day))}
function addMonths(day,n){const d=new Date(day.slice(0,7)+'-01T12:00:00Z');d.setUTCMonth(d.getUTCMonth()+n);return d.toISOString().slice(0,10)}
function dateLabel(day,opts={month:'short',day:'numeric'}){return new Intl.DateTimeFormat(lang==='th'?'th-TH':'en-GB',{...opts,timeZone:'UTC'}).format(new Date(day+'T12:00:00Z'))}
const daysFrom=(day,n)=>Array.from({length:n},(_,i)=>addDays(day,i));
const weekdays=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
