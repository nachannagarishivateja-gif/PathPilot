/* PathPilot - Career OS. Data lives in data/careers.json */
let INT,STAGES,C;
const KO={Explore:0,Learn:1,Build:2,Participate:3,Present:4};
let st=null,user=null,authMode='login',resetArm=false,ob={stage:'',ints:[],hrs:6,name:''},tab='home',ofilter='all';
function load(){try{return JSON.parse(localStorage.getItem(skey())||'null')}catch(e){return null}}
function save(){if(!user||!st)return;try{localStorage.setItem(skey(),JSON.stringify(st))}catch(e){}}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);
function match(ints){return C.map(c=>{const raw=ints.reduce((a,i)=>a+(c.t[i]||0),0)/(3*Math.max(ints.length,1));return{c,p:Math.min(98,Math.round(30+70*raw))}}).sort((a,b)=>b.p-a.p)}
function roadmap(c,stage){
 const n=stage==='school'?[2,1,1]:stage==='inter'?[3,1,2]:[5,3,3];
 const ex=stage==='school'?['Talk to 2 people working as a '+c.n,'Choose your stream path: '+c.deg,'Try a free 1-hour intro to "'+c.sk[0]+'"']
  :stage==='inter'?['Shortlist 5 colleges/degrees: '+c.deg,'Plan entrance exams & deadlines','Watch 3 day-in-the-life videos of a '+c.n]
  :['Pick a specialisation inside '+c.n,'Map skill gaps against 3 real job descriptions'];
 const pr=stage==='school'?['Create a simple profile of your interests & goals','Start a "learning log" notebook']
  :stage==='inter'?['Create a GitHub/Behance/LinkedIn starter profile','Write a one-page goals statement']
  :['Build a one-page resume & polish LinkedIn','Publish projects with README on GitHub/portfolio','Do 3 mock interviews','Apply to 10 roles and track each response'];
 const ph=[['Explore & decide','Explore',ex],['Learn the skills','Learn',c.sk.slice(0,n[0]).map(s=>'Learn: '+s)],['Build proof of work','Build',c.pr.slice(0,n[1]).map(s=>'Build: '+s)],['Take part & get noticed','Participate',c.op.slice(0,n[2])],['Present yourself','Present',pr]];
 return ph.map((p,pi)=>({t:p[0],items:p[2].map((x,i)=>({id:c.id+':'+stage+':'+pi+':'+i,txt:x,kind:p[1],hrs:p[1]==='Learn'?4:p[1]==='Build'?5:2}))}));
}
const flat=()=>roadmap(cur(),st.stage).flatMap(p=>p.items);
const cur=()=>C.find(c=>c.id===st.career);
function mkWeek(){
 const left=flat().filter(i=>!st.done[i.id]).sort((a,b)=>KO[a.kind]-KO[b.kind]);
 const budget=st.hrs;let used=0,pick=[];
 const cycle=['Learn','Build','Explore','Participate','Present','Learn'];
 for(const k of cycle){const it=left.find(i=>i.kind===k&&!pick.includes(i.id));if(it&&(used+it.hrs<=budget||!pick.length)){pick.push(it.id);used+=it.hrs}}
 if(!pick.length&&left[0])pick.push(left[0].id);
 st.week={n:(st.week?st.week.n:0)+1,ids:pick};save();
}
function stats(){const all=flat(),d=all.filter(i=>st.done[i.id]).length;const w=st.week.ids.map(id=>all.find(i=>i.id===id)).filter(Boolean);const wd=w.filter(i=>st.done[i.id]).length;return{all,d,pct:all.length?Math.round(100*d/all.length):0,w,wd}}
function agent(s){
 if(s.d===s.all.length)return '🎉 You finished every milestone on this roadmap. Time to go deeper: pick a stretch goal or an alternative career path.';
 if(!s.w.length)return 'Generate a fresh plan and I will line up your next steps.';
 if(s.wd===s.w.length)return '✅ Week cleared! Great consistency. Start next week\'s plan whenever you are ready — you decide the pace.';
 if(s.wd===0)return 'Start with the first task today — even 30 focused minutes counts. Small, steady steps beat big bursts.';
 const next=s.w.find(i=>!st.done[i.id]);return '🔥 '+s.wd+' of '+s.w.length+' done. Next up: "'+next.txt+'".';
}
function vOnboard(){
 const ok=ob.stage&&ob.ints.length>0;
 return '<div class="card grad"><h1>🧭 PathPilot</h1><p style="margin:0">Your personal AI career companion. Tell me a little about you and I will build your roadmap, plan your week and keep you on track.</p></div>'+
 '<div class="card"><h3>1. Your name (optional)</h3><input type="text" id="nm" maxlength="30" placeholder="e.g. Asha" value="'+esc(ob.name)+'"></div>'+
 '<div class="card"><h3>2. Where are you now?</h3><div class="chips">'+Object.entries(STAGES).map(([k,v])=>'<button class="chip '+(ob.stage===k?'on':'')+'" data-a="stage" data-v="'+k+'">'+v+'</button>').join('')+'</div></div>'+
 '<div class="card"><h3>3. What excites you? <span class="mu">(pick 1–4)</span></h3><div class="chips">'+Object.entries(INT).map(([k,v])=>'<button class="chip '+(ob.ints.includes(k)?'on':'')+'" data-a="int" data-v="'+k+'">'+v+'</button>').join('')+'</div></div>'+
 '<div class="card"><h3>4. Hours per week you can give</h3><div class="chips">'+[3,6,10].map(h=>'<button class="chip '+(ob.hrs===h?'on':'')+'" data-a="hrs" data-v="'+h+'">'+h+' hrs</button>').join('')+'</div></div>'+
 '<button class="btn" data-a="go" '+(ok?'':'disabled')+'>Find my path →</button>';
}
function vDiscover(){
 const m=match(st.ints);
 return '<h2>Careers that fit you</h2><p class="mu">Ranked from your interests. You stay in control — switch any time.</p>'+
 '<div class="grid">'+m.map((x,i)=>{const c=x.c,on=c.id===st.career;return '<div class="card" style="margin:0;'+(on?'border-color:var(--ac);box-shadow:0 0 0 2px var(--ac)':'')+'"><div class="row"><h3>'+c.e+' '+c.n+'</h3><span class="pct">'+x.p+'%</span></div><p class="mu" style="margin:0 0 8px">'+c.d+'</p><div class="mu" style="margin-bottom:8px"><b>Path:</b> '+c.deg+'</div><div class="chips" style="margin-bottom:10px">'+c.sk.slice(0,3).map(s=>'<span class="tag">'+s+'</span>').join('')+'</div>'+(on?'<span class="tag" style="background:var(--ac);color:#fff">Your current goal</span>':'<button class="btn sec" data-a="pick" data-v="'+c.id+'">'+(i===0?'Choose top match':'Choose this')+'</button>')+'</div>'}).join('')+'</div>';
}
function vWeek(){
 const s=stats(),c=cur();
 return '<div class="card grad"><div class="mu">Goal</div><h2 style="margin:0">'+c.e+' '+c.n+'</h2><div style="margin:10px 0 6px">Roadmap progress: <b>'+s.pct+'%</b> ('+s.d+'/'+s.all.length+')</div><div class="bar" style="background:#ffffff40"><i style="width:'+s.pct+'%;background:#fff"></i></div></div>'+
 '<div class="card"><h3>🤖 Your career agent says</h3><p style="margin:0">'+agent(s)+'</p></div>'+
 '<div class="card"><div class="row"><h3>Week '+st.week.n+' action plan <span class="mu">(~'+st.hrs+' hrs)</span></h3><button class="btn sec" data-a="newweek">New plan</button></div>'+
 (s.w.length?s.w.map(i=>'<div class="task '+(st.done[i.id]?'done':'')+'"><input type="checkbox" data-a="tick" data-v="'+i.id+'" '+(st.done[i.id]?'checked':'')+'><div style="flex:1"><span>'+esc(i.txt)+'</span><div class="mu">~'+i.hrs+' hrs</div></div><span class="tag">'+i.kind+'</span>'+(st.done[i.id]?'':'<button class="link" data-a="swap" data-v="'+i.id+'">swap</button>')+'</div>').join(''):'<p class="mu">Nothing planned. Tap "New plan".</p>')+'</div>';
}
function vRoadmap(){
 const s=stats();
 return '<h2>Roadmap to '+cur().n+'</h2><p class="mu">Tailored to: '+STAGES[st.stage]+'. Tick milestones as you finish them.</p>'+
 roadmap(cur(),st.stage).map(p=>{const dn=p.items.filter(i=>st.done[i.id]).length;return '<div class="card"><div class="row"><h3>'+p.t+'</h3><span class="mu">'+dn+'/'+p.items.length+'</span></div><div class="bar" style="margin-bottom:6px"><i style="width:'+(100*dn/p.items.length)+'%"></i></div>'+p.items.map(i=>'<label class="task '+(st.done[i.id]?'done':'')+'"><input type="checkbox" data-a="tick" data-v="'+i.id+'" '+(st.done[i.id]?'checked':'')+'><span style="flex:1">'+esc(i.txt)+'</span></label>').join('')+'</div>'}).join('');
}
function vOpps(){
 const c=cur(),types=['all','hackathon','internship','scholarship'];
 const sugg=[['hackathon','Hackathons & buildathons','Teams build a prototype in 24–48 hours. Great for projects and peers.'],['internship','Internships & live projects','Real experience. Tailor your resume per role.'],['scholarship','Scholarships & fellowships','Check eligibility and documents early.']].filter(x=>ofilter==='all'||x[0]===ofilter);
 const list=(st.apps||[]).slice().sort((a,b)=>a.d.localeCompare(b.d));
 return '<h2>Opportunities & deadlines</h2><p class="mu">Recommended for a future '+c.n+':</p><div class="chips">'+c.op.map(o=>'<span class="tag">'+o+'</span>').join('')+'</div>'+
 '<div class="chips" style="margin-top:12px">'+types.map(t=>'<button class="chip '+(ofilter===t?'on':'')+'" data-a="of" data-v="'+t+'">'+t[0].toUpperCase()+t.slice(1)+'</button>').join('')+'</div>'+
 sugg.map(x=>'<div class="card"><h3>'+x[1]+'</h3><div class="mu">'+x[2]+'</div></div>').join('')+
 '<div class="card"><h3>⏰ My tracker</h3><div class="grid" style="grid-template-columns:2fr 1fr auto;gap:8px;align-items:center"><input type="text" id="an" maxlength="60" placeholder="e.g. Smart India Hackathon"><input type="date" id="ad"><button class="btn" data-a="addapp">Add</button></div>'+
 (list.length?list.map(a=>{const dl=Math.ceil((new Date(a.d+'T00:00:00')-new Date().setHours(0,0,0,0))/864e5);return '<div class="task"><div style="flex:1"><b>'+esc(a.n)+'</b><div class="mu">'+a.d+'</div></div><span class="'+(dl<=7&&dl>=0?'urg':'mu')+'">'+(dl<0?'passed':dl===0?'today!':dl+' days left')+'</span><button class="link" data-a="delapp" data-v="'+a.id+'">remove</button></div>'}).join(''):'<p class="mu">No deadlines yet — add the first one.</p>')+'</div>';
}
function render(){
 const el=$('app');
 if(!user){el.innerHTML=vAuth();return}
 if(!st){el.innerHTML=vOnboard();return}
 const v={home:vHome,discover:vDiscover,week:vWeek,roadmap:vRoadmap,skills:vSkills,opps:vOpps}[tab]();
 el.innerHTML=header()+nav()+v;
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,v=b.dataset.v;
 if(a==='login'||a==='signup'||a==='guest'){auth(a);return}
 if(b.type==='checkbox'&&a==='tick'){tick(v,b.checked);return}
 if(a==='stage'){ob.stage=v}
 else if(a==='int'){const i=ob.ints.indexOf(v);if(i>=0)ob.ints.splice(i,1);else if(ob.ints.length<4)ob.ints.push(v)}
 else if(a==='hrs'){ob.hrs=+v}
 else if(a==='go'){const nm=$('nm');ob.name=nm?nm.value.trim():ob.name;const top=match(ob.ints)[0].c.id;st={name:ob.name,stage:ob.stage,ints:ob.ints.slice(),hrs:ob.hrs,career:top,done:{},apps:[],week:null,xp:0,streak:0,skills:{}};mkWeek();tab='home'}
 else if(a==='tab'){tab=v;scrollTo(0,0)}else if(a==='amode'){authMode=v}else if(a==='theme'){toggleTheme()}else if(a==='logout'){logout()}
 else if(a==='pick'){st.career=v;st.done={};mkWeek();tab='week'}
 else if(a==='newweek'){mkWeek()}
 else if(a==='swap'){const all=flat();const it=all.find(i=>i.id===v);const alt=all.find(i=>i.kind===it.kind&&!st.done[i.id]&&!st.week.ids.includes(i.id))||all.find(i=>!st.done[i.id]&&!st.week.ids.includes(i.id));if(alt){st.week.ids[st.week.ids.indexOf(v)]=alt.id;save()}}
 else if(a==='of'){ofilter=v}
 else if(a==='addapp'){const n=$('an').value.trim(),d=$('ad').value;if(!n||!d)return;st.apps=st.apps||[];st.apps.push({id:Date.now().toString(36),n,d});save()}
 else if(a==='delapp'){st.apps=st.apps.filter(x=>x.id!==v);save()}
 else if(a==='reset'){if(!armReset(b))return;try{localStorage.removeItem(skey())}catch(_){}st=null;ob={stage:'',ints:[],hrs:6,name:user.name}}
 if(a==='go'||a==='tab'||a==='pick'||a==='newweek')save();
 if(a==='stage'||a==='int'||a==='hrs'){const nm=$('nm');if(nm)ob.name=nm.value}
 render();
});
/* ---------- auth (demo: accounts live in this browser only) ---------- */
function skey(){return 'pp_state_'+user.email}
function getUsers(){try{return JSON.parse(localStorage.getItem('pp_users')||'{}')}catch(e){return{}}}
async function sha(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
async function auth(a){
 const g=id=>($(id)||{}).value||'',err=m=>{const el=$('aerr');if(el)el.textContent=m};
 if(a==='guest'){setUser('guest@demo','Guest');return}
 const em=g('ae').trim().toLowerCase(),pw=g('ap'),nm=g('an2').trim();
 if(!/^\S+@\S+\.\S+$/.test(em))return err('Enter a valid email address.');
 if(pw.length<6)return err('Password needs at least 6 characters.');
 let h;try{h=await sha(em+':'+pw)}catch(e){return err('Secure login needs https or localhost.')}
 const us=getUsers();
 if(a==='signup'){if(us[em])return err('Account already exists. Please log in.');us[em]={name:nm||em.split('@')[0],h};try{localStorage.setItem('pp_users',JSON.stringify(us))}catch(e){}setUser(em,us[em].name)}
 else{if(!us[em]||us[em].h!==h)return err('Wrong email or password.');setUser(em,us[em].name)}
}
function setUser(em,nm){user={email:em,name:nm};try{localStorage.setItem('pp_session',em)}catch(e){}st=load();ob={stage:'',ints:[],hrs:6,name:nm};tab='home';render()}
function logout(){user=null;st=null;authMode='login';try{localStorage.removeItem('pp_session')}catch(e){}}
function boot(){applyTheme();try{const em=localStorage.getItem('pp_session');if(em){const u=em==='guest@demo'?{name:'Guest'}:getUsers()[em];if(u){user={email:em,name:u.name};st=load()}}}catch(e){}render()}
/* ---------- theme ---------- */
function applyTheme(){try{const t=localStorage.getItem('pp_theme');if(t)document.documentElement.dataset.theme=t}catch(e){}}
function toggleTheme(){const d=document.documentElement,dark=d.dataset.theme?d.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;d.dataset.theme=dark?'light':'dark';try{localStorage.setItem('pp_theme',d.dataset.theme)}catch(e){}}
/* ---------- gamification ---------- */
const day=o=>new Date(Date.now()-o*864e5).toISOString().slice(0,10);
function bump(){if(st.last===day(0))return;st.streak=st.last===day(1)?(st.streak||0)+1:1;st.last=day(0)}
function streak(){return st.last===day(0)||st.last===day(1)?(st.streak||0):0}
function toast(m){const d=document.createElement('div');d.className='toast';d.textContent=m;document.body.appendChild(d);setTimeout(()=>d.remove(),1800)}
function tick(id,on){if(on){st.done[id]=true;st.xp=(st.xp||0)+10;bump();toast('+10 XP ⚡')}else{delete st.done[id];st.xp=Math.max(0,(st.xp||0)-10)}save();render()}
function armReset(b){if(resetArm){resetArm=false;return true}resetArm=true;b.textContent='Tap again to confirm';setTimeout(()=>{resetArm=false;if(b.isConnected)b.textContent='Start over'},3000);return false}
function skillAvg(){const c=cur(),r=(st.skills||{})[st.career]||{};return c.sk.reduce((a,_,i)=>a+(r[i]||0),0)/c.sk.length}
function badges(s){const r=(st.skills||{})[st.career]||{};return[['🌱','First step',s.d>=1],['🔥','3-day streak',streak()>=3],['📚','Halfway there',s.pct>=50],['⏰','Deadline keeper',(st.apps||[]).length>=1],['🎯','Skill mapper',Object.keys(r).length>=3],['🏆','Roadmap done',s.pct===100]]}
/* ---------- views ---------- */
function vAuth(){const su=authMode==='signup',L=(t,i)=>'<label>'+t+i+'</label>';
 return '<div class="auth"><div class="hero"><h1>🧭 PathPilot</h1><p>Your personal career companion. From “which stream?” to your first job, one weekly plan at a time.</p><ul><li>🎯 Career matches from your interests</li><li>🗺️ A roadmap that fits your stage</li><li>🔥 Streaks, XP and badges to keep you going</li><li>📊 Skill-gap tracker and deadline reminders</li></ul></div>'+
 '<div class="card form"><div class="chips seg"><button class="chip '+(!su?'on':'')+'" data-a="amode" data-v="login">Log in</button><button class="chip '+(su?'on':'')+'" data-a="amode" data-v="signup">Sign up</button></div>'+
 (su?L('Name','<input type="text" id="an2" maxlength="30" autocomplete="name">'):'')+L('Email','<input type="email" id="ae" autocomplete="email">')+L('Password','<input type="password" id="ap" autocomplete="'+(su?'new-password':'current-password')+'">')+
 '<div id="aerr" class="err" role="alert"></div><button class="btn wide" data-a="'+(su?'signup':'login')+'">'+(su?'Create account':'Log in')+'</button><div class="or">or</div><button class="btn sec wide" data-a="guest">Try the demo as a guest</button><p class="mu small">Demo build: accounts are stored in this browser only. A production version would use a real auth service.</p></div></div>'}
function header(){const lv=Math.floor((st.xp||0)/100)+1;return '<div class="row top"><div><h1>🧭 PathPilot</h1><div class="mu">'+STAGES[st.stage]+'</div></div><div class="row" style="gap:8px"><span class="tag pill" title="Day streak">🔥 '+streak()+'</span><span class="tag pill" title="Level">⚡ Lv '+lv+'</span><button class="ico" data-a="theme" title="Toggle light/dark" aria-label="Toggle theme">🌓</button><button class="ico av" data-a="logout" title="Log out" aria-label="Log out">'+esc((user.name[0]||'?').toUpperCase())+'</button></div></div>'}
function nav(){return '<nav>'+[['home','🏠 Home'],['week','📅 This week'],['roadmap','🗺️ Roadmap'],['skills','📊 Skills'],['discover','🎯 Careers'],['opps','⏰ Deadlines']].map(t=>'<button class="'+(tab===t[0]?'on':'')+'" data-a="tab" data-v="'+t[0]+'">'+t[1]+'</button>').join('')+'</nav>'}
function vHome(){const s=stats(),c=cur(),sk=skillAvg(),ready=Math.round((s.pct+sk*20)/2),xp=st.xp||0,nx=s.w.find(i=>!st.done[i.id]);
 return '<div class="card grad"><div class="mu">Hi '+esc(user.name)+'</div><h2 style="margin:0 0 4px">'+c.e+' Becoming a '+c.n+'</h2><div style="margin:12px 0 6px">Career readiness <b>'+ready+'%</b></div><div class="bar" style="background:#ffffff40"><i style="width:'+ready+'%;background:#fff"></i></div></div>'+
 '<div class="stats">'+[['🔥',streak(),'day streak'],['⚡',xp,'XP · level '+(Math.floor(xp/100)+1)],['🗺️',s.pct+'%','roadmap'],['📊',Math.round(sk*20)+'%','skills']].map(x=>'<div class="card stat"><div>'+x[0]+'</div><div class="sv">'+x[1]+'</div><div class="mu">'+x[2]+'</div></div>').join('')+'</div>'+
 '<div class="card"><h3>🎯 Today’s focus</h3>'+(nx?'<div class="task"><input type="checkbox" data-a="tick" data-v="'+nx.id+'"><div style="flex:1"><span>'+esc(nx.txt)+'</span><div class="mu">~'+nx.hrs+' hrs · '+nx.kind+'</div></div></div>':'<p class="mu" style="margin:0">All planned tasks are done. Open “This week” for a fresh plan.</p>')+'<button class="btn sec" data-a="tab" data-v="week" style="margin-top:8px">Open weekly plan</button></div>'+
 '<div class="card"><h3>🏅 Badges</h3><div class="badges">'+badges(s).map(b=>'<div class="badge'+(b[2]?'':' lock')+'"><span>'+b[0]+'</span><small>'+b[1]+'</small></div>').join('')+'</div></div>'+
 '<div style="text-align:center;margin:16px 0"><button class="link" data-a="reset">Start over</button></div>'}
function vSkills(){const c=cur(),r=(st.skills||{})[st.career]||{},low=c.sk.map((s,i)=>[s,r[i]||0]).sort((a,b)=>a[1]-b[1])[0];
 return '<h2>Skill-gap tracker</h2><p class="mu">Rate yourself honestly: 0 = never tried, 5 = confident. The target is 4.</p><div class="card"><div class="row"><h3>Skill readiness</h3><span class="pct">'+Math.round(skillAvg()*20)+'%</span></div><div class="bar"><i style="width:'+skillAvg()*20+'%"></i></div></div>'+
 '<div class="card">'+c.sk.map((s,i)=>{const v=r[i]||0;return '<div class="skl"><div class="row"><span>'+esc(s)+'</span><span>'+(v<4?'<span class="tag">gap '+(4-v)+'</span> ':'<span class="tag ok">on target</span> ')+'<b>'+v+'/5</b></span></div><input type="range" min="0" max="5" step="1" value="'+v+'" data-a="skill" data-v="'+i+'" aria-label="'+esc(s)+'"></div>'}).join('')+'</div>'+
 (low[1]<4?'<div class="card"><h3>💡 Focus next</h3><p style="margin:0">Your biggest gap is <b>'+esc(low[0])+'</b>. Put it first in this week’s plan.</p></div>':'<div class="card"><h3>🌟 Strong foundation</h3><p style="margin:0">Every skill is on target. Move on to projects and applications.</p></div>')}
/* ---------- events for sliders ---------- */
document.addEventListener('input',e=>{const t=e.target;if(t.dataset&&t.dataset.a==='skill'){const b=t.parentNode.querySelector('b');if(b)b.textContent=t.value+'/5'}});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.a==='skill'){st.skills=st.skills||{};(st.skills[st.career]=st.skills[st.career]||{})[t.dataset.v]=+t.value;save();render()}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&!user&&e.target.matches&&e.target.matches('input')){const b=document.querySelector('.form .btn:not(.sec)');if(b)b.click()}});
fetch('data/careers.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{INT=d.interests;STAGES=d.stages;C=d.careers;boot()}).catch(()=>{$('app').innerHTML='<div class="card"><h3>Could not load career data</h3><p class="mu">Run the app through a web server (npm start) instead of opening the file directly.</p></div>'});
