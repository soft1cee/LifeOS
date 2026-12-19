const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {JSDOM}=require('jsdom');
const {randomUUID}=require('node:crypto');
const root=path.resolve(__dirname,'..');
const flush=()=>new Promise(r=>setImmediate(r));
test('global search opens records and focus sessions persist',async()=>{
  const f=await fixture({tasks:[{id:'t1',title:'Weekly review',date:'2026-12-19'}]});
  const {w,d,dom}=f;
  d.querySelector('#searchTrigger').click();
  assert.equal(d.querySelector('#searchDialog').open,true);
  const search=d.querySelector('#globalSearch');
  search.value='Weekly review';search.dispatchEvent(new w.Event('input',{bubbles:true}));
  d.querySelector('[data-search-type="tasks"]').click();
  assert.equal(d.querySelector('#searchDialog').open,false);
  assert.equal(d.querySelector('#editor').open,true);
  assert.equal(d.querySelector('[name="title"]').value,'Weekly review');
  d.querySelector('#cancel').click();
  d.querySelector('[data-focus="toggle"]').click();await flush();
  assert.ok(f.stored().focusTimer.startedAt);
  d.querySelector('[data-focus="toggle"]').click();await flush();
  assert.equal(f.stored().focusTimer.startedAt,undefined);
  dom.window.close();
});
async function fixture(content={}){
  let stored=structuredClone(content),fail=false,version='2026-01-01T00:00:00.000Z';
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  const dom=new JSDOM(html,{url:'https://soft1cee.github.io/LifeOS/',runScripts:'outside-only'});
  const w=dom.window,d=w.document;
  w.matchMedia=()=>({matches:false,addEventListener(){}});
  w.TextEncoder=TextEncoder;w.confirm=()=>true;
  Object.defineProperty(w.crypto,'randomUUID',{value:randomUUID});
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
  w.HTMLDialogElement.prototype.close=function(){this.open=false};
  const session={access_token:'test',refresh_token:'test',expires_at:Math.floor(Date.now()/1000)+3600,user:{id:'user-a',email:'tester@accounts.lifeos.invalid',created_at:'2026-01-01T00:00:00Z'}};
  w.localStorage.setItem('lifeos-auth-v1',JSON.stringify(session));
  w.fetch=async (url,opts={})=>{
    if(fail)return {ok:false,status:503,json:async()=>({})};
    if(url.includes('lifeos_workspaces')){
      if(opts.method==='POST'||opts.method==='PATCH'){
        const body=JSON.parse(opts.body);assert.equal(body.user_id,'user-a');
        if(opts.method==='PATCH'&&!decodeURIComponent(url).includes('updated_at=eq.'+version))return {ok:true,json:async()=>[]};
        stored=body.content;version=body.updated_at;return {ok:true,status:201,json:async()=>[{updated_at:version}]}
      }
      return {ok:true,json:async()=>[{content:stored,updated_at:version}]};
    }
    return {ok:true,json:async()=>session};
  };
  const scripts=[...d.querySelectorAll('script[src]')].map(s=>s.getAttribute('src').split('?')[0]);
  for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),dom.getInternalVMContext(),{filename:f});
  await flush();await flush();
  return {w,d,dom,stored:()=>stored,fail:v=>{fail=v},changeCloud:()=>{version='2027-01-01T00:00:00.000Z'}};
}
test('navigation, charts, calendar and settings render from cloud data',async()=>{
  const day=new Date(Date.now()+7*3600000).toISOString().slice(0,10);
  const f=await fixture({tasks:[{id:'t1',title:'Study',date:day,done:false}],expenses:[{id:'e1',type:'Income',amount:500,date:day}],goals:[{id:'g1',title:'Read',progress:40,date:'2027-01-01'}]});
  const {d,dom}=f;
  assert.equal(d.querySelector('#workspace').hidden,false);
  assert.match(d.querySelector('#page').textContent,/40%/);
  for(const page of ['To-do List','Calendar','Expenses','Habits','Notes','Goals','Reminders','Statistics','Settings','Dashboard']){
    d.querySelector('#nav [data-menu="'+page+'"]').click();
    assert.ok(d.querySelector('#page h1'),page);
  }
  d.querySelector('[data-period="month"]').click();
  assert.equal(d.querySelector('[data-period="month"]').getAttribute('aria-pressed'),'true');
  d.querySelector('[data-bucket]').click();
  assert.ok(d.querySelector('.chart-detail'));
  d.querySelector('#nav [data-menu="Calendar"]').click();
  for(const view of ['day','week','month']){
    d.querySelector('[data-view="'+view+'"]').click();
    assert.equal(d.querySelector('[data-view="'+view+'"]').getAttribute('aria-pressed'),'true');
  }
  assert.ok(d.querySelector('.calendar-grid'));
  dom.window.close();
});
test('concurrent cloud changes are never overwritten',async()=>{
  const f=await fixture();f.changeCloud();
  f.d.querySelector('#language').click();await flush();await flush();
  assert.equal(f.d.querySelector('#exportLocal').hidden,false);
  assert.equal(f.d.querySelector('#reloadCloud').hidden,false);
  assert.equal(f.stored().preferences,undefined);
  f.dom.window.close();
});
test('recurring events and study schedules appear on the calendar',async()=>{
  const f=await fixture();const {w,d,dom}=f;
  d.querySelector('#nav [data-menu="Calendar"]').click();
  d.querySelector('[data-edit="events"]').click();
  const form=d.querySelector('#editForm');
  form.querySelector('[name="title"]').value='Weekly meeting';
  form.querySelector('[name="date"]').value='2026-12-19';
  form.querySelector('[name="repeat"]').value='Weekly';
  form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
  await flush();await flush();
  assert.equal(f.stored().events[0].title,'Weekly meeting');
  d.querySelector('[data-edit="classes"]').click();
  form.querySelector('[name="title"]').value='Math';
  form.querySelector('[name="weekday"]').value='Saturday';
  form.querySelector('[name="start"]').value='2026-12-01';
  form.querySelector('[name="end"]').value='2026-12-31';
  form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
  await flush();await flush();
  assert.equal(f.stored().classes[0].title,'Math');
  const entries=vm.runInContext("calendarEntries('2026-12-26').map(x=>x.title)",dom.getInternalVMContext());
  assert.ok(entries.includes('Weekly meeting'));assert.ok(entries.includes('Math'));
  dom.window.close();
});
test('create records, persist preferences and surface failed writes',async()=>{
  const f=await fixture();const {w,d,dom}=f;
  d.querySelector('#quickAdd').click();d.querySelector('[data-quick="tasks"]').click();
  d.querySelector('#fields [name="title"]').value='Test task';
  d.querySelector('#editForm').dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
  await flush();await flush();assert.equal(f.stored().tasks[0].title,'Test task');
  d.querySelector('#nav [data-menu="Settings"]').click();
  d.querySelector('#prefsForm [name="theme"]').value='light';
  d.querySelector('#prefsForm [name="language"]').value='en';
  d.querySelector('#prefsForm').dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
  await flush();await flush();
  assert.equal(f.stored().preferences.theme,'light');
  assert.equal(d.documentElement.dataset.theme,'light');
  f.fail(true);
  d.querySelector('#language').click();await flush();await flush();
  assert.equal(d.querySelector('#syncStatus').hidden,false);
  assert.equal(d.querySelector('#retrySync').hidden,false);
  f.fail(false);d.querySelector('#retrySync').click();await flush();await flush();
  assert.equal(d.querySelector('#syncStatus').hidden,true);
  dom.window.close();
});
