const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const RealDate = Date;
const path = require('node:path');
const root = path.resolve(__dirname, '..');
for (const name of ['index.html', 'app.js', 'care.js', 'styles.css']) {
  const text = fs.readFileSync(path.join(root, name), 'utf8');
  assert.equal(/[\u3400-\u9fff]/u.test(text), false, `${name}: untranslated source text`);
}
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assert.match(html, /<html lang="en">/);
assert.match(html, /Tiny Spark/);
for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  const asset = match[1];
  assert.equal(/^https?:/i.test(asset), false, `Unexpected remote asset: ${asset}`);
  if (!asset.startsWith('#') && !asset.startsWith('data:')) {
    assert.ok(fs.existsSync(path.join(root, asset)), `Missing local asset: ${asset}`);
  }
}
assert.equal(/@import|url\(\s*["']?https?:/i.test(fs.readFileSync(path.join(root, 'styles.css'), 'utf8')), false);
let now = new RealDate('2026-11-19T12:00:00-06:00').getTime();
class ClockDate extends RealDate { constructor(...args){super(...(args.length?args:[now]))} static now(){return now} }
const stub={open:false,addEventListener(){},setAttribute(){},classList:{toggle(){},add(){},remove(){}},close(){this.open=false},showModal(){this.open=true}};
const local={};const elements={};
const sandbox={Date:ClockDate,console,assert,structuredClone,crypto:require('node:crypto').webcrypto,localStorage:{getItem:k=>local[k]||null,setItem:(k,v)=>local[k]=v},document:{querySelector:q=>(elements[q]??={...stub,value:'',checked:false,style:{}}),querySelectorAll:()=>[],addEventListener(){},body:{classList:{toggle(){}}}},window:{addEventListener(){}},location:{hash:''},setInterval(){},setTimeout(){},clearTimeout(){},advance:seconds=>now+=seconds*1000};
vm.createContext(sandbox);
let source=fs.readFileSync(__dirname+'/../app.js','utf8');
source=source.replace('hydrateIcons();applyPreferences();navigate();if(storageFailed)showStorageError();initCare();','');
vm.runInContext(fs.readFileSync(__dirname+'/../care.js','utf8'),sandbox);
vm.runInContext(source,sandbox);
vm.runInContext(`
render=()=>{};updateTimerDisplay=()=>{};showSessionDone=()=>{};toast=()=>{};openModal=()=>{};
function reset(){today=dateKey();careDayKey=null;state=structuredClone(defaults);ensureDay();state.settings.sound=false}
reset();makeTimer(2);startTimer();advance(30);toggleTimer();assert.equal(state.timer.remaining,90);advance(600);assert.equal(remaining(),90);toggleTimer();advance(90);finishTimer();assert.equal(day().focusSeconds,120);settleFocus();assert.equal(day().focusSeconds,120);
reset();makeTimer(2);startTimer();advance(45);settleFocus();assert.equal(day().focusSeconds,45);settleFocus();assert.equal(day().focusSeconds,45);
reset();makeTimer(2);startTimer();advance(120);toggleTimer();assert.equal(day().focusSeconds,120);assert.equal(state.timer.running,false);startTimer();advance(120);finishTimer();assert.equal(day().focusSeconds,240);
reset();makeTimer(2);startTimer();advance(1000);finishTimer();assert.equal(day().focusSeconds,120);
reset();makeTimer(10,'break');startTimer();advance(600);finishTimer();assert.equal(day().focusSeconds,0);
reset();const task=addTask('Read the first paragraph',2);makeTimer(2,'focus',task.id);startTimer();advance(35);completeTask(task.id);completeTask(task.id);assert.equal(totalWins(),1);assert.equal(day().focusSeconds,35);assert.equal(state.timer,null);
day().target=1;makeTimer(2);startTimer();advance(20);performClaim();assert.equal(state.timer,null);assert.equal(day().claimed,true);assert.equal(day().focusSeconds,55);assert.equal(validateImport(state),true);
assert.equal(validateImport({version:1,days:[],journals:[]}),false);
assert.ok(esc('<img src=x onerror=alert(1)>').startsWith('&lt;'));
reset();const carry=addTask('Unfinished small step',2);makeTimer(2,'focus',carry.id);const tomorrow=dateKey(new Date(Date.now()+86400000));ensureDay(tomorrow);assert.equal(day().tasks.length,0);assert.equal(state.days[tomorrow].tasks[0].id,carry.id);assert.equal(state.timer.dayKey,tomorrow);completeTask(carry.id,tomorrow);assert.equal(totalWins(),1);
reset();let capturedSetup;openModal=(content,setup)=>{capturedSetup=setup};
openCheckin();day().careDraft.note='Keep my draft';day().careDraft.step=2;initCare();assert.equal(careStep,0);assert.equal(day().careDraft.note,'Keep my draft');
const checkinDay=today;today=dateKey(new Date(Date.now()+86400000));ensureDay();careStep=1;showCheckin();saveCheckin();assert.equal(state.days[checkinDay].checkins.length,1);assert.equal(day().checkins.length,0);
reset();const closureTask=addTask('Step to wrap up after midnight',2);makeTimer(2,'focus',closureTask.id);startTimer();advance(20);openClosure();assert.equal(state.timer,null);assert.ok(state.closure);capturedSetup();$('#closure-cue').value='Open page 4 next time';$('#closure-cue').oninput({target:$('#closure-cue')});$('#closure-task-done').checked=true;const closureTomorrow=dateKey(new Date(Date.now()+86400000));ensureDay(closureTomorrow);$('#closure-save').onclick();assert.equal(totalWins(),1);assert.equal(state.days[closureTomorrow].tasks[0].done,true);assert.equal(state.nextCue,'Open page 4 next time');assert.equal(day().focusSeconds,20);assert.equal(state.closure,null);
reset();state.closure={cueDraft:'Saved wrap-up draft'};makeTimer(2);assert.equal(state.nextCue,'Saved wrap-up draft');assert.equal(state.closure,null);
reset();addDoneNote('Had a meal');addDoneNote('Had a meal');assert.equal(day().doneNotes.length,1);assert.equal(state.journals.filter(j=>j.type==='done').length,1);assert.equal(validateImport(state),true);const oldBackup=structuredClone(state);for(const d of Object.values(oldBackup.days)){delete d.checkins;delete d.doneNotes;delete d.careDraft;delete d.joy;delete d.gratitude}assert.equal(validateImport(oldBackup),true);const badBackup=structuredClone(state);badBackup.days[today].checkins=[{id:'broken',note:3}];assert.equal(validateImport(badBackup),false);
assert.ok(weekChart().includes('small steps'));
assert.equal(typeof TODO_TEMPLATES.life.items[0],'string');
assert.equal(TODO_TEMPLATES.life.category,'Life');
console.log('PASS: rollover without duplicate completion,  pause/resume, exact expiry, restart, background expiry, rest timer, single completion credit, reward dismissal, backup validation, escaped input');
`,sandbox);
