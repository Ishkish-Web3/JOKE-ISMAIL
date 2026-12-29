(()=>{
const $=id=>document.getElementById(id);
const AUTHOR='Joke Ismail',WATTPAD='https://www.wattpad.com/user/jokeismail',EMAIL='jokeromlah@gmail.com';
const root=document.documentElement;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const raf2=f=>requestAnimationFrame(()=>requestAnimationFrame(f));

/* ---------- site: routing ---------- */
const VIEWS=['home','books','about','journal','events','library','contact'];
function route(){
  const h=(location.hash||'#home').slice(1);
  const v=VIEWS.includes(h)?h:'home';
  document.querySelectorAll('.view').forEach(s=>{s.hidden=s.dataset.v!==v});
  document.querySelectorAll('.nav a,.menu a,.tabs a,.libpill').forEach(a=>{
    if(a.getAttribute('href')==='#'+v)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });
  $('menu').hidden=true;$('burger').setAttribute('aria-expanded','false');
  window.scrollTo(0,0);
}
addEventListener('hashchange',route);route();
$('burger').onclick=()=>{const m=$('menu');m.hidden=!m.hidden;$('burger').setAttribute('aria-expanded',String(!m.hidden))};

/* ---------- site: covers, reviews ---------- */
const REVIEWS=[
  {who:'Simplyoyeen03',text:'Omg, I\u2019m loving this already. Welldone girl',on:'the Prologue'},
  {who:'Mofehhh',text:'Marwannnnn. I go snatch this man very soon',on:'a later chapter',reply:'Please oo no make safee catch you'},
  {who:'DrOdunayo',text:'I love this combo',on:'the Prologue'},
  {who:'jutwriter999',text:'hehe, love this beginning already!!!!!',on:'the Prologue'},
  {who:'Mofehhh',text:'I love the character combo',on:'the Prologue'},
  {who:'cuteaykiz',text:'haha writer joke. I love this',on:'the Prologue'},
  {who:'Theanonisho',text:'I\u2019m sattttt',on:'the Prologue'}
];
function reviewCard(r,live){
  const a=document.createElement('article');a.className='panel rv';
  const q=document.createElement('blockquote');q.textContent='\u201c'+r.text+'\u201d';a.appendChild(q);
  if(r.reply){const p=document.createElement('p');p.className='reply';p.textContent='Joke replied: \u201c'+r.reply+'\u201d';a.appendChild(p)}
  const w=document.createElement('span');w.className='who';w.textContent=live?r.who:'@'+r.who;a.appendChild(w);
  const s=document.createElement('span');s.className='src';s.textContent=live?'Review':'Wattpad comment on '+r.on;a.appendChild(s);
  return a;
}
function fillReviews(el,list,live){el.replaceChildren(...list.map(r=>reviewCard(r,live)))}
fillReviews($('rv-home'),[REVIEWS[0],REVIEWS[1],REVIEWS[2]],false);
fillReviews($('rv-list'),REVIEWS,false);

/* ---------- site: review form (db when allowed, email fallback otherwise) ---------- */
let reviewsDb=null,canWrite=null;
(async()=>{
  try{
    if(!window.claude||!claude.use)return;
    const db=await claude.use('db');if(!db)return;
    reviewsDb=db;
    try{const u=await claude.use('user');if(u&&u.can)canWrite=await u.can('data.write')}catch(e){}
    db.collection('reviews').orderBy('ts','desc').limit(60).onSnapshot(snap=>{
      const list=snap.docs.map(d=>d.data()).filter(r=>r&&r.text).map(r=>({who:r.name||'A reader',text:String(r.text)}));
      fillReviews($('rv-live'),list,true);
    },()=>{});
  }catch(e){}
})();
function fallback(name,text){
  const msg='Review of What We Choose to Call Love, from '+name+':\n\n'+text;
  $('rv-copy').value=msg;$('rv-fb').hidden=false;
  let copied=false;
  try{if(navigator.clipboard)navigator.clipboard.writeText(msg).then(()=>{$('rv-msg').textContent='Copied. Paste it into an email to Joke.'}).catch(()=>{});copied=true}catch(e){}
  $('rv-msg').textContent=copied?'Reviews can\u2019t be posted straight to the page for you yet. Your review is ready to email.':'Your review is ready to email.';
}
$('rv-form').addEventListener('submit',async e=>{
  e.preventDefault();
  const name=$('rv-name').value.trim()||'A reader',text=$('rv-text').value.trim();
  const msg=$('rv-msg');
  if(text.length<3){msg.textContent='Please write a few words first.';$('rv-text').focus();return}
  if(reviewsDb&&canWrite!==false){
    $('rv-send').disabled=true;msg.textContent='Posting\u2026';
    try{
      await reviewsDb.collection('reviews').add({book:'what-we-choose-to-call-love',name,text,ts:Date.now()});
      $('rv-text').value='';msg.textContent='Thank you. Your review is posted.';$('rv-fb').hidden=true;
    }catch(err){fallback(name,text)}
    $('rv-send').disabled=false;return;
  }
  fallback(name,text);
});
$('copymail').onclick=async()=>{
  const m=$('mailmsg');
  try{await navigator.clipboard.writeText(EMAIL);m.textContent='Address copied.'}
  catch(e){const r=document.createRange();r.selectNodeContents($('mail'));const s=getSelection();s.removeAllRanges();s.addRange(r);m.textContent='Address selected. Copy it with your keyboard.'}
};

/* ---------- reader: open and close ---------- */
const rd=$('reader'),stage=$('stage'),par=$('par'),tilt=$('tilt'),book=$('book'),floor=$('floor'),prev=$('prev'),next=$('next'),lab=$('lab');
let readerReady=false,lastFocus=null;
const loadFonts=()=>Promise.race([Promise.all(['400 16px Newsreader','italic 400 16px Newsreader','italic 500 16px "Bodoni Moda"'].map(f=>document.fonts.load(f).catch(()=>{}))),new Promise(r=>setTimeout(r,2500))]);
function openReader(){
  lastFocus=document.activeElement;rd.hidden=false;document.body.style.overflow='hidden';
  if(!readerReady){
    readerReady=true;size();lab.textContent='Loading\u2026';render();
    loadFonts().then(()=>{P=makePages();build();book.classList.add('nt');render();raf2(()=>book.classList.remove('nt'))});
  }else{
    if(size()){k=0;build()}
    book.classList.add('nt');render();raf2(()=>book.classList.remove('nt'));
  }
  $('rclose').focus();
}
function closeReader(){rd.hidden=true;document.body.style.overflow='';if(lastFocus&&lastFocus.focus)lastFocus.focus()}
document.querySelectorAll('[data-read]').forEach(b=>b.addEventListener('click',openReader));
$('rclose').onclick=closeReader;
addEventListener('keydown',e=>{
  if(rd.hidden)return;
  if(e.key==='Escape')closeReader();
  else if(e.key==='ArrowRight')go(k+1);
  else if(e.key==='ArrowLeft')go(k-1);
});

const cover=`<div class="cv"><small>A novel</small><div><h1>What we choose to call<b>love</b></h1><svg viewBox="0 0 300 140" aria-hidden="true"><path d="M6 20 C 50 6, 80 34, 124 18 S 196 6, 232 24 S 262 56, 236 82 S 190 98, 214 130" fill="none" stroke="#d9483b" stroke-width="3.2" stroke-dasharray="10 8" stroke-linecap="round"/></svg></div><div class="by">${AUTHOR}</div></div>`;

/* ---- THE STORY ------------------------------------------------------------
   Edit the text here. Pages are laid out automatically.
   ['ch', eyebrow, title, contentsLabel]  starts a chapter on a new page
   ['pov', name]                           a small point-of-view label
   ['p', text]                             a paragraph
   Chapter Two is a bridging draft written to connect Chapter One to what comes next. */
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const card=(n,role,rows)=>['atom',`<div class="card"><h3>${esc(n)}</h3><p class="role">${esc(role)}</p><dl>${rows.map(r=>`<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl></div>`];
const li=(n,d)=>['atom',`<p class="li"><b>${esc(n)}</b> ${esc(d)}</p>`];
const h3=t=>['atom',`<p class="h3">${esc(t)}</p>`];
const STORY=[
['ch','','Prologue','Prologue','Safeera and Marwan'],
['pov','Safeera'],
['p',`If one more person told me to "remember who I am," I was going to throw my beaded slippers out the palace window.`],
['p',`"Teniola, sit up straight," my aunt said from across the sitting room, eyeing me like I was a crooked painting. "You are an Omo Oba. A princess of this town. Why are you laughing with your whole mouth open like you're in Bodija market?"`],
['p',`"Because the joke was funny, Aunty," I said, pressing my lips together to stop myself from grinning again. "Was I supposed to chuckle in slow motion?"`],
['p',`She sighed like I had personally aged her ten years.`],
['p',`That was my entire life in suburban Lagos. Don't talk too loud. Don't walk too fast. Don't make jokes that aren't "appropriate for your station." Every time I stepped outside the compound, people bowed, lowered their voices, and treated me like a glass sculpture that might shatter if someone breathed too hard near it.`],
['p',`I hated it. I am not a glass sculpture. I am loud, I talk with my hands, I overreact when my food is cold, and I like being ridiculous just to see people laugh.`],
['p',`So when I packed my bags for my postgrad abroad, I made a rule: no royal allowance, no palace calls announcing my arrival, and zero acting mature just to impress anybody.`],
['p',`"You're really going to live on that tiny stipend?" my cousin Sade asked, sitting on my bed while I aggressively shoved three packs of plantain chips into my carry-on. "Teni, your father owns half the waterfront land in this axis. You're acting like you're going there to hustle."`],
['p',`"I am going there to hustle," I said, zipping the bag with my knee. "Nobody knows my last name over there. Nobody cares whose daughter I am. For the next year, I get to just be Safeera. Loud, dramatic, slightly broke Safeera."`],
['p',`Sade shook her head, laughing. "May God help whoever ends up sitting next to you on that plane."`],
['p',`"Amen," I grinned. "They're going to have a great time."`],
['pov','Marwan'],
['p',`Marwan liked things quiet. He liked schedules that made sense, conversations that got to the point, and rooms where nobody felt the need to announce every thought that crossed their mind.`],
['p',`He stood by the floor-to-ceiling window of his family's office, phone pressed to his ear, watching the evening traffic move smoothly below.`],
['p',`"The Lagos land deal is the priority," his father said from the other end of the line, his voice calm and absolute. "Abd Azeez Logistics needs that port corridor if we're going to expand into West Africa. The traditional council and the royal trust control the acres we need. Do not let this slip."`],
['p',`"I won't," Marwan replied, his tone even. "I'll review the deeds before I fly out next week. Once my final semester wraps up, I'll handle the negotiation in person."`],
['p',`"Good. Keep your focus. You've always been steady, Marwan—don't start getting careless now."`],
['p',`"Never have."`],
['p',`He hung up and slipped the phone back into his pocket. Careless wasn't in his vocabulary. He had twenty-five years of practiced composure under his belt—raised in comfort, groomed to lead, and completely unbothered by drama. Nothing rattled him. Nothing caught him off guard.`],
['p',`Or at least, nothing had yet.`],
['p',`Somewhere across the map, a loud, unfiltered Yoruba girl with zero intention of acting like royalty was about to walk straight into his very quiet, very orderly life.`],

['ch','What we choose to call love','Meet the Cast','Cast','Safeera, Marwan and their families'],
['atom',`<p class="tag">A crown left behind. A love chosen anyway.</p>`],
card('Safeera Teniola Adewoyin','An Omo Oba (Yoruba princess) living in Istanbul on her own terms, hiding her royal background so nobody treats her like a title.',[['Age','23'],['Strengths','Expressive, unfiltered, fiercely loyal, resilient, quick-witted, refuses to shrink herself for anyone.'],['Flaws','Stubborn to a fault, prideful about accepting help, occasionally loud/dramatic under stress, quick to argue before listening.']]),
card('Marwan Bin Abd Azeez','Calm, composed, and deeply tied to his family’s logistics and trade operations—unbothered on the surface until Safeera starts disrupting his neat world.',[['Age','27'],['Strengths','Observant, strategic, steady under pressure, reliable, quietly protective once invested.'],['Flaws','Guarded, emotionally reserved, overly controlled, stubborn in his own quiet way.']]),
h3('Safeera’s Circle & Family'),
li('Zainab','Close friend in Istanbul—grounded, sharp-tongued, and Safeera’s real-world sounding board on campus and across Istanbul hills.'),
li('Tomiwa','Close friend from Nigeria—knows Safeera outside royal expectations and keeps her honest.'),
li('Sade','Cousin back in Lagos—playful, plugged into family gist and auntie commentary, and always nudging Safeera about home.'),
li('Oba Adewoyin','Safeera’s father—dignified, traditional, carrying the weight of the throne and royal duty.'),
li('Olori Morayo','Safeera’s mother—graceful, firm, deeply invested in lineage, decorum, and family expectations.'),
li('Iman (Oluwapelumi)','Sister—loving yet tied to the expectations of home.'),
li('Amal (Omowunmi)','Sister—distinct voice within the Adewoyin household.'),
li('Farrah (Omoshalewa)','Sister—part of the royal family dynamic Safeera left behind.'),
h3('Marwan’s Circle & Family'),
li('Tariq','Childhood best friend and cousin—knows Marwan inside out and clocks his shifting focus around Safeera early.'),
li('Aariz','Younger brother turned close buddy—more candid and easygoing, bringing natural brotherly banter and balance.'),
li('Abd Azeez','Marwan’s father—strategic, principled, and deeply focused on family legacy and business/logistics.'),
li('Firdaus','Marwan’s mother—warm, perceptive, and central to the family orbit.'),
li('Liyana','Sister—part of Marwan’s close family circle.'),
li('Zoya','Sister—part of Marwan’s close family circle.'),
li('Zayd','Brother—part of Marwan’s close family circle.'),
li('Amir','Brother—part of Marwan’s close family circle.'),

['ch','Chapter One','When Oranges Roll Downhill','One'],
['p',`Whoever invented hills in Istanbul clearly had a grudge against people with groceries and zero patience.`],
['p',`I was halfway up a steep street in Beşiktaş, breathing like I'd just run a marathon in a wool coat, clutching two plastic bags that were slowly sawing into my fingers. My headwrap was threatening to slide backward, my phone was vibrating nonstop because my cousin Sade had sent me three voice notes back-to-back asking if I was "behaving like a lady" yet, and I was five minutes away from giving up and living on street simit for the rest of the month.`],
['p',`"Behaving like a lady," I muttered to the empty street, shifting a bag of rice to my other hand. "Sade, if I don't pass out on this hill, it's a miracle."`],
['p',`Right on cue, the cheaper plastic bag gave up on its life purpose.`],
['p',`Riiiip.`],
['p',`Four oranges, a carton of milk, and a pack of plantain chips I'd bought like they were made of gold went rolling down the slope with zero remorse.`],
['p',`I stared at them. For a full second, I thought about sitting right there on the pavement and letting the universe finish me off. Instead, I let out a loud groan that made a guy walking a few paces ahead stop dead in his tracks.`],
['p',`"Sorry, my groceries have commitment issues!" I called out, already jogging back down the incline.`],
['p',`I bent down, scooped up two oranges and the milk carton, and stood up—only to nearly walk straight into the guy who had stopped.`],
['p',`He was tall, dark-haired, wearing a clean dark coat and looking entirely too calm for a Tuesday evening. One hand was in his pocket; the other held a takeaway cup. He looked at me, then down at the rogue plantain chips near his boots, then back up at me with an expression that said nothing in this world can surprise me.`],
['p',`"You dropped your dinner," he said. Deep voice, smooth Arabic accent layered over clean English.`],
['p',`"No, really? I thought I was doing a magic trick." I took the chips he picked up and stuffed the oranges into my coat pockets like a squirrel preparing for famine. "Thanks, though. May your bank account stay fat."`],
['p',`He blinked once. Not a smirk, not a frown—just a slow, unbothered look. "Okay."`],
['p',`"What's with the 'okay'? Say amin like you mean it."`],
['p',`"Amin," he said flatly. "You're going to drop the rest if you walk up that hill with one handle."`],
['p',`I narrowed my eyes at him. "Excuse me, do I know you?"`],
['p',`"No."`],
['p',`"Right. So why are you giving me unsolicited logistics advice on a Beşiktaş sidewalk?"`],
['p',`He took a slow sip from his cup, completely unbothered by my attitude. "Because I'm watching someone carry a carton of milk like a newborn baby, and I'm trying to calculate how long before it ends up on the pavement."`],
['p',`"I am a grown woman, Sir. I have survived Lagos traffic, bad network on deadline day, and my aunties trying to marry me off to men whose hobbies include clearing their throat loudly. I can handle thirty meters of hill."`],
['p',`"Sure." He glanced over his shoulder toward a small corner shop a few steps back. "Wait here."`],
['p',`"Wait for what? Are you about to pull a magic bag out of thin air?"`],
['p',`He didn't answer—just walked into the shop, calm as if he wasn't leaving a random loud Nigerian girl standing on a hill holding a dripping milk carton.`],
['p',`"Okay, rude," I muttered to myself. "Didn't even say brb. Just vanished."`],
['p',`I didn't wait. Pride is a funny thing when you're twenty-three and determined not to look helpless in front of a stranger. I adjusted my grip, started climbing back up, and made it roughly twelve steps before my left shoe betrayed me on a loose stone.`],
['p',`My knee wobbled. My grip slipped.`],
['p',`Thud.`],
['p',`The milk stayed upright—miracle of miracles—but the remaining oranges made a second bid for freedom.`],
['p',`I froze, staring down at the pavement. "Okay. God, if You're watching, I'm laughing with You, not at You."`],
['p',`"I told you," a calm voice said right behind me.`],
['p',`I turned around, pointing a finger at his chest. "If you say 'I told you so' one more time, I swear I will throw this milk at your shoes."`],
['p',`"I didn't say 'so,'" he replied evenly, crouching down and gathering the oranges with neat, unhurried movements. He pulled a thick canvas bag from his side and slid everything inside, setting it down carefully. "Keep the bag. The plastic ones here are a scam."`],
['p',`I stared at the sturdy bag, then up at him. "You're weirdly prepared for a guy just out for coffee."`],
['p',`"I'm in logistics," he said simply, standing back up. "Planning ahead is half the job."`],
['p',`"Right. Mr. Logistics." I picked up the bag—much easier to hold now—and gave him a proper look. Sharp jawline, dark eyes that looked like they'd seen too many spreadsheets, zero drama in his posture. "Well, since you saved my oranges, I'll let you know I'm Safeera. And just so we're straight, I don't do damsel-in-distress routines. Ever."`],
['p',`He nodded once, a faint, barely-there amusement touching his mouth. "Marwan."`],
['p',`"Cool. Nice meeting you, Marwan. Now go be calm somewhere else before I ruin your peaceful aura."`],
['p',`"Safe trip up the hill, Safeera." He turned and walked away without rushing, leaving me standing there blinking.`],
['p',`Chalant, I thought, shaking my head as I finally made it to the top without dropping a single thing. That man was aggressively calm.`],
['p',`I had zero idea we were in the same university building the very next morning—or that a guy who looked like he didn't know how to raise his voice was about to become a permanent headache in my life.`],

];

const sq=s=>s.replace(/(^|[\s(\[—-])"/g,'$1\u201c').replace(/"/g,'\u201d').replace(/(^|[\s(\[—\u201c-])'/g,'$1\u2018').replace(/'/g,'\u2019');
const pg=(i,h,c='',nonum=false)=>`<div class="pg ${c}">${h}${i>2&&!nonum?`<span class="no">${i}</span>`:''}</div>`;

/* Lay the story out on pages by measuring real text, so any text fits. */
function paginate(){
  const probe=document.createElement('div');probe.className='face r probe';probe.innerHTML='<div class="pg"></div>';
  rd.appendChild(probe);
  const pe=probe.firstChild,out=[],heads=[];
  const limit=()=>pe.getBoundingClientRect().top+pe.clientHeight-420*.165;
  const fits=()=>{const l=pe.lastElementChild;return !l||l.getBoundingClientRect().bottom<=limit()};
  const flush=()=>{if(pe.childElementCount){out.push(pe.innerHTML);pe.innerHTML=''}};
  let first=false;
  for(const it of STORY){
    if(it[0]==='ch'){
      flush();heads.push({at:out.length,label:it[3],title:it[4]||it[2]});
      pe.insertAdjacentHTML('beforeend',`<div class="ch">${it[1]?`<span class="eyebrow">${it[1]}</span>`:''}<h2>${it[2]}</h2></div>`);
      first=true;continue;
    }
    if(it[0]==='atom'){
      const t=document.createElement('div');t.innerHTML=it[1];const e=t.firstElementChild;pe.appendChild(e);
      if(!fits()){
        pe.removeChild(e);
        const l=pe.lastElementChild,st=l&&l.matches('.pov,.h3,.tag')?l:null;
        if(st)pe.removeChild(st);
        flush();if(st)pe.appendChild(st);pe.appendChild(e);
      }
      continue;
    }
    if(it[0]==='pov'){const e=document.createElement('p');e.className='pov';e.textContent=it[1];pe.appendChild(e);continue}
    let words=sq(it[1]).split(' '),cont=false,dc=first;first=false;
    while(words.length){
      const e=document.createElement('p');e.className=(cont?'cont ':'')+(dc?'dc':'');
      e.textContent=words.join(' ');pe.appendChild(e);
      if(fits())break;
      let lo=0,hi=words.length-1;
      while(lo<hi){const m=Math.ceil((lo+hi)/2);e.textContent=words.slice(0,m).join(' ');if(fits())lo=m;else hi=m-1}
      let n=lo;if(words.length-n<4&&n>12)n=words.length-4;
      if(n<5){
        pe.removeChild(e);
        const lastEl=pe.lastElementChild,st=lastEl&&lastEl.classList.contains('pov')?lastEl:null;
        if(st)pe.removeChild(st);
        flush();if(st)pe.appendChild(st);
      }else{
        e.textContent=words.slice(0,n).join(' ');e.classList.add('brk');flush();
        words=words.slice(n);cont=true;dc=false;
      }
    }
  }
  flush();probe.remove();return {out,heads};
}
function makePages(){
  const {out,heads}=paginate();
  const toc=heads.map(h=>`<li><span>${h.label}</span><i>${h.title}</i><b>${4+h.at}</b></li>`).join('');
  const P=[cover,
    pg(1,`<p class="tagline">A crown left behind.<br>A love chosen anyway.</p>`,'',true),
    pg(2,`<div class="tp"><div class="tp-t">What we choose to call <em>love</em></div><div class="rule"></div><div class="tp-a">${AUTHOR}</div></div>`),
    pg(3,`<span class="eyebrow">Contents</span><ol class="toc">${toc}</ol>`)];
  out.forEach((h,i)=>P.push(pg(4+i,h)));
  P.push(pg(P.length,`<div class="tbc"><div class="orn">&middot; &middot; &middot;</div><p class="endnote">The story continues on Wattpad.</p><p class="endnote"><a href="${WATTPAD}" target="_blank" rel="noopener">Read the full story</a></p></div>`,'',true));
  if((P.length+1)%2)P.push(pg(P.length,`<div class="tbc"><div class="orn">&middot; &middot; &middot;</div></div>`,'',true));
  P.push(pg(P.length,`<span class="eyebrow">About the author</span><p class="q">${AUTHOR} is a Nigerian author and an active Wattpad writer, best known for the ongoing romance <em>What We Choose to Call Love</em>.</p><p>You can follow the full story and her other updates on Wattpad (@jokeismail) and TikTok (@romlah___08).</p>`));
  return P;
}

let P=[];

let k=0,S=0,W=420,single=false,sheets=[];
const end=`<p>End of the preview</p><button class="rbtn" id="home">Back to the cover</button><a class="rbtn" href="${WATTPAD}" target="_blank" rel="noopener">Read on Wattpad</a>`;
function build(){
  book.innerHTML='';book.classList.remove('open');sheets=[];
  const items=single?P.map(p=>[p,'']):Array.from({length:P.length/2},(_,j)=>[P[2*j],P[2*j+1]]);
  S=items.length;
  if(!single)book.insertAdjacentHTML('beforeend','<div class="board left"></div>');
  book.insertAdjacentHTML('beforeend',`<div class="board right">${S?end:''}</div>`);
  items.forEach((it,j)=>{
    const el=document.createElement('div');el.className='sheet';
    const fc=(single?j:2*j)===0?'cover r':'r';
    el.innerHTML=`<div class="face front ${fc}">${it[0]}</div><div class="face back ${it[1]?'l':'blank'}">${it[1]}</div>`;
    book.appendChild(el);sheets.push(el);
  });
  $('home').onclick=()=>go(0);
}
function size(){
  const vw=innerWidth,vh=stage.clientHeight||innerHeight-120;
  const was=single;single=vw<820;
  W=single?Math.min(vw-32,(vh-30)/1.5,470):Math.min((vw-64)/2,(vh-30)/1.5,480);
  W=Math.floor(Math.max(W,200));
  root.style.setProperty('--w',W+'px');root.style.setProperty('--h',Math.round(W*1.5)+'px');
  root.style.setProperty('--cols',single?1:2);root.style.setProperty('--off',single?0:1);
  return was!==single;
}
let mx=0,my=0;
function render(delays){
  sheets.forEach((el,i)=>{
    const f=i<k;
    el.style.transitionDelay=delays?delays(i)+'ms':'';
    el.style.transform=`translateZ(${f?(i+1)*2:(S-i)*2}px) rotateY(${f?-180:0}deg)`;
  });
  const closed=k===0,tx=(!single&&closed)?-W/2:0;
  tilt.style.transformOrigin=(!single&&closed)?'75% 50%':'50% 50%';
  tilt.style.transform=`translateX(${tx}px) rotateY(${closed?-16:(k===S&&single?0:0)}deg) rotateX(${closed?5:3}deg)`;
  par.style.transform=calm?'':`rotateY(${mx*6}deg) rotateX(${-my*4}deg)`;
  book.classList.toggle('open',k>0);
  floor.style.width=`calc(var(--w)*${closed?1.05:(single?1:2)*.92})`;
  prev.disabled=k===0;next.disabled=k===S;
  next.textContent=k===0?'Open the book':'Next';next.classList.toggle('pri',true);
  lab.textContent=k===0?'Cover':k===S?'The end':single?`Page ${k} of ${S-1}`:`Spread ${k} of ${S-1}`;
}
function go(n){
  const old=k;k=Math.max(0,Math.min(S,n));
  render(n===0&&old>2?i=>(old-1-i)*70:null);
}
prev.onclick=()=>go(k-1);next.onclick=()=>go(k+1);

let d=null;
stage.addEventListener('pointerdown',e=>{
  if(e.target.closest('button,a'))return;
  d={x:e.clientX,t:performance.now(),dir:0,i:-1,p:0};stage.setPointerCapture(e.pointerId);stage.classList.add('drag');
});
stage.addEventListener('pointermove',e=>{
  if(!d){if(!calm&&e.pointerType==='mouse'){const r=stage.getBoundingClientRect();mx=(e.clientX-r.left)/r.width-.5;my=(e.clientY-r.top)/r.height-.5;par.style.transform=`rotateY(${mx*6}deg) rotateX(${-my*4}deg)`}return}
  const dx=e.clientX-d.x;
  if(!d.dir&&!d.dead&&Math.abs(dx)>8){
    d.dir=dx<0?1:-1;d.i=d.dir>0?k:k-1;
    if(d.i<0||d.i>=S){d.dir=0;d.dead=true}else sheets[d.i].classList.add('drag');
  }
  if(d.dir){
    const p=Math.max(0,Math.min(1,(d.dir>0?-dx:dx)/(W*1.15)));d.p=p;
    const a=d.dir>0?-180*p:-180+180*p;
    sheets[d.i].style.transform=`translateZ(${S*2+8}px) rotateY(${a}deg)`;
  }
});
function release(e,cancel){
  if(!d)return;
  const dt=performance.now()-d.t,dx=e.clientX-d.x;
  stage.classList.remove('drag');
  if(d.dir){
    const v=Math.abs(dx)/Math.max(dt,1);
    const commit=!cancel&&(d.p>.28||(v>.45&&d.p>.05));
    sheets[d.i].classList.remove('drag');
    if(commit)k+=d.dir;
  }else if(!cancel&&!d.dead&&Math.abs(dx)<8&&dt<600){
    const r=book.getBoundingClientRect();
    if(k===0||e.clientX>r.left+r.width/2)k=Math.min(S,k+1);else k=Math.max(0,k-1);
  }
  d=null;render();
}
stage.addEventListener('pointerup',e=>release(e,false));
stage.addEventListener('pointercancel',e=>release(e,true));
stage.addEventListener('pointerleave',()=>{if(!d){mx=my=0;par.style.transform=''}});


let rt=0;
addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(rd.hidden||!P.length)return;if(size()){k=0;build()}book.classList.add('nt');render();raf2(()=>book.classList.remove('nt'))},120)});
document.querySelectorAll('[data-cover]').forEach(e=>{e.innerHTML=cover});
})();
