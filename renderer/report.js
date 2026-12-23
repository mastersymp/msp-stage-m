/* Report a bug (Settings → About, and the guide), like StageQ's. The person sees exactly what goes, and nothing goes until they press Send.
   The plot, its contacts, photos and gear are never part of it. Sending is in web.js, so the one-file copy can only copy the report. */
const LS_REPORTS='msp.stagem.reports.v1',LS_REPORT_ID='msp.stagem.report-id.v1',REPORT_MAX=20000;
const bugLog=[],bug={what:'',contact:'',details:true};let bugAt=0,bugBusy=false,bugNow=null; // bugNow: the report on its way from the form
/* Recent errors, kept in memory only. A message can quote what was being read, such as a line of a plot, so quoted text is left out. */
function noteError(e){const m=String(e&&e.message||e||'').replace(/"[\s\S]*"/g,'"…"').replace(/\s+/g,' ').slice(0,200),at=/:(\d+:\d+)\)?\s*$/m.exec(e&&e.stack||'');if(!m)return;
  const t=(e&&e.name&&!m.startsWith(e.name)?e.name+': ':'')+m+(at?` (at ${at[1]})`:''),last=bugLog[bugLog.length-1];if(last&&last.t===t){last.n++;showReport();return;}
  bugLog.push({t,n:1,at:new Date().toISOString().slice(11,19)});if(bugLog.length>20)bugLog.shift();showReport();}
window.addEventListener('error',e=>noteError(e.error||e.message));window.addEventListener('unhandledrejection',e=>noteError(e.reason));
for(const k of ['error','warn']){const was=console[k].bind(console);console[k]=(...a)=>{const e=a.find(x=>x instanceof Error);if(e)noteError(e);was(...a);};}
function deviceName(ua,touch){const v=(re)=>(re.exec(ua)||[])[1],b=[['Edge',/(?:Edg|EdgA|EdgiOS)\/(\d+)/],['Opera',/OPR\/(\d+)/],['Samsung Internet',/SamsungBrowser\/(\d+)/],['Firefox',/(?:Firefox|FxiOS)\/(\d+)/],['Chrome',/(?:Chrome|CriOS)\/(\d+)/],['Safari',/Version\/([\d.]+).*Safari/]].find(([,re])=>re.test(ua));
  const os=/iPhone|iPod/.test(ua)?'iPhone':/iPad/.test(ua)||(/Macintosh/.test(ua)&&touch>1)?'iPad':/Android/.test(ua)?'Android':/Windows/.test(ua)?'Windows':/CrOS/.test(ua)?'ChromeOS':/Macintosh/.test(ua)?'Mac':/Linux/.test(ua)?'Linux':'Other';
  return `${b?b[0]+' '+v(b[1]):'Other browser'}, ${os}`;}
const thisDevice=()=>deviceName(navigator.userAgent,navigator.maxTouchPoints);
function reportText(){const v=document.querySelector('#viewSeg [aria-pressed=true]'),L=['What happened:',bug.what.trim()||'(please describe what happened and what you were doing)','','---',`MSP StageM ${VERSION}${BETA?' beta':''}`,`Browser and device: ${thisDevice()}`];
  if(bug.details){L.push(`Opened as: ${WEB?WEB.installed?'installed app':'browser tab':'one-file copy'}`,`Window: ${innerWidth} × ${innerHeight}, scale ${Math.round(devicePixelRatio*100)/100}`,`View: ${v?v.textContent:'?'}, ${plot.items.length} item${plot.items.length===1?'':'s'}`);if(draftFull)L.push('Browser storage: full');if(v3fail)L.push('3D: could not start');}
  if(bug.contact.trim())L.push('Reply to: '+bug.contact.trim());
  if(bug.details&&bugLog.length)L.push('','Recent errors:',...bugLog.map(e=>`${e.at} ${e.t}${e.n>1?` ×${e.n}`:''}`));
  return L.join('\n').slice(0,REPORT_MAX);}
const waitingReports=()=>{try{const a=JSON.parse(lsGet(LS_REPORTS)||'[]');return Array.isArray(a)?a.filter(r=>r&&r.id&&r.what):[];}catch(e){return [];}};
const keepReports=a=>a.length?lsSet(LS_REPORTS,JSON.stringify(a)):(lsDel(LS_REPORTS),true);
/* A random ID, so the inbox can limit how many reports one browser sends. Made with the first report. */
function reportInstall(){let id=lsGet(LS_REPORT_ID);if(!id){id=crypto.randomUUID();lsSet(LS_REPORT_ID,id);}return id;}
const dropReport=id=>keepReports(waitingReports().filter(r=>r.id!==id));
const reportsLeft=()=>waitingReports().filter(r=>!bugNow||r.id!==bugNow.id);
/* The preview follows what is typed, the window and new errors, and Send sends the preview, so nothing goes that wasn't on the screen. */
function showReport(){const p=$('#bugPreview');if(p&&!bugNow)p.textContent=reportText();}
window.addEventListener('resize',showReport);
const noAnswer=a=>a.offline?'There is no internet connection':'The bug inbox didn’t answer';
/* Kept reports go when they can. The inbox knows a report by its ID, so sending one twice saves it once. One it turns down doesn't hold up the rest. */
async function sendWaiting(){const out={sent:0,why:''};if(!WEB||bugBusy)return out;bugBusy=true;
  try{for(const {said,...r} of reportsLeft()){if(!waitingReports().some(x=>x.id===r.id))continue; // deleted, or sent from another tab, in the meantime
    const a=await WEB.sendReport(r);
    if(a.ok){dropReport(r.id);out.sent++;}else if(a.said){out.why='The bug inbox said: '+a.said;keepReports(waitingReports().map(x=>x.id===r.id?{...x,said:a.said}:x));}else{out.why=noAnswer(a);break;}}}finally{bugBusy=false;}
  if(out.sent)toast(out.sent===1?'Your bug report has been sent. Thank you!':`Your ${out.sent} bug reports have been sent. Thank you!`);showWaiting();return out;}
function showWaiting(){const w=$('#bugWait');if(!w)return;const L=reportsLeft(),n=L.length,said=(L.find(r=>r.said)||{}).said;w.hidden=!n;
  w.innerHTML=n?`${n===1?'A report is':n+' reports are'} waiting to be sent${said?` (the bug inbox said: ${esc(said)})`:''}. StageM keeps trying. <button class="btn" type="button" data-w="send">Send now</button> <button class="btn" type="button" data-w="drop">Delete</button>`:'';}
const bugSay=t=>{const m=$('#bugMsg');if(m)m.textContent=t;};
function lockReport(){for(const k of ['bugSend','bugWhat','bugContact','bugDetails']){const el=$('#'+k);if(el)el.disabled=!!bugNow;}if(bugNow){$('#bugPreview').textContent=bugNow.report;bugSay('Sending…');}}
async function sendReport(){
  if(bugNow)return;if(!bug.what.trim()){bugSay('Please say what happened first.');$('#bugWhat').focus();return;}
  if(Date.now()-bugAt<15000){bugSay('Just sent one. Wait a few seconds before sending another.');return;}
  const r={id:crypto.randomUUID(),install:reportInstall(),version:VERSION+(BETA?' beta':''),device:thisDevice(),what:bug.what.trim(),contact:bug.contact.trim(),report:$('#bugPreview').textContent};
  // Kept first, so closing the tab while it is on its way doesn't lose it. The form may be closed, or closed and opened again, before the answer comes.
  const w=waitingReports(),kept=w.length<5&&keepReports([...w,r]);bugNow=r;lockReport();
  const a=await WEB.sendReport(r);bugNow=null;const open=!!$('#bugSend');
  const done=()=>{bug.what='';if(open)closeModal();},again=t=>{if(open){lockReport();showReport();showWaiting();bugSay(t+' You can try again later, or use Copy report.');}else banner(`<b>Bug report not sent</b> ${esc(t)}`,[{label:'Open it',primary:true,run:openReport},{label:'Close'}]);};
  if(a.ok){dropReport(r.id);bugAt=Date.now();done();toast('Bug report sent. Thank you!');return;}
  const why=a.said?`The bug inbox said: ${a.said}.`:noAnswer(a)+'.';
  if(kept&&(!open||!a.said)){if(a.said)keepReports(waitingReports().map(x=>x.id===r.id?{...x,said:a.said}:x));done();banner(`<b>Bug report not sent yet</b> ${esc(why)} StageM has kept it and will try again.`,[{label:'OK'}]);return;}
  dropReport(r.id);again(`Not sent. ${why}`);}
function openReport(){
  openModal('Report a bug',`<p class="note">This sends the details below to MSP. Nothing is sent until you press Send, and you can see exactly what goes. Your plot, contacts, photos and gear are not included. A random ID goes with it, to limit how many reports one browser can send.</p>
<p class="note" id="bugWait" hidden></p>
<div class="field"><label for="bugWhat">What happened, and what were you doing?</label><textarea id="bugWhat" rows="4" maxlength="2000" placeholder="For example: I dragged a wedge in the 3D model and it jumped to the back wall."></textarea></div>
<div class="field"><label for="bugContact">Your email or phone (optional, if you’d like a reply)</label><input type="text" id="bugContact" maxlength="200" placeholder="Leave blank to stay anonymous"></div>
<label class="check"><input type="checkbox" id="bugDetails"> <span>Include technical details (window size, view, number of items, recent errors)</span></label>
<div class="lbl" id="bugWill">The report will contain:</div><pre id="bugPreview" tabindex="0" aria-labelledby="bugWill"></pre>
<div class="group">${WEB?'<button class="btn primary" type="button" id="bugSend">Send report</button>':''}<button class="btn" type="button" id="bugCopy">Copy report</button></div>
<p class="note" id="bugMsg" role="status">${WEB?'':'This one-file copy can’t send reports. Use Copy report and send it to MSP another way.'}</p>`);
  const what=$('#bugWhat'),contact=$('#bugContact'),det=$('#bugDetails');
  what.value=bug.what;contact.value=bug.contact;det.checked=bug.details;what.oninput=contact.oninput=det.onchange=()=>{bug.what=what.value;bug.contact=contact.value;bug.details=det.checked;showReport();};
  showReport();lockReport();showWaiting();what.focus();
  $('#bugWait').onclick=async e=>{const b=e.target.closest('[data-w]');if(!b)return;if(b.dataset.w==='drop'){for(const r of reportsLeft())dropReport(r.id);showWaiting();return;}b.disabled=true;const {why}=await sendWaiting();showWaiting();if(why&&!bugNow)bugSay(`Still not sent. ${why}.`);};
  $('#bugCopy').onclick=async()=>{const p=$('#bugPreview');try{await navigator.clipboard.writeText(p.textContent);bugSay('Copied.');}catch(e){getSelection().selectAllChildren(p);bugSay('Your browser blocked copying. The report is selected, so copy it by hand.');}};
  if(WEB)$('#bugSend').onclick=sendReport;}
if(WEB){window.addEventListener('online',sendWaiting);setTimeout(sendWaiting,6000);setInterval(sendWaiting,600000);}
