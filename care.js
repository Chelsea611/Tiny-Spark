'use strict';
const CARE_MOODS=[['good','🌤️','Doing okay'],['happy','☀️','A little happy'],['tired','☁️','A little tired'],['tangled','🌧️','Feeling tangled'],['unsure','🌙','Not sure yet']];
const CARE_NEEDS=[['water','💧','Drink some water'],['food','🍙','Have something to eat'],['bathroom','🌿','Use the bathroom'],['move','🌱','Move a little'],['quiet','☕','Take a quiet break'],['ready','✨','Nothing right now']];
let careStep=0,careDayKey=null;
function ensureCareDay(d){
  if(!Array.isArray(d.checkins))d.checkins=[];
  if(!Array.isArray(d.doneNotes))d.doneNotes=[];
  if(typeof d.joy!=='string')d.joy='';
  if(typeof d.joyEnjoyed!=='boolean')d.joyEnjoyed=false;
  if(typeof d.gratitude!=='string')d.gratitude='';
  return d;
}
function careMood(value){return CARE_MOODS.find(m=>m[0]===value)||['unsure','🌙','Not sure yet']}
function careNeed(value){return CARE_NEEDS.find(n=>n[0]===value)||['ready','✨','Nothing right now']}
function openCheckin(fresh=false){
  careDayKey=today;const d=ensureDay(careDayKey),last=d.checkins.at(-1);
  if(fresh||!d.careDraft)d.careDraft={mood:last?.mood||'',note:last?.note||'',need:'',joy:d.joy||'',step:0};
  careStep=Math.min(2,Math.max(0,d.careDraft.step||0));
  showCheckin();
}
function showCheckin(){
  const d=ensureDay(careDayKey||today),draft=d.careDraft;
  const progress=`<div class="care-progress" aria-label="Check in with yourself, step ${careStep+1} of 3 steps">${[0,1,2].map(i=>`<span class="${i<=careStep?'active':''}"></span>`).join('')}</div>`;
  const questions=['How has your day been so far?','What does your body need right now?','Save a little joy for today.'];
  const intro=['You do not have to sort out your feelings first. This moment is for you.','Choose one if you like. This will not become another task to finish.','Something to look forward to, with no tasks to earn it.'];
  let body='';
  if(careStep===0){body=`<div class="care-options">${CARE_MOODS.map(([v,e,l])=>`<button class="care-choice ${draft.mood===v?'selected':''}" data-care-mood="${v}" aria-pressed="${draft.mood===v}"><span>${e}</span>${l}</button>`).join('')}</div><div class="form-field"><label class="care-optional" for="care-note">Add a few words if you like <span>Optional</span></label><textarea id="care-note" maxlength="1000" placeholder="A little tired today / Something lovely just happened…">${esc(draft.note)}</textarea></div>`}
  if(careStep===1){body=`<div class="care-options need-options">${CARE_NEEDS.map(([v,e,l])=>`<button class="care-choice ${draft.need===v?'selected':''}" data-care-need="${v}" aria-pressed="${draft.need===v}"><span>${e}</span>${l}</button>`).join('')}</div><div class="care-kind-note">Feel free to step away and take care of yourself, then come back.<br>It is also okay to leave this blank.</div>`}
  if(careStep===2){body=`<div class="form-field"><label for="care-joy">What small thing could you look forward to today?</label><input id="care-joy" maxlength="200" placeholder="A favorite drink, a song, a short walk…" value="${esc(draft.joy)}"></div><div class="joy-suggestions">${['Listen to a favorite song','Take a short walk','Enjoy a favorite drink','Chat with a friend'].map(t=>`<button data-joy-suggestion="${esc(t)}">${esc(t)}</button>`).join('')}</div>${state.nextCue?`<div class="care-return"><span>Your past self left an easy place to begin</span><p>${esc(state.nextCue)}</p><small>It is just an option. You can choose again today.</small></div>`:''}<div class="care-kind-note">You do not have to finish everything before enjoying yourself.</div>`}
  openModal(`<div class="modal-inner care-welcome">${modalTop(questions[careStep])}<div class="care-welcome-symbol">${icon(careStep===1?'cup':careStep===2?'sun':'heart')}</div><div class="eyebrow">Care for yourself first</div>${progress}<p class="care-intro">${intro[careStep]}</p>${body}<div class="modal-actions care-actions">${careStep?'<button class="secondary" id="care-back">Back</button>':'<button class="secondary" id="care-skip">Skip for now</button>'}<button class="primary" id="care-next">${careStep===2?'Save & enter my space':careStep===1?'Continue at my pace':'Keep checking in'}</button></div><button class="care-skip-link" id="care-direct">Go straight to my space</button></div>`,()=>{
    $$('[data-care-mood]',modal).forEach(b=>b.onclick=()=>{draft.mood=b.dataset.careMood;save();$$('[data-care-mood]',modal).forEach(x=>{x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',String(x===b))})});
    $$('[data-care-need]',modal).forEach(b=>b.onclick=()=>{draft.need=b.dataset.careNeed;save();$$('[data-care-need]',modal).forEach(x=>{x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',String(x===b))})});
    $('#care-note')?.addEventListener('input',e=>{draft.note=e.target.value;save()});
    $('#care-joy')?.addEventListener('input',e=>{draft.joy=e.target.value;save()});
    $$('[data-joy-suggestion]',modal).forEach(b=>b.onclick=()=>{draft.joy=b.dataset.joySuggestion;$('#care-joy').value=draft.joy;save()});
    const skip=()=>{draft.step=0;save();closeModal();if(state.timer?.pending)toast('Your session has ended. You can wrap it up at the timer.')};
    $('#care-skip')?.addEventListener('click',skip);$('#care-direct').onclick=skip;
    $('#care-back')?.addEventListener('click',()=>{careStep--;draft.step=careStep;save();showCheckin()});
    $('#care-next').onclick=()=>{if(careStep<2){careStep++;draft.step=careStep;save();showCheckin()}else saveCheckin()};
  });
}
function saveCheckin(){
  const d=ensureDay(careDayKey||today),draft=d.careDraft;
  const c={id:uid(),at:Date.now(),mood:draft.mood||'unsure',note:draft.note.trim(),need:draft.need||'ready',joy:draft.joy.trim()};
  d.checkins.push(c);
  if(d.joy!==c.joy)d.joyEnjoyed=false;
  d.joy=c.joy;d.careDraft=null;
  const m=careMood(c.mood),n=careNeed(c.need);
  state.journals.push({id:c.id,date:careDayKey||today,type:'checkin',text:`How I feel: ${m[2]}${c.note?'\nWhat I want to say: '+c.note:''}\nThe need I chose to care for: ${n[2]}${c.joy?'\nSomething to look forward to: '+c.joy:''}`});
  const ok=save();closeModal();render();if(ok)toast(state.timer?.pending?'Check-in saved. Your session has ended and is ready to wrap up.':c.mood==='tired'||c.mood==='tangled'?'You have been heard. It is okay to take smaller steps today.':'This moment is saved, just as you are.');
}
function careHomeHTML(){
  const d=day(),c=d.checkins.at(-1),m=careMood(c?.mood);
  return `<section class="card care-home"><div class="care-home-heading"><h2>${icon('heart')}Care for yourself, then begin</h2><button class="text-button" id="open-checkin">${c?'Check in again':'How are you today?'}</button></div><div class="care-home-grid"><div class="care-now"><div class="care-meta">Me, right now ${c?'· '+new Date(c.at).toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'}):''}</div><h3>${c?m[1]+' '+m[2]:'You deserve care today, too.'}</h3><p>${c?.note?esc(c.note):'You do not have to achieve anything to deserve care.'}</p>${c&&c.need!=='ready'?`<span class="care-need-chip">A little care for my body: ${careNeed(c.need)[2]}</span>`:''}</div><div class="care-joy"><div class="care-meta">Today’s little joy · No need to earn it</div><p>${d.joy?esc(d.joy):'Nothing in mind yet? That is okay. Any small joy belongs here.'}</p><div class="care-joy-actions"><button class="text-button" id="edit-joy">${d.joy?'Edit':'Add a little joy'}</button>${d.joy?`<button class="joy-enjoyed ${d.joyEnjoyed?'enjoyed':''}" id="enjoy-joy" ${d.joyEnjoyed?'disabled':''}>${icon(d.joyEnjoyed?'check':'sun')}${d.joyEnjoyed?'Joy enjoyed':'I enjoyed it'}</button>`:''}</div></div></div>${state.nextCue?`<div class="next-cue-row"><span>${icon('leaf')}Where I left off: ${esc(state.nextCue)}</span><button class="text-button" id="use-next-cue">Add to today’s list</button></div>`:''}</section>`;
}
function todayDoneItems(){return [...day().tasks.filter(t=>t.done).map(t=>({id:t.id,text:t.title,at:t.completedAt||0,source:'task'})),...day().doneNotes.map(n=>({...n,source:'note'}))].sort((a,b)=>b.at-a.at)}
function doneListHTML(){const items=todayDoneItems();return `<section class="card done-card"><div class="card-head"><h2>${icon('check')}You already did it</h2><span class="count-pill">DONE LIST</span></div><p>It does not have to be on your plan to count. Notice what you have already done.</p><form class="done-form" id="done-form"><input id="done-input" aria-label="Something I have already done today" placeholder="Today I already…" maxlength="200" required><button class="icon-button" type="submit" aria-label="Save this moment">${icon('plus')}</button></form>${items.length?`<div class="done-items">${items.slice(0,3).map(n=>`<div class="done-item">${icon('check')}<span>${esc(n.text)}</span>${n.source==='note'?`<button class="icon-button" data-remove-done="${esc(n.id)}" aria-label="Remove this done note">${icon('close')}</button>`:''}</div>`).join('')}</div>`:'<div class="done-empty">A meal, a reply, a proper rest,<br>these are real actions that count, too.</div>'}${items.length>3?`<button class="text-button" id="view-done">See all ${items.length} little things today</button>`:''}<div class="done-foot">Your task list is only one part of what you did today.</div></section>`}
function addDoneNote(text){const value=text.trim();if(!value){toast('Write one small thing that has already happened.');return false}if(todayDoneItems().some(n=>n.text===value)){toast('This moment is already saved. Your effort has been noticed.');return false}const n={id:uid(),text:value,at:Date.now()};day().doneNotes.push(n);state.journals.push({id:n.id,date:today,type:'done',text:value});save();render();toast('Saved. This small, real action counts, too.');return true}
function eveningHTML(){return `<section class="card evening-card"><div><div class="eyebrow">A gentle ending to the day</div><h2>What brought you joy or gratitude?</h2><p>No need to finish the list. Remember what you did or enjoyed, then rest.</p></div><div class="form-field"><label for="gratitude">A little moment to keep from today <span class="muted small">Optional</span></label><textarea id="gratitude" placeholder="The sunshine felt lovely today / Someone helped me / I took care of myself…" maxlength="2000">${esc(day().gratitude)}</textarea></div><button class="secondary" id="save-gratitude">${icon('sun')}Save today’s good</button></section>`}
function editJoy(){openModal(`<form class="modal-inner" id="joy-form">${modalTop('Joy can happen now')}<p>You do not have to finish everything before enjoying something you like.</p><div class="form-field"><label for="joy-value">Today’s little joy</label><input id="joy-value" maxlength="200" value="${esc(day().joy)}" placeholder="A favorite snack / A song I love / A walk with a friend"></div><div class="modal-actions"><button type="button" class="secondary" data-close>Leave it for now</button><button type="submit" class="primary">Save this little joy</button></div></form>`,()=>$('#joy-form').onsubmit=e=>{e.preventDefault();const v=$('#joy-value').value.trim();if(day().joy!==v)day().joyEnjoyed=false;day().joy=v;save();closeModal();render();toast(v?'You can enjoy this today.':'It is okay to leave a little space.')})}
function bindCare(){
  $('#open-checkin')?.addEventListener('click',()=>openCheckin(true));
  $('#edit-joy')?.addEventListener('click',editJoy);
  $('#enjoy-joy')?.addEventListener('click',()=>{const d=day();if(d.joyEnjoyed)return;d.joyEnjoyed=true;state.journals.push({id:uid(),date:today,type:'gratitude',text:'Today I enjoyed: '+d.joy});save();render();toast('That joy happened. It is worth remembering.')});
  $('#done-form')?.addEventListener('submit',e=>{e.preventDefault();if(addDoneNote($('#done-input').value))$('#done-input')?.focus()});
  $$('[data-remove-done]').forEach(b=>b.onclick=()=>{const id=b.dataset.removeDone;day().doneNotes=day().doneNotes.filter(n=>n.id!==id);state.journals=state.journals.filter(j=>j.id!==id);save();render();toast('Done note removed.')});
  $('#view-done')?.addEventListener('click',()=>openModal(`<div class="modal-inner">${modalTop('These little things happened today')}<p>Planned and unplanned efforts belong here.</p><div class="done-items">${todayDoneItems().map(n=>`<div class="done-item">${icon('check')}<span>${esc(n.text)}</span></div>`).join('')}</div><div class="modal-actions"><button class="primary" data-close>Keep them in mind</button></div></div>`));
  $('#use-next-cue')?.addEventListener('click',()=>{if(day().tasks.some(t=>t.title===state.nextCue)){toast('This starting point is already on today’s list.');return}addTask(state.nextCue.slice(0,150),2);render();toast('Added to today’s list. Begin when you are ready.')});
  $('#gratitude')?.addEventListener('input',e=>{day().gratitude=e.target.value;save()});
  $('#save-gratitude')?.addEventListener('click',()=>{const text=day().gratitude.trim();if(!text){toast('One happy moment or a simple thank-you is enough.');return}const old=state.journals.find(j=>j.type==='gratitude'&&j.dailyNote&&j.date===today);if(old)old.text=text;else state.journals.push({id:uid(),date:today,type:'gratitude',dailyNote:true,text});save();render();toast('Today’s little good is saved.')});
}
function updateCareTimer(){const el=$('#timer-contract');if(!el)return;const t=state.timer;if(t?.running){el.textContent=`End time: ${new Date(t.endsAt).toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'})} · When it is time, you can stop.`}else if(t?.pending)el.textContent='This session has ended. Wrap up before deciding what comes next.';else el.textContent='Choose an end time first. Starting can feel a little easier.'}
function openClosure(){
  const t=state.timer||state.closure;if(!t)return;
  if(state.timer){settleFocus();state.closure={...state.timer,endedAt:Date.now()};state.timer=null;save()}
  const ended=state.closure,br=ended.mode==='break';
  const taskDay=ended.taskId?Object.entries(state.days).find(([key,d])=>d.tasks.some(x=>x.id===ended.taskId&&!x.done)):null;
  const task=taskDay?.[1].tasks.find(x=>x.id===ended.taskId&&!x.done);
  const seconds=Math.max(0,ended.duration-ended.remaining);
  const time=seconds<60?'less than a minute':Math.floor(seconds/60)+' min';
  render();
  openModal(`<div class="modal-inner closure-modal">${modalTop(br?'Your break can end gently':'This is a good place to stop.')}<div class="closure-symbol">${icon(br?'cup':'leaf')}</div><p>${br?'Your break has ended. You decide whether and when to return.':`You spent ${time}.<br>Starting counts. Stopping when you planned counts, too.`}</p>${task?`<label class="closure-task"><input type="checkbox" id="closure-task-done"><span>This small step is also done: ${esc(task.title)}</span></label>`:''}<div class="form-field"><label for="closure-cue">Leave an easy starting point for next time <span class="muted small">Optional</span></label><textarea id="closure-cue" maxlength="150" placeholder="For example: open page 4 and start with the first line of the example.">${esc(ended.cueDraft||'')}</textarea><span class="field-hint">No need to do it now. This just makes next time easier.</span></div><div class="modal-actions"><button class="secondary" id="closure-direct">End without saving</button><button class="primary" id="closure-save">Save & finish</button></div><div class="care-kind-note">The next session will not start automatically. You can rest now.</div></div>`,()=>{
    $('#closure-cue').oninput=e=>{ended.cueDraft=e.target.value;save()};
    const finish=(saveCue)=>{const done=$('#closure-task-done')?.checked;const cue=$('#closure-cue').value.trim();if(saveCue&&cue)state.nextCue=cue;state.closure=null;save();closeModal();render();if(done&&task){const current=Object.entries(state.days).find(([key,d])=>d.tasks.some(x=>x.id===task.id&&!x.done));if(current)completeTask(task.id,current[0])}else toast(saveCue&&cue?'Your next starting point is saved. You can rest now.':'This session is finished. You can do something else now.')};
    $('#closure-direct').onclick=()=>finish(false);$('#closure-save').onclick=()=>finish(true);
  });
}
function initCare(){
  if(typeof state.nextCue!=='string')state.nextCue='';
  ensureCareDay(day());
  if(day().careDraft)day().careDraft.step=0;
  openCheckin();
}
function validateCareImport(x){
  if(x.nextCue!==undefined&&typeof x.nextCue!=='string')return false;
  for(const d of Object.values(x.days)){
    if(d.joy!==undefined&&typeof d.joy!=='string')return false;
    if(d.gratitude!==undefined&&typeof d.gratitude!=='string')return false;
    if(d.doneNotes!==undefined&&(!Array.isArray(d.doneNotes)||!d.doneNotes.every(n=>n&&typeof n.id==='string'&&typeof n.text==='string'&&Number.isFinite(n.at))))return false;
    if(d.checkins!==undefined&&(!Array.isArray(d.checkins)||!d.checkins.every(c=>c&&typeof c.id==='string'&&Number.isFinite(c.at)&&typeof c.mood==='string'&&typeof c.note==='string'&&typeof c.need==='string'&&typeof c.joy==='string')))return false;
    if(d.careDraft&&(!['mood','note','need','joy'].every(k=>typeof d.careDraft[k]==='string')||!Number.isInteger(d.careDraft.step)||d.careDraft.step<0||d.careDraft.step>2))return false;
  }
  const c=x.closure;
  if(c&&(!['focus','break'].includes(c.mode)||!Number.isFinite(c.duration)||c.duration<=0||!Number.isFinite(c.remaining)||c.remaining<0||c.remaining>c.duration||typeof c.dayKey!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(c.dayKey)||(c.cueDraft!==undefined&&typeof c.cueDraft!=='string')))return false;
  return true;
}
