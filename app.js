
// Simple quiz PWA app
let data;
let currentCategory=null;
let currentIndex=0;
let score=0;

async function loadData(){
  const res = await fetch('questions.json');
  data = await res.json();
  renderCategories();
}

function renderCategories(){
  const container = document.getElementById('categories');
  container.innerHTML = '';
  data.categories.forEach((cat, idx)=>{
    const btn = document.createElement('button');
    btn.className='cat-btn';
    btn.innerText = `${cat.emoji}  ${cat.title}`;
    btn.onclick = ()=> {
      document.querySelectorAll('.cat-btn').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      currentCategory = cat;
      document.getElementById('start-btn').disabled=false;
    };
    container.appendChild(btn);
  });
}

document.getElementById('start-btn').addEventListener('click', ()=> {
  if(!currentCategory) return;
  score=0; currentIndex=0;
  document.getElementById('category-select').classList.add('hidden');
  document.getElementById('quiz').classList.remove('hidden');
  showQuestion();
  updateXP();
});

document.getElementById('home-btn').addEventListener('click', ()=> {
  document.getElementById('quiz').classList.add('hidden');
  document.getElementById('category-select').classList.remove('hidden');
  document.getElementById('start-btn').disabled=true;
  document.querySelectorAll('.cat-btn').forEach(b=>b.classList.remove('active'));
  currentCategory=null;
});

document.getElementById('next-btn').addEventListener('click', ()=> {
  // next
  currentIndex++;
  if(currentIndex >= currentCategory.questions.length){
    showResult();
  } else {
    showQuestion();
  }
});

document.getElementById('restart-btn').addEventListener('click', ()=> {
  document.getElementById('result').classList.add('hidden');
  document.getElementById('category-select').classList.remove('hidden');
  document.getElementById('start-btn').disabled=true;
  document.querySelectorAll('.cat-btn').forEach(b=>b.classList.remove('active'));
  currentCategory=null;
  score=0; currentIndex=0;
  updateXP();
});

function showQuestion(){
  const q = currentCategory.questions[currentIndex];
  document.getElementById('q-index').innerText = `Question ${currentIndex+1}/${currentCategory.questions.length}`;
  document.getElementById('q-cat').innerText = currentCategory.title;
  document.getElementById('question-text').innerText = q.q;
  const opts = document.getElementById('options');
  opts.innerHTML = '';
  q.options.forEach((opt, idx)=>{
    const d = document.createElement('div');
    d.className='option';
    d.innerText = opt;
    d.onclick = ()=> handleAnswer(d, idx, q.a);
    opts.appendChild(d);
  });
}

function handleAnswer(elem, idx, correctIdx){
  // disable further clicking
  document.querySelectorAll('.option').forEach(o=>o.onclick=null);
  if(idx === correctIdx){
    elem.classList.add('correct');
    showToast('Correct ✅️', true);
    score++;
    // XP +1 shown as 🚘
    addXP(1);
  } else {
    elem.classList.add('wrong');
    showToast('Wrong ❌️', false);
    // reveal correct
    const opts = document.querySelectorAll('.option');
    if(opts[correctIdx]) opts[correctIdx].classList.add('correct');
  }
}

function showResult(){
  document.getElementById('quiz').classList.add('hidden');
  const res = document.getElementById('result');
  res.classList.remove('hidden');
  document.getElementById('result-text').innerText = `You scored ${score} / ${currentCategory.questions.length} (${Math.round(score/currentCategory.questions.length*100)}%)`;
}

function showToast(text, ok){
  // small temporary message
  const t = document.createElement('div');
  t.className='toast';
  t.innerText = text;
  document.body.appendChild(t);
  t.style.position='fixed';
  t.style.left='50%';
  t.style.bottom='22px';
  t.style.transform='translateX(-50%)';
  t.style.padding='10px 14px';
  t.style.borderRadius='8px';
  t.style.background= ok? 'rgba(20,100,40,0.9)':'rgba(120,20,20,0.9)';
  setTimeout(()=> t.remove(),1400);
}

function addXP(n){
  // store XP in localStorage
  const cur = Number(localStorage.getItem('autoverse_xp')||0);
  localStorage.setItem('autoverse_xp', String(cur + n));
  updateXP();
}

function updateXP(){
  const cur = Number(localStorage.getItem('autoverse_xp')||0);
  document.getElementById('xp').innerText = `${cur} 🚘`;
}

window.addEventListener('load', async ()=>{
  await loadData();
  updateXP();
  // register service worker
  if('serviceWorker' in navigator){
    navigator.serviceWorker.register('service-worker.js').catch(()=>{console.log('sw fail')});
  }
});
