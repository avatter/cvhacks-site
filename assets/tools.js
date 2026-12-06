/* CV HACKS free tools. Everything runs in the browser. Nothing is sent or stored. */
(function(){
'use strict';
var VERBS=new Set('accelerated,achieved,acquired,adapted,addressed,adjusted,administered,advertised,advised,advocated,aided,allocated,analyzed,answered,anticipated,appointed,appraised,approved,arbitrated,arranged,articulated,assessed,assigned,assisted,attained,audited,authored,authorized,automated,balanced,blogged,boosted,branded,built,calculated,calmed,captured,cataloged,categorized,chaired,charted,clarified,classified,closed,coached,coded,collaborated,collected,communicated,compared,compiled,completed,composed,computed,conceptualized,condensed,conducted,conferred,configured,conserved,considered,consolidated,consulted,contacted,contracted,contributed,controlled,converted,conveyed,convinced,cooperated,coordinated,copyedited,corrected,corresponded,counseled,crafted,created,critiqued,cultivated,curated,cut,de-escalated,debated,debugged,decided,decreased,defined,delegated,delighted,demonstrated,deployed,described,designed,detected,determined,developed,diagnosed,digitized,directed,discussed,distributed,documented,drafted,drew,drove,edited,educated,elicited,eliminated,emphasized,empowered,enabled,encouraged,enforced,engaged,engineered,enhanced,enlisted,ensured,established,estimated,evaluated,examined,exceeded,executed,expanded,expedited,experimented,explained,explored,expressed,extracted,facilitated,fact-checked,familiarized,filed,filmed,fixed,focused,forecasted,formulated,fostered,furnished,furthered,gathered,generated,ghostwrote,greeted,grew,guided,handled,headed,headlined,helped,hired,hosted,identified,illustrated,imagined,implemented,improved,incorporated,increased,individualized,influenced,informed,initiated,inspected,inspired,instilled,instituted,instructed,insured,integrated,interacted,interpreted,intervened,interviewed,invented,investigated,involved,joined,judged,landed,launched,lectured,led,listened,localized,located,logged,lowered,maintained,managed,marketed,maximized,measured,mediated,mentored,merged,migrated,minimized,mobilized,modeled,moderated,modernized,monetized,monitored,motivated,narrated,navigated,negotiated,observed,obtained,onboarded,operated,optimized,ordered,organized,originated,outlined,outperformed,overhauled,oversaw,owned,participated,partnered,performed,persuaded,photographed,piloted,pinpointed,pioneered,pitched,planned,podcasted,positioned,prepared,presented,presided,prevented,prioritized,processed,produced,programmed,projected,promoted,proofread,proposed,prospected,prototyped,provided,publicized,published,purchased,rallied,rebuilt,recommended,reconciled,recorded,recovered,recruited,redesigned,reduced,referred,refined,registered,rehabilitated,reinforced,renewed,reorganized,repaired,replaced,reported,rescued,researched,reserved,resolved,responded,restored,restructured,retained,retrieved,revamped,reviewed,revitalized,routed,salvaged,saved,scaled,scheduled,screened,scripted,searched,secured,segmented,served,shaped,shipped,simplified,simulated,sketched,sold,solicited,solved,sourced,specified,spoke,stabilized,standardized,steered,stimulated,storyboarded,streamlined,strengthened,styled,submitted,succeeded,suggested,summarized,supervised,supplied,supported,surpassed,surveyed,synthesized,systematized,targeted,taught,terminated,tested,trained,transcribed,transformed,translated,transmitted,troubleshot,tutored,unified,updated,upgraded,upsold,validated,verified,visualized,volunteered,welcomed,won,wrote'.split(','));
var $=function(s,r){return (r||document).querySelector(s)};
function esc(s){return s.replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function plural(n,a,b){return n+' '+(n===1?a:b)}

/* ---------- 1. Robot-word checker ---------- */
var ROBOT=[
 // [pattern, label, advice, kind]  kind: robot | filler | weak
 ['spearhead(?:ed|ing|s)?','spearheaded','Say what you actually did: led, started, built.','robot'],
 ['leverag(?:ed|ing|e|es)','leveraged','Usually means "used". Say what you used and for what.','robot'],
 ['orchestrat(?:ed|ing|e|es)','orchestrated','Sounds grand, says little. Try "organized", "ran", "coordinated".','robot'],
 ['champion(?:ed|ing|s)?','championed','What did you do, exactly? Name it.','robot'],
 ['synerg(?:y|ies|ized|ize|istic)','synergy','Nobody knows what this means. Name the result.','robot'],
 ['delv(?:e|ed|ing)','delve','Classic chatbot word. Cut it.','robot'],
 ['robust','robust','Chatbot favorite. Be specific instead.','robot'],
 ['seamless(?:ly)?','seamless','Chatbot favorite. What made it smooth? Say that.','robot'],
 ['cutting[- ]edge','cutting-edge','Name the technology instead.','robot'],
 ['best[- ]in[- ]class','best-in-class','Prove it with a number or cut it.','robot'],
 ['game[- ]chang(?:er|ing)','game-changer','Show the change with a number.','robot'],
 ['transformative','transformative','Show what changed instead.','robot'],
 ['innovative','innovative','Everyone says it. Describe the new thing.','robot'],
 ['dynamic','dynamic','Empty adjective. Cut it.','filler'],
 ['passionate','passionate','Everybody is "passionate". Show it with something you did.','filler'],
 ['results[- ]driven','results-driven','Show the results instead of claiming the drive.','filler'],
 ['proven track record','proven track record','Then prove it: one number beats this phrase.','filler'],
 ['fast[- ]paced(?: environment)?','fast-paced environment','Copied from every job ad. Cut it.','filler'],
 ['detail[- ]oriented','detail-oriented','Nobody believes it. Your typo-free résumé proves it.','filler'],
 ['team player','team player','Show a team result instead.','filler'],
 ['hard[- ]?work(?:er|ing)','hardworking','A claim, not proof. Cut it.','filler'],
 ['self[- ]starter','self-starter','Show something you started on your own.','filler'],
 ['go[- ]getter','go-getter','Cut it.','filler'],
 ['highly motivated','highly motivated','Cut it. Your results show the motivation.','filler'],
 ['think(?:ing)? outside the box','think outside the box','Cliché. Describe the unusual idea.','filler'],
 ['strategic thinker','strategic thinker','Show a strategy you made work.','filler'],
 ['thought leader(?:ship)?','thought leader','Let others call you that.','filler'],
 ['excellent communication skills','excellent communication skills','Show where you communicated: talks, writing, clients.','filler'],
 ['hit the ground running','hit the ground running','Cliché. Cut it.','filler'],
 ['wear(?:ing)? many hats','wear many hats','Name the hats.','filler'],
 ['go(?:es)? above and beyond','above and beyond','Show the extra thing you did.','filler'],
 ['in today.s (?:fast[- ]paced |competitive |digital )?(?:world|landscape)','in today’s world','Chatbot opener. Cut it.','robot'],
 ['(?:ever[- ])?evolving landscape','evolving landscape','Chatbot phrase. Cut it.','robot'],
 ['responsible for','responsible for','Describes a duty, not an achievement. Start with an action verb.','weak'],
 ['duties included','duties included','Duties don’t count, results do.','weak'],
 ['helped(?: with)?','helped','Weak. What was your part? Start with that verb.','weak'],
 ['assisted(?: with)?','assisted','Weak. What did you do yourself?','weak'],
 ['worked on','worked on','Vague. Built? Wrote? Launched?','weak'],
 ['tasked with','tasked with','Describes a duty. What came out of it?','weak'],
 ['various','various','Vague. Name them or count them.','weak'],
 ['utiliz(?:e|ed|ing)','utilized','Just say "used".','weak'],
 ['I am writing to (?:express my interest|apply)','“I am writing to…”','They know. Start with something specific instead.','filler'],
 ['(?:thrilled|excited) to apply','“thrilled to apply”','Everybody (and every chatbot) opens like this. Cut it.','robot'],
 ['(?:a )?great fit for (?:your|the) team','“great fit for your team”','Show why with one example instead.','filler'],
 ['please find attached','“please find attached”','Old-fashioned filler. Cut it.','filler'],
 ['at your earliest convenience','“at your earliest convenience”','Sounds stiff. End with one simple, confident sentence.','filler'],
 ['to whom it may concern','“To Whom It May Concern”','Use a name, or “Dear Hiring Team”.','weak'],
 ['references available upon request','references available upon request','Everybody knows that. Cut the line.','weak']
];
var robotRe=ROBOT.map(function(r){return {re:new RegExp('\\b('+r[0]+')\\b','gi'),label:r[1],advice:r[2],kind:r[3]}});

function checkRobot(){
  var text=$('#rw-in').value, out=$('#rw-out');
  if(!text.trim()){out.hidden=true;return}
  var hits=[], counts={};
  robotRe.forEach(function(r,i){var m;r.re.lastIndex=0;while((m=r.re.exec(text))){hits.push({s:m.index,e:m.index+m[0].length,i:i});counts[i]=(counts[i]||0)+1}});
  hits.sort(function(a,b){return a.s-b.s||b.e-a.e});
  var clean=[],last=-1;hits.forEach(function(h){if(h.s>=last){clean.push(h);last=h.e}});
  var html='',pos=0;
  clean.forEach(function(h){var r=robotRe[h.i];html+=esc(text.slice(pos,h.s))+'<mark class="'+r.kind+'" title="'+esc(r.advice)+'">'+esc(text.slice(h.s,h.e))+'</mark>';pos=h.e});
  html+=esc(text.slice(pos));
  // lines: bullets without numbers, first person
  var lines=text.split(/\n/).map(function(l){return l.trim()}).filter(function(l){return l.length>25});
  var noNum=lines.filter(function(l){return !/\d/.test(l)}).length;
  var firstP=(text.match(/\b(I|my|me)\b/g)||[]).length;
  var total=clean.length;
  var verdict= total===0?'Clean. No robot words found.': total<=3?'Almost there. A few words to fix.':'Sounds like a robot. Time to rewrite.';
  var list=Object.keys(counts).map(Number).sort(function(a,b){return counts[b]-counts[a]}).map(function(i){var r=robotRe[i];return '<li><span class="k '+r.kind+'">'+esc(r.label)+'</span>'+(counts[i]>1?' <small>×'+counts[i]+'</small>':'')+'<br><span class="adv">'+esc(r.advice)+'</span></li>'}).join('');
  var extra='', letter=!!$('#rw-in').closest('.letter');
  if(lines.length&&!letter) extra+='<li><span class="k weak">Lines without a number</span> <small>'+noNum+' of '+lines.length+'</small><br><span class="adv">One number beats five fancy words. Add one wherever you can.</span></li>';
  if(firstP>2&&!letter) extra+='<li><span class="k weak">"I" and "my"</span> <small>×'+firstP+'</small><br><span class="adv">Résumés skip the first person. "Grew sales" instead of "I grew sales".</span></li>';
  out.innerHTML='<p class="verdict '+(total===0?'ok':total<=3?'mid':'bad')+'">'+verdict+' <small>'+plural(total,'match','matches')+'</small></p>'+
    '<div class="tool-cols"><div class="marked" tabindex="0" aria-label="Your text with highlights">'+html+'</div><ul class="findings">'+list+extra+'</ul></div>'+
    '<p class="legend"><mark class="robot">Chatbot word</mark> <mark class="filler">Empty claim</mark> <mark class="weak">Weak wording</mark></p>';
  out.hidden=false;
}

/* ---------- 2. Bullet fixer ---------- */
var WEAK_START=/^(responsible for|in charge of|helped|assisted|worked on|tasked with|duties included|participated in|involved in|was|were)\b/i;
function analyzeBullet(t){
  var w=t.trim().replace(/^[-•*]\s*/,''), first=(w.split(/\s+/)[0]||'').toLowerCase().replace(/[^a-z-]/g,'');
  var res=[];
  if(!w) return res;
  if(WEAK_START.test(w)) res.push(['bad','Starts with a duty ("'+esc(w.split(/\s+/).slice(0,2).join(' '))+'"). Start with what you did.']);
  else if(VERBS.has(first)) res.push(['ok','Starts with an action verb: "'+esc(first)+'".']);
  else res.push(['mid','Doesn’t start with an action verb. Try one from the list of 350+ verbs.']);
  if(/\d/.test(w)) res.push(['ok','Has a number. Good.']); else res.push(['bad','No number. How many, how much, how often, how fast?']);
  if(/\b(by|to|resulting|which|so that|saving|cutting|growing|increasing|reducing)\b/i.test(w)) res.push(['ok','Shows a result.']); else res.push(['mid','No visible result. What happened because of what you did?']);
  var n=w.split(/\s+/).length; if(n>30) res.push(['mid','Long ('+n+' words). Keep it to one or two lines.']);
  return res;
}
function renderBullet(){
  var t=$('#bf-in').value, box=$('#bf-check');
  var r=analyzeBullet(t);
  box.innerHTML=r.map(function(x){return '<li class="'+x[0]+'">'+x[1]+'</li>'}).join('');
  box.hidden=!r.length;
  buildBullet();
}
function buildBullet(){
  var v=($('#bf-verb').value||'').trim(), what=($('#bf-what').value||'').trim(), res=($('#bf-result').value||'').trim(), out=$('#bf-out');
  if(!v&&!what&&!res){out.innerHTML='<span class="ph">Your new line appears here as you type.</span>';return}
  var s=(v?v.charAt(0).toUpperCase()+v.slice(1):'[Verb]')+' '+(what||'[what you did]');
  if(res) s+=(/^(by|to|from|,)/i.test(res)?' ':', ')+res;
  out.textContent=s.replace(/\s+,/g,',');
}
function fillVerbs(){
  var dl=$('#bf-verbs'); if(!dl) return;
  dl.innerHTML=Array.from(VERBS).map(function(v){return '<option value="'+v+'">'}).join('');
}

/* ---------- 3. ATS test ---------- */
var STOP=new Set('a about above after again against all also am an and any are as at be because been before being below between both but by can could did do does doing down during each etc few for from further had has have having he her here hers him his how i if in into is it its itself just me more most my no nor not now of off on once only or other our ours out over own same she should so some such than that the their them then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your yours yourself able ability across within job role position candidate candidates company team work working looking ideal including include includes strong excellent good great new must plus preferred required requirements responsibilities qualifications experience years year using use well per make makes help helps join us we\'re you\'ll you\'re our day days based key looking seeking'.split(' '));
var SECTIONS=[['Summary',/\b(summary|profile|about me)\b/i],['Experience',/\b(experience|employment|work history|professional background)\b/i],['Education',/\b(education|degree|university|college)\b/i],['Skills',/\b(skills|competencies|tools|technologies)\b/i]];
function words(t){return (t.toLowerCase().match(/[a-z][a-z+#.\-]*[a-z+#]|[a-z]/g)||[]).filter(function(w){return w.length>2&&!STOP.has(w)})}
function keywords(ad){
  var raw=ad.match(/[A-Za-z][A-Za-z+#.\-]*[A-Za-z+#]|[A-Za-z]/g)||[], c={}, caps={}, seq=[];
  raw.forEach(function(r){var w=r.toLowerCase();if(w.length<3&&!/^[A-Z]{2}$/.test(r))return seq.push(null);if(STOP.has(w))return seq.push(null);
    seq.push(w);c[w]=(c[w]||0)+1;if(/[A-Z]/.test(r.slice(1))||(/^[A-Z]/.test(r)&&!/[.!?]\s*$/.test('')))caps[w]=(caps[w]||0)+1});
  var score={};
  Object.keys(c).forEach(function(w){score[w]=c[w]+(caps[w]?0.6:0)});
  for(var i=0;i<seq.length-1;i++){if(seq[i]&&seq[i+1]){var b=seq[i]+' '+seq[i+1];c[b]=(c[b]||0)+1}}
  Object.keys(c).forEach(function(k){if(k.indexOf(' ')>-1&&c[k]>=2)score[k]=c[k]*1.6});
  return Object.keys(score).sort(function(a,b){return score[b]-score[a]}).slice(0,20);
}
function checkAts(){
  var cv=$('#ats-cv').value, ad=$('#ats-ad').value, out=$('#ats-out');
  if(!cv.trim()){out.hidden=true;return}
  var checks=[];
  var email=/[\w.+-]+@[\w-]+\.[\w.]+/.test(cv), phone=/(\+?\d[\d\s().\-\/]{7,}\d)/.test(cv), li=/linkedin\.com\/in\//i.test(cv);
  checks.push([email?'ok':'bad',email?'Email address found.':'No email address found. Is it in a header, an image or an icon?']);
  checks.push([phone?'ok':'bad',phone?'Phone number found.':'No phone number found.']);
  checks.push([li?'ok':'mid',li?'LinkedIn URL found.':'No LinkedIn URL. Recruiters will look for it.']);
  SECTIONS.forEach(function(s){var f=s[1].test(cv);checks.push([f?'ok':'mid',f?'Heading found: '+s[0]+'.':'No standard "'+s[0]+'" heading. Unusual headings can confuse the software.'])});
  var odd=cv.match(/[\uE000-\uF8FF\uFFFD\u25A0-\u25FF\u2600-\u27BF]/g);
  checks.push([odd?'bad':'ok',odd?plural(odd.length,'strange symbol','strange symbols')+' ('+esc(Array.from(new Set(odd)).join(' '))+'). Icons and special fonts often turn into garbage.':'No strange symbols. Your text came through clean.']);
  var lig=/[\uFB00-\uFB06]/.test(cv); if(lig) checks.push(['mid','Ligatures found (like “ﬁ”). Some systems read them wrong. Export your PDF again with a standard font.']);
  var spaced=cv.match(/(?:^|\s)(?:[A-Za-z] ){4,}[A-Za-z](?=\s|$)/m);
  if(spaced) checks.push(['bad','Spaced-out letters (\u201C'+esc(spaced[0].trim())+'\u201D). Extra letter spacing in a heading or your name splits words for the software. Set the character spacing back to normal.']);
  var n=(cv.match(/\S+/g)||[]).length;
  checks.push([n<150?'bad':n>1100?'mid':'ok',n<150?'Only '+n+' words. Did the copy work? If text is missing, the machine can’t see it either.':n>1100?n+' words. That’s long. Two pages max.':n+' words. Good length.']);
  var kwHtml='';
  if(ad.trim()){
    var kws=keywords(ad), low=cv.toLowerCase(), found=[], miss=[];
    kws.forEach(function(k){(low.indexOf(k)>-1?found:miss).push(k)});
    var pct=kws.length?Math.round(found.length/kws.length*100):0;
    kwHtml='<h3>Keywords from the job ad <small>'+found.length+' of '+kws.length+' found ('+pct+'%)</small></h3>'+
      '<p class="kw">'+found.map(function(k){return '<span class="ok">'+esc(k)+'</span>'}).join('')+miss.map(function(k){return '<span class="miss">'+esc(k)+'</span>'}).join('')+'</p>'+
      '<p class="small">Grey ones are missing. Add them only if they’re true for you, and use the exact words from the ad.</p>';
  }
  out.innerHTML='<h3>What the robot sees</h3><ul class="checks">'+checks.map(function(c){return '<li class="'+c[0]+'">'+c[1]+'</li>'}).join('')+'</ul>'+kwHtml;
  out.hidden=false;
}

function on(id,ev,fn){var e=document.getElementById(id);if(e)e.addEventListener(ev,fn)}
on('rw-in','input',checkRobot); on('rw-go','click',checkRobot);
on('rw-sample','click',function(){$('#rw-in').value='Results-driven marketing professional with a proven track record of spearheading innovative campaigns in a fast-paced environment.\n- Responsible for social media channels\n- Leveraged data to drive robust engagement\n- Helped with the launch of a new product line';checkRobot()});
on('bf-in','input',renderBullet);['bf-verb','bf-what','bf-result'].forEach(function(id){on(id,'input',buildBullet)});
on('bf-copy','click',function(){var t=$('#bf-out').textContent;if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){$('#bf-copy').textContent='Copied';setTimeout(function(){$('#bf-copy').textContent='Copy'},1500)})});
on('ats-go','click',checkAts);
fillVerbs(); if($('#bf-out')) buildBullet();
/* ---------- 4. Verb finder ---------- */
var vfData=document.getElementById('vf-data');
if(vfData){
  var VF=JSON.parse(vfData.textContent), cat='', list=$('#vf-list'), q=$('#vf-q');
  var renderVF=function(){
    var term=(q.value||'').trim().toLowerCase();
    var hits=VF.filter(function(v){return (!cat||v[1].indexOf(cat)>-1)&&(!term||v[0].indexOf(term)>-1)});
    list.innerHTML=hits.map(function(v){return '<li><button type="button" title="'+esc(v[1].join(', '))+'">'+esc(v[0])+'</button></li>'}).join('');
    $('#vf-count').textContent=hits.length===VF.length?'Showing all '+VF.length+' verbs':(hits.length?'Showing '+hits.length+' of '+VF.length+' verbs':'No verb found. Try a shorter word.');
  };
  q.addEventListener('input',renderVF);
  document.querySelectorAll('.chip').forEach(function(c){c.addEventListener('click',function(){
    document.querySelectorAll('.chip').forEach(function(x){x.setAttribute('aria-pressed','false')});
    c.setAttribute('aria-pressed','true'); cat=c.getAttribute('data-cat'); renderVF();
  })});
  list.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
    if(navigator.clipboard)navigator.clipboard.writeText(b.textContent);
    b.classList.add('copied');setTimeout(function(){b.classList.remove('copied')},900)});
  renderVF();
}
document.querySelectorAll('.copy-prompt').forEach(function(btn){btn.addEventListener('click',function(){
  var t=btn.parentNode.querySelector('.prompt-text').textContent;
  if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){btn.textContent='Copied';setTimeout(function(){btn.textContent='Copy prompt'},1500)});
})});

/* ---------- 5. Reading progress ---------- */
var bar=document.getElementById('progress');
if(bar){var upd=function(){var art=document.querySelector('.prose');if(!art)return;var r=art.getBoundingClientRect();var total=r.height-window.innerHeight;var done=Math.min(1,Math.max(0,-r.top/(total>0?total:1)));bar.style.width=(done*100).toFixed(1)+'%'};
  window.addEventListener('scroll',upd,{passive:true});window.addEventListener('resize',upd);upd();}

/* ---------- 6. Clickable checklist ---------- */
var checks=document.querySelectorAll('p.check');
if(checks.length&&document.getElementById('check-progress')){
  var KEY='cvhacks-checklist', state={};
  try{state=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){state={}}
  var save=function(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}};
  var count=function(){var n=0;checks.forEach(function(c){if(c.classList.contains('is-on'))n++});
    $('#cp-count').textContent=n;$('#cp-total').textContent=checks.length;$('#cp-bar').style.width=(n/checks.length*100)+'%';
    $('#check-progress').classList.toggle('done',n===checks.length)};
  var setOn=function(c,on){c.classList.toggle('is-on',on);c.querySelector('.check-box').setAttribute('aria-checked',on?'true':'false')};
  checks.forEach(function(c,i){
    var b=document.createElement('button');b.type='button';b.className='check-box';b.setAttribute('role','checkbox');
    var s=c.querySelector('strong');b.setAttribute('aria-label',(s?s.textContent:c.textContent).trim());
    c.insertBefore(b,c.firstChild);c.classList.add('js');setOn(c,!!state[i]);
    var t=function(e){if(e&&e.target.closest('a'))return;var on=!c.classList.contains('is-on');setOn(c,on);state[i]=on;save();count()};
    c.addEventListener('click',function(e){if(e.target.closest('.check-box'))return;t(e)});
    b.addEventListener('click',function(){t()})});
  $('#cp-reset').addEventListener('click',function(){state={};save();checks.forEach(function(c){setOn(c,false)});count()});
  count();
}

/* ---------- 7. Photo picker ---------- */
var pp=document.getElementById('photo-picker');
if(pp){var A={
  no:'<p class="verdict bad">No photo.</p><p>In the United States, Canada, the U.K. and Australia, résumés go without a photo. Employers leave pictures out to keep the process neutral, and to avoid discrimination claims. If a U.S. employer explicitly asks for one, that’s a red flag in itself.</p>',
  dach:'<p class="verdict ok">Usually yes.</p><p>Many employers in Germany, Austria and Switzerland still expect a professional photo. Use one recent portrait: friendly, good light, neutral background. And skip the AI headshot.</p>',
  asia:'<p class="verdict ok">Often expected.</p><p>In parts of Asia and the Middle East, a photo is standard, and a missing one might even raise an eyebrow. Check what’s common in the country and industry.</p>',
  other:'<p class="verdict">Check first.</p><p>Look at the job ad and the application portal: is there a photo field? How do people present themselves on LinkedIn in that country and industry? When in doubt, go without a photo.</p>'};
  pp.querySelectorAll('.chip').forEach(function(c){c.addEventListener('click',function(){
    pp.querySelectorAll('.chip').forEach(function(x){x.setAttribute('aria-pressed','false')});c.setAttribute('aria-pressed','true');
    pp.querySelector('.picker-a').innerHTML=A[c.getAttribute('data-a')]})});
}

/* ---------- 8. ATS: human view vs robot view ---------- */
var rv=document.getElementById('robot-view');
if(rv){rv.querySelectorAll('.rv-switch button').forEach(function(b){b.addEventListener('click',function(){
  var robot=b.getAttribute('data-view')==='robot';
  rv.querySelectorAll('.rv-switch button').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
  rv.querySelector('.rv-human').hidden=robot;rv.querySelector('.rv-robot').hidden=!robot;rv.classList.toggle('is-robot',robot)})})}
})();
