/* Report a bug (Settings → About, and the guide), like StageQ's. The person sees exactly what goes, and nothing goes until they press Send.
   The plot, its contacts, photos and gear are never part of it. Sending is in web.js, so the one-file copy can only copy the report. */
const LS_REPORTS='msp.stagem.reports.v1',LS_REPORT_ID='msp.stagem.report-id.v1',REPORT_MAX=20000;
const bugLog=[],bug={what:'',contact:'',details:true};let bugAt=0,bugBusy=false;
/* Recent errors, kept in memory only. A message can quote what was being read, such as a line of a plot, so quoted text is left out. */
function noteError(e){const m=String(e&&e.message||e||'').replace(/"[\s\S]*"/g,'"…"').replace(/\s+/g,' ').slice(0,200),at=/:(\d+:\d+)\)?\s*$/m.exec(e&&e.stack||'');if(!m)return;
  const t=(e&&e.name&&!m.startsWith(e.name)?e.name+': ':'')+m+(at?` (at ${at[1]})`:''),last=bugLog[bugLog.length-1];if(last&&last.t===t){last.n++;return;}
  bugLog.push({t,n:1,at:new Date().toISOString().slice(11,19)});if(bugLog.length>20)bugLog.shift();}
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
/* Reports written with no internet go when there is some. The inbox knows a report by its ID, so sending one twice saves it once. */
async function sendWaiting(){if(!WEB||bugBusy||!waitingReports().length)return;bugBusy=true;let sent=0;
  try{for(const r of waitingReports()){const a=await WEB.sendReport(r);if(!a.ok)break;keepReports(waitingReports().filter(x=>x.id!==r.id));sent++;}}finally{bugBusy=false;}
  if(sent)toast(sent===1?'Your bug report has been sent. Thank you!':`Your ${sent} bug reports have been sent. Thank you!`);showWaiting();}
function showWaiting(){const w=$('#bugWait');if(!w)return;const n=waitingReports().length;w.hidden=!n;
  w.innerHTML=n?`${n===1?'A report is':n+' reports are'} waiting for an internet connection. <button class="btn" type="button" data-w="send">Send now</button> <button class="btn" type="button" data-w="drop">Delete</button>`:'';}
function openReport(){
  openModal('Report a bug',`<p class="note">This sends the details below to MSP. Nothing is sent until you press Send, and you can see exactly what goes. Your plot, contacts, photos and gear are not included. A random ID goes with it, to limit how many reports one browser can send.</p>
<p class="note" id="bugWait" hidden></p>
<div class="field"><label for="bugWhat">What happened, and what were you doing?</label><textarea id="bugWhat" rows="4" maxlength="2000" placeholder="For example: I dragged a wedge in the 3D model and it jumped to the back wall."></textarea></div>
<div class="field"><label for="bugContact">Your email or phone (optional, if you’d like a reply)</label><input type="text" id="bugContact" maxlength="200" placeholder="Leave blank to stay anonymous"></div>
<label class="check"><input type="checkbox" id="bugDetails"> <span>Include technical details (window size, view, number of items, recent errors)</span></label>
<div class="lbl" id="bugWill">The report will contain:</div><pre id="bugPreview" tabindex="0" aria-labelledby="bugWill"></pre>
<div class="group">${WEB?'<button class="btn primary" type="button" id="bugSend">Send report</button>':''}<button class="btn" type="button" id="bugCopy">Copy report</button></div>
<p class="note" id="bugMsg" role="status">${WEB?'':'This one-file copy can’t send reports. Use Copy report and send it to MSP another way.'}</p>`);
  const what=$('#bugWhat'),contact=$('#bugContact'),det=$('#bugDetails'),say=t=>{const m=$('#bugMsg');if(m)m.textContent=t;},show=()=>{bug.what=what.value;bug.contact=contact.value;bug.details=det.checked;$('#bugPreview').textContent=reportText();};
  what.value=bug.what;contact.value=bug.contact;det.checked=bug.details;what.oninput=contact.oninput=det.onchange=show;show();showWaiting();what.focus();
  $('#bugWait').onclick=e=>{const b=e.target.closest('[data-w]');if(!b)return;if(b.dataset.w==='drop'){keepReports([]);showWaiting();}else{b.disabled=true;sendWaiting().then(()=>{showWaiting();if(waitingReports().length)say('Still not sent. Check the internet connection.');});}};
  $('#bugCopy').onclick=async()=>{show();try{await navigator.clipboard.writeText(reportText());say('Copied.');}catch(e){getSelection().selectAllChildren($('#bugPreview'));say('Your browser blocked copying. The report is selected, so copy it by hand.');}};
  if(WEB)$('#bugSend').onclick=async()=>{show();const btn=$('#bugSend');
    if(!bug.what.trim()){say('Please say what happened first.');what.focus();return;}
    if(Date.now()-bugAt<15000){say('Just sent one. Wait a few seconds before sending another.');return;}
    const r={id:crypto.randomUUID(),install:reportInstall(),version:VERSION+(BETA?' beta':''),device:thisDevice(),what:bug.what.trim(),contact:bug.contact.trim(),report:reportText()};
    // What was shown is what goes, so nothing can be changed while it is on its way.
    const lock=on=>{for(const el of [btn,what,contact,det])el.disabled=on;};lock(true);say('Sending…');const a=await WEB.sendReport(r);lock(false);
    const done=t=>{if(a.ok)bugAt=Date.now();bug.what='';if(btn.isConnected)closeModal();toast(t);};
    if(a.ok)return done('Bug report sent. Thank you!');
    if(a.said)return say(`Not sent: ${a.said}. You can try again later, or use Copy report.`);
    const w=waitingReports();if(w.length<5&&keepReports([...w,r]))return done('No connection. StageM will send your report when there is one.');
    say('Not sent: could not reach the bug inbox, and there is no room to keep the report. Use Copy report.');};}
if(WEB){window.addEventListener('online',()=>sendWaiting());setTimeout(sendWaiting,6000);}
