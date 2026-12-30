const $ = (s) => document.querySelector(s);
const opening = $('#opening');
const envelope = $('#envelope');
const envelopeWrap = $('#envelopeWrap');
const bgMusic = $('#bgMusic');
const musicToggle = $('#musicToggle');
const musicLabel = $('#musicLabel');
let musicStarted = false;

function startMusic(){
  if (!bgMusic || musicStarted) return;
  bgMusic.volume = 0.35;
  bgMusic.play().then(()=>{musicStarted=true;musicLabel.textContent='Music on';musicToggle.setAttribute('aria-label','Jeda musik')}).catch(()=>{musicLabel.textContent='Tap for music'});
}
function openEnvelope(){
  if(envelope.classList.contains('open')) return;
  envelope.classList.add('open'); opening.classList.add('opened');
  $('#openHint').textContent='A little story is waiting below…';
  startMusic();
  setTimeout(()=>$('#welcome').scrollIntoView({behavior:'smooth'}),1250);
}
envelope.addEventListener('click',openEnvelope);
envelope.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openEnvelope()}});
musicToggle.addEventListener('click',()=>{
  if(bgMusic.paused){bgMusic.play().then(()=>{musicLabel.textContent='Music on';musicStarted=true}).catch(()=>musicLabel.textContent='Add music file');}
  else{bgMusic.pause();musicLabel.textContent='Music off'}
});

// Countdown to 31 December 2026, local browser time.
const target = new Date(2026,11,31,0,0,0).getTime();
function updateCountdown(){
  const diff=target-Date.now();
  if(diff<=0){$('#countdown').hidden=true;$('#birthdayReady').hidden=false;return}
  const days=Math.floor(diff/86400000),hours=Math.floor(diff%86400000/3600000),minutes=Math.floor(diff%3600000/60000),seconds=Math.floor(diff%60000/1000);
  $('#days').textContent=String(days).padStart(2,'0');$('#hours').textContent=String(hours).padStart(2,'0');$('#minutes').textContent=String(minutes).padStart(2,'0');$('#seconds').textContent=String(seconds).padStart(2,'0');
}
updateCountdown();setInterval(updateCountdown,1000);

// Scroll progress and subtle reveal.
const progress=$('#progressBar');
window.addEventListener('scroll',()=>{const max=document.documentElement.scrollHeight-innerHeight;progress.style.width=(max>0?scrollY/max*100:0)+'%'});
if('IntersectionObserver' in window){const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in-view');io.unobserve(e.target)}}),{threshold:.12});document.querySelectorAll('.memory-entry,.photo-card,.letter-paper,.cake').forEach(el=>io.observe(el))}

const candles=[...document.querySelectorAll('.candle')];
$('#lightCandles').addEventListener('click',()=>{candles.forEach((c,i)=>setTimeout(()=>c.classList.add('lit'),i*130));$('#wishMessage').textContent='The candles are glowing. Make your sweetest wish, Princess.'});
$('#blowCandles').addEventListener('click',()=>{candles.forEach(c=>c.classList.remove('lit'));$('#wishMessage').textContent='May your wish find its way to you. Happy birthday, Princess! ✨';burstConfetti()});
function burstConfetti(){for(let i=0;i<28;i++){const p=document.createElement('span');p.textContent=['✦','✧','❀','·'][i%4];p.style.cssText=`position:fixed;z-index:60;left:${45+Math.random()*10}%;top:55%;font-size:${12+Math.random()*15}px;color:${['#c79e5a','#d98f9b','#fff0ce'][i%3]};pointer-events:none;transition:transform 1.6s ease-out,opacity 1.6s;`;document.body.append(p);requestAnimationFrame(()=>{p.style.transform=`translate(${(Math.random()-.5)*420}px,${Math.random()*-480-80}px) rotate(${Math.random()*500}deg)`;p.style.opacity='0'});setTimeout(()=>p.remove(),1800)}}

const giftScene=$('#giftScene'),giftBox=$('#giftBox'),secretLetter=$('#secretLetter');
giftBox.addEventListener('click',()=>{giftScene.classList.add('open');$('#giftPrompt').textContent='A little something from the heart…';setTimeout(()=>{secretLetter.hidden=false;$('#journalReveal').hidden=false;secretLetter.scrollIntoView({behavior:'smooth',block:'center'})},700)});

// Lightweight canvas fireworks: decorative bursts, no external libraries.
const canvas=$('#fireworks'),ctx=canvas.getContext('2d');let particles=[],fireworkFrame=null;
function resizeCanvas(){const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);canvas.width=r.width*dpr;canvas.height=r.height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}
window.addEventListener('resize',resizeCanvas);resizeCanvas();
function launchFireworks(){
  // The finale is initially hidden, so the canvas may have been measured at 0x0.
  // Recalculate its backing size now that the secret letter and finale are visible.
  resizeCanvas();
  const r=canvas.getBoundingClientRect();
  for(let k=0;k<7;k++){const x=r.width*(.12+Math.random()*.76),y=r.height*(.12+Math.random()*.42),hue=[350,42,48,135,320][k%5];for(let i=0;i<55;i++){const a=Math.PI*2*i/55+Math.random()*.12,s=1.2+Math.random()*3.2;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:55+Math.random()*35,max:90,hue,size:1+Math.random()*2})}}
  $('#finalMessage').hidden=false;$('#finalMessage').scrollIntoView({behavior:'smooth',block:'center'});
  if(!fireworkFrame)animateFireworks();
}
function animateFireworks(){
  const r=canvas.getBoundingClientRect();ctx.clearRect(0,0,r.width,r.height);
  particles=particles.filter(p=>p.life>0);
  particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.025;p.vx*=.99;p.life--;ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=`hsl(${p.hue} 75% 72%)`;ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill()});ctx.globalAlpha=1;
  if(particles.length){fireworkFrame=requestAnimationFrame(animateFireworks)}else{ctx.clearRect(0,0,r.width,r.height);fireworkFrame=null}
}
$('#fireworksButton').addEventListener('click',launchFireworks);



// Redesigned 14-page fairytale journal, revealed from the opened gift.
(()=>{
  const modal=$('#journalModal'),paper=$('#journalPaper'),content=$('#journalPageContent');
  if(!modal||!window.JOURNAL_PAGES)return;
  let page=0;
  function render(){
    const data=window.JOURNAL_PAGES[page]||[];
    content.innerHTML='';
    if(page===0){
      const cover=document.createElement('div');cover.className='journal-cover-title';
      cover.innerHTML='<div class="journal-cover-kicker">A PERSONAL JOURNAL</div><h3>Dari Pertemuan<br><em>Menuju Komitmen</em></h3><p>Dokumentasi Perjalanan dan Kesungguhan<br>Membangun Masa Depan Bersama</p><div class="journal-cover-flourish">❦</div><small>A little story, written by Aldi<br>For my dearest Princess</small>';
      content.appendChild(cover);
    }
    data.forEach(item=>{const el=document.createElement(item.type==='heading'?'h3':'p');el.className=item.type==='heading'?'journal-section-heading':'journal-paragraph';el.textContent=item.text;content.appendChild(el)});
    $('#journalPageCount').textContent=String(page+1).padStart(2,'0')+' / '+String(window.JOURNAL_PAGES.length).padStart(2,'0');
    $('#journalFooterPage').textContent=String(page+1).padStart(2,'0');
    $('#journalPrev').disabled=page===0;$('#journalNext').disabled=page===window.JOURNAL_PAGES.length-1;
    $('#journalPageDots').textContent='✦  '+(page+1)+'  ✦';
    paper.classList.remove('page-turn');void paper.offsetWidth;paper.classList.add('page-turn');
    paper.scrollTop=0;
  }
  function open(){page=0;render();modal.hidden=false;document.body.classList.add('journal-open');$('#closeJournal').focus()}
  function close(){modal.hidden=true;document.body.classList.remove('journal-open');$('#openJournal').focus()}
  $('#openJournal').addEventListener('click',open);$('#closeJournal').addEventListener('click',close);$('#journalBackdrop').addEventListener('click',close);
  $('#journalPrev').addEventListener('click',()=>{if(page>0){page--;render()}});
  $('#journalNext').addEventListener('click',()=>{if(page<window.JOURNAL_PAGES.length-1){page++;render()}});
  document.addEventListener('keydown',e=>{if(modal.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowRight'&&page<window.JOURNAL_PAGES.length-1){page++;render()}if(e.key==='ArrowLeft'&&page>0){page--;render()}});
})();

// Birthday password gate + personalized five-question Princess Love Quiz.
(()=>{
  const card=document.querySelector('#loveGame');
  if(!card)return;
  const $id=id=>document.getElementById(id);
  const gate=$id('passwordGate'),quiz=$id('quizArea'),complete=$id('quizComplete');
  const passwordInput=$id('birthdayPassword'),passwordHint=$id('passwordHint');
  const label=$id('gameStageLabel'),progress=$id('gameProgress'),character=$id('gameCharacter');
  const speech=$id('gameSpeech'),question=$id('gameQuestion'),answers=$id('gameAnswers');
  const hint=$id('gameHint'),next=$id('gameNext'),popup=$id('wrongPopup'),popupMessage=$id('wrongPopupMessage');
  const finale=document.querySelector('#finale');
  const wrongMessages=[
    'Eitss! Kok bisa salah, Princess? 🥺 Coba pikir sekali lagi. Aku yakin kamu tahu jawabannya! 💗',
    'Awww, hati aku sedikit manyun nih… 🙈 Yuk coba lagi, sayang. Kamu pasti bisa! 💕',
    'SYSTEM ERROR: Terlalu banyak cinta sampai jawaban tertukar! 💘 Coba sekali lagi ya, Princess!',
    'Hehehe, Princess lagi ngetes aku, ya? 😚 Jawab yang benar dong, biar pintu hadiahnya terbuka!'
  ];
  const stages=[
    {q:'Siapa orang yang paling kamu sayang?',speech:'Pertanyaan pertama harusnya gampang banget, kan? Hehe. 💗',answers:[['Aku dong, siapa lagi? ❤️',1],['Boney dan Sky 🐾',0],['Sushi 🍣',0],['Rahasia, hihihi 🤭',0]],right:'Nah, begitu dong! Aku juga sayang banget sama Princess. 💞'},
    {q:'Masih ingat nggak, ke mana kita pertama kali jalan bareng?',speech:'Coba ingat-ingat lagi momen jalan-jalan pertama kita. 🥰',answers:[['Ke MOG 🛍️',1],['Ke bioskop 🎬',0],['Ke kafe untuk ngopi ☕',0],['Keliling kota tanpa tujuan 🚗',0]],right:'Yay! MOG jadi salah satu kenangan manis yang nggak boleh dilupakan. ♡'},
    {q:'Aku paling suka memanggil kamu dengan sebutan apa?',speech:'Ada satu panggilan spesial yang selalu punya tempat tersendiri. 👑',answers:[['Princess 👑',1],['Sayang 💗',0],['Cantik 🌷',0],['Bebeb 🧸',0]],right:'Of course, my Princess! Gelar paling cocok untuk pemilik hati ini. 👑'},
    {q:'Hal apa yang paling aku sukai dari Princess?',speech:'Hmm… sepertinya jawaban ini mencakup banyak hal tentang kamu. 💕',answers:[['Senyumnya yang manis 🌷',0],['Sifatnya yang manja dan gemas 🧸',0],['Semua hal tentang Princess 💗',1],['Cara Princess membuat aku bahagia ✨',0]],right:'Benar! Karena setiap hal tentang kamu selalu punya alasan untuk disayangi. 🥹'},
    {q:'Sekarang, Princess kesayanganku berulang tahun yang ke berapa?',speech:'Pertanyaan terakhir! Ini hari spesial yang sedang kita rayakan. 🎂',answers:[['20 tahun',0],['21 tahun',0],['22 tahun 🎀',1],['23 tahun',0]],right:'Dua puluh dua tahun penuh keajaiban! Happy birthday, Princess Larasati! 🎉'}
  ];
  let stage=0,wrongIndex=0,locked=false;
  function showWrong(message){popupMessage.textContent=message;popup.hidden=false;}
  function closeWrong(){popup.hidden=true;}
  $id('retryAnswer').addEventListener('click',closeWrong);
  $id('unlockQuiz').addEventListener('click',unlock);
  passwordInput.addEventListener('keydown',e=>{if(e.key==='Enter')unlock()});
  function unlock(){
    if(passwordInput.value.trim()==='31122004'){
      gate.hidden=true;quiz.hidden=false;label.textContent='LOVE QUIZ · 01 / 05';progress.style.width='20%';character.textContent='👑';render();
      passwordHint.textContent='';
    }else{
      passwordInput.value='';passwordInput.focus();
      showWrong('Awww, password-nya belum tepat, Princess! 🥺💕 Coba ingat lagi tanggal lahir spesialmu, yaa.');
    }
  }
  function render(){
    const s=stages[stage];locked=false;
    label.textContent=`LOVE QUIZ · 0${stage+1} / 05`;
    progress.style.width=((stage+1)/5*100)+'%';
    character.textContent=['💌','🛍️','👑','💗','🎂'][stage];
    speech.textContent=s.speech;question.textContent=s.q;
    hint.textContent='Pilih satu jawaban yang paling tepat.';next.hidden=true;answers.innerHTML='';
    s.answers.forEach(([txt,ok])=>{
      const b=document.createElement('button');b.type='button';b.className='game-answer';b.textContent=txt;
      b.addEventListener('click',()=>choose(b,!!ok,s));answers.appendChild(b);
    });
  }
  function choose(button,ok,s){
    if(locked)return;
    if(!ok){card.classList.remove('shake');void card.offsetWidth;card.classList.add('shake');button.classList.add('chosen-wrong');showWrong(wrongMessages[wrongIndex%wrongMessages.length]);wrongIndex++;return;}
    locked=true;button.classList.add('chosen-correct');answers.querySelectorAll('button').forEach(b=>b.disabled=true);
    speech.textContent=s.right;character.textContent=['🥰','💑','👸','💖','🎊'][stage];
    hint.textContent='Jawaban benar! Satu langkah lebih dekat ke hadiah. ✨';
    next.textContent=stage===stages.length-1?'Selesaikan kuis ✨':'Lanjut ke pertanyaan berikutnya →';next.hidden=false;
  }
  next.addEventListener('click',()=>{
    stage++;
    if(stage<stages.length){render();}
    else{
      quiz.hidden=true;complete.hidden=false;label.textContent='ROYAL ACCESS GRANTED';progress.style.width='100%';character.textContent='👑';
      burstConfetti();
    }
  });
  $id('goToGift').addEventListener('click',()=>{
    finale.hidden=false;finale.scrollIntoView({behavior:'smooth',block:'start'});
    setTimeout(()=>{const box=$id('giftBox');box.focus?.();},500);
  });
})();
