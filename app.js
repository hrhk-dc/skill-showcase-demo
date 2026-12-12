(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;

/* ヘッダー・ドロワー */
const hd=$('#hd'),fix=$('#fix'),burger=$('#burger'),drawer=$('#drawer');
const onScroll=()=>{const y=scrollY;hd.classList.toggle('on',y>30);fix.classList.toggle('show',y>innerHeight*.8&&!inView($('#contact')))};
const inView=e=>{const r=e.getBoundingClientRect();return r.top<innerHeight*.9&&r.bottom>0};
function setDrawer(o){drawer.classList.toggle('open',o);burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?'メニューを閉じる':'メニューを開く');document.body.style.overflow=o?'hidden':''}
burger.onclick=()=>setDrawer(!drawer.classList.contains('open'));
$$('a',drawer).forEach(a=>a.onclick=()=>setDrawer(false));
addEventListener('keydown',e=>{if(e.key==='Escape'){setDrawer(false)}});

/* 出現（IntersectionObserver）＋カウントアップ */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);$$('[data-count]',e.target).forEach(count)}}),{threshold:.15});
$$('.rv').forEach(e=>io.observe(e));
function count(el){const to=+el.dataset.count;if(RM){el.textContent=to;return}const t0=performance.now();el.textContent=0;
  (function f(t){const p=Math.min(1,(t-t0)/1200);el.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)})(t0)}

/* 豆の浮遊と視差（スクロール／ポインタ。reduced-motionでは配置のみ） */
const beans=$('#beans');
if(beans){for(let i=0;i<9;i++){const b=document.createElementNS('http://www.w3.org/2000/svg','svg');b.setAttribute('viewBox','0 0 32 32');b.classList.add('bean');b.dataset.s=(8+i*4);
  b.style.left=(5+(i*37)%88)+'%';b.style.top=(8+(i*53)%80)+'%';b.style.transform=`rotate(${i*40}deg)`;b.innerHTML='<ellipse cx="16" cy="16" rx="8" ry="12" fill="#8A6444" transform="rotate(30 16 16)"/><path d="M12 22c4-3 6-9 9-12" stroke="#FAF6EC" stroke-width="1.6" fill="none" stroke-linecap="round"/>';beans.appendChild(b)}}
const pars=[...$$('.bean'),$('#cup')].filter(Boolean),scenes=$$('[data-par]');
let tick=false;
function frame(){tick=false;const y=scrollY;
  if(!RM){$$('.bean').forEach(b=>{const s=+b.dataset.s;b.style.translate=`0 ${-y*s/100}px`});
    $('#cup').style.translate=innerWidth<768?`0 ${-y*.06}px`:'';
    scenes.forEach(sc=>{const r=sc.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;const c=(r.top+r.height/2-innerHeight/2)/innerHeight;
      $$('.l',sc).forEach(l=>l.style.transform=`translateY(${c*l.dataset.s*-1.2}px)`)})}
  onScroll()}
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(frame)}},{passive:true});frame();
if(fine&&!RM){const cup=$('#cup');addEventListener('pointermove',e=>{const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;cup.style.transform=`translate(${x*-16}px,${y*-12}px)`},{passive:true});
  $$('.tilt').forEach(c=>{c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.setProperty('--ry',x*8+'deg');c.style.setProperty('--rx',-y*8+'deg')});
    c.addEventListener('pointerleave',()=>{c.style.removeProperty('--rx');c.style.removeProperty('--ry')})})}

/* タブ（矢印キー対応） */
const tabs=$$('[role=tab]'),seg=$('#seg');
function pick(i,focus){tabs.forEach((t,k)=>{const on=k===i;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;$('#'+t.getAttribute('aria-controls')).hidden=!on});seg.style.setProperty('--i',i);if(focus)tabs[i].focus()}
tabs.forEach((t,i)=>{t.onclick=()=>pick(i);t.onkeydown=e=>{const n=tabs.length;if(e.key==='ArrowRight')pick((i+1)%n,1);else if(e.key==='ArrowLeft')pick((i+n-1)%n,1);else return;e.preventDefault()}});

/* FAQ */
$$('.qa button').forEach(b=>b.onclick=()=>{const open=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',!open);$('#'+b.getAttribute('aria-controls')).classList.toggle('open',!open)});

/* フォーム：blurで初回検証→エラー後は入力ごと再検証。必須未入力は送信時 */
const f=$('#f'),sum=$('#sum'),sub=$('#sub'),live=$('#live');
const rules={
  name:v=>v.trim()?'':'お名前を入力してください。',
  mail:v=>{v=v.trim();if(!v)return'メールアドレスを入力してください。';return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)?'':'メールアドレスの形式を確認してください。例：name@example.com'},
  tel:v=>{v=v.replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).replace(/[-\s]/g,'');return !v||/^\+?\d{9,12}$/.test(v)?'':'数字だけで9〜12桁になるようご確認ください。'},
  body:v=>v.trim().length>=10?'':'日時と人数、または豆の好みを10文字以上でお書きください。'
};
const touched={};
function check(k,show=true){const w=$(`[data-f=${k}]`),i=$('input,textarea',w),m=$('.msg',w);const e=rules[k](i.value);
  if(!show)return!e;if(!i.value.trim()&&k==='tel'){w.removeAttribute('data-v');m.textContent='';i.removeAttribute('aria-invalid');return true}
  w.dataset.v=e?'bad':'good';m.textContent=e||'入力できています。';i.setAttribute('aria-invalid',!!e);return!e}
Object.keys(rules).forEach(k=>{const i=$(`[data-f=${k}] :is(input,textarea)`);
  i.addEventListener('blur',()=>{if(i.value||touched[k]){touched[k]=1;check(k)}});
  i.addEventListener('input',()=>{if($(`[data-f=${k}]`).dataset.v==='bad'||touched[k])check(k)})});
f.addEventListener('submit',e=>{e.preventDefault();if(sub.dataset.state==='loading')return;
  const bad=Object.keys(rules).filter(k=>!check(k));
  if(bad.length){sum.textContent=`入力を確認してください（${bad.length}件）。各項目の下に直し方を表示しています。`;sum.classList.add('show');$(`[data-f=${bad[0]}] :is(input,textarea)`).focus();return}
  sum.classList.remove('show');sub.dataset.state='loading';sub.setAttribute('aria-busy','true');live.textContent='送信しています';
  setTimeout(()=>{sub.dataset.state='success';sub.removeAttribute('aria-busy');live.textContent='送信しました';
    setTimeout(()=>{f.style.display='none';const d=$('#done');d.classList.add('show');d.focus();d.scrollIntoView({block:'center',behavior:RM?'auto':'smooth'})},900)},1400)});
$('#again').onclick=()=>{f.reset();$$('.fld').forEach(w=>{w.removeAttribute('data-v');$('.msg',w).textContent=''});Object.keys(touched).forEach(k=>delete touched[k]);sub.dataset.state='idle';$('#done').classList.remove('show');f.style.display='';$('#name').focus()};
})();
