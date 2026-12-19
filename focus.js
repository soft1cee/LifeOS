function focusSeconds(){
  const timer=data.focusTimer||{};
  return Math.max(0,Math.floor((timer.elapsed||0)+(timer.startedAt?(Date.now()-timer.startedAt)/1000:0)));
}
function formatFocus(seconds){return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')}
function renderFocusCard(){
  const running=!!data.focusTimer?.startedAt;
  return card('<div class="focus-head"><h2>'+t('Focus timer')+'</h2><div><button data-focus="toggle" aria-label="'+t(running?'Pause':'Start')+'">'+icon(running?'pause':'play')+'</button><button data-focus="stop" aria-label="'+t('Finish session')+'">'+icon('stop')+'</button></div></div>'+
    '<div class="focus-dial"><svg viewBox="0 0 240 130" aria-hidden="true"><path class="dial-track" d="M15 120 A105 105 0 0 1 225 120"/><path id="focusArc" class="dial-progress" pathLength="100" d="M15 120 A105 105 0 0 1 225 120"/></svg><div id="focusTime">'+formatFocus(focusSeconds())+'</div></div>','focus-card');
}
function updateFocusDisplay(){
  const time=$('#focusTime'),arc=$('#focusArc');if(!time||!arc)return;
  const seconds=focusSeconds();time.textContent=formatFocus(seconds);
  arc.style.strokeDashoffset=100-Math.min(100,seconds/1500*100);
}
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-focus]');if(!b)return;
  const seconds=focusSeconds();
  if(b.dataset.focus==='toggle'){
    data.focusTimer=data.focusTimer?.startedAt?{elapsed:seconds}:{elapsed:seconds,startedAt:Date.now()};
  }else{
    if(seconds>0){data.focusSessions=data.focusSessions||[];data.focusSessions.push({id:crypto.randomUUID(),date:today(),seconds})}
    data.focusTimer={elapsed:0};
  }
  render();await save();updateFocusDisplay();
});
setInterval(updateFocusDisplay,1000);
