(function(){
  const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  const html=document.documentElement;
  const lerp=(a,b,t)=>a+(b-a)*t;

  /* ---------- Intro (solo la primera visita de la sesión) ---------- */
  let preDelay=0;
  try{
    if(!reduce && !sessionStorage.msPre && $('.hero')){
      sessionStorage.msPre='1'; preDelay=3300;
      document.body.classList.add('pre-on');
      const pre=document.createElement('div'); pre.className='pre2';
      pre.innerHTML='<div class="pre2-top"></div><div class="pre2-bot"></div>'
        +'<div class="pre2-meta"><span>Benicalap · València</span><span>Hair &amp; Beauty</span></div>'
        +'<div class="pre2-c"><div class="pre2-logo"><img src="assets/img/logo-blanco.png" alt="MS Studio Hair &amp; Beauty"></div>'
        +'<div class="pre2-words"><span class="pre2-words-in"><span>Barbería</span><span>Estilo</span><span>Precisión</span><span>Carácter</span></span></div></div>'
        +'<div class="pre2-count"><b>0</b><i>%</i></div><button class="pre2-skip" type="button">Saltar</button><div class="pre2-bar"><i></i></div>';
      document.body.appendChild(pre);
      const num=$('.pre2-count b',pre), bar=$('.pre2-bar i',pre); let done=false;
      const finish=()=>{if(done)return;done=true;num.textContent='100';bar.style.transform='scaleX(1)';
        setTimeout(()=>{pre.classList.add('go');document.body.classList.remove('pre-on')},180);setTimeout(()=>pre.remove(),1500)};
      const t0=performance.now(), D=2600;
      const tick=t=>{if(done)return;const k=Math.min(1,(t-t0)/D),v=1-Math.pow(1-k,2.4);
        num.textContent=Math.round(v*100);bar.style.transform=`scaleX(${v})`;k<1?requestAnimationFrame(tick):finish()};
      requestAnimationFrame(tick);
      $('.pre2-skip',pre).addEventListener('click',finish);
    }
  }catch(e){}

  /* ---------- Transición entre páginas ---------- */
  const curtain=$('.curtain');
  if(curtain && !reduce){
    if(html.classList.contains('navin')){
      requestAnimationFrame(()=>requestAnimationFrame(()=>{html.classList.remove('navin');curtain.classList.add('out');try{sessionStorage.removeItem('msNav')}catch(e){}}));
    }
    addEventListener('pageshow',e=>{if(e.persisted){curtain.className='curtain'}});
    $$('a[href]').forEach(a=>{
      const h=a.getAttribute('href');
      if(!h||h.startsWith('#')||h.startsWith('http')||h.startsWith('mailto')||h.startsWith('tel')||a.target==='_blank')return;
      a.addEventListener('click',e=>{
        if(e.metaKey||e.ctrlKey||e.shiftKey)return;
        e.preventDefault();
        try{sessionStorage.msNav='1'}catch(x){}
        curtain.classList.remove('out');curtain.style.transition='none';curtain.style.transform='translateY(100%)';curtain.offsetHeight;
        curtain.style.transition='';curtain.style.transform='';curtain.classList.add('on');
        setTimeout(()=>location.href=h,520);
      });
    });
  }

  /* ---------- Cabecera + progreso ---------- */
  const nav=$('.nav'), prog=$('.progress'); let lastY=0;
  const onScroll=()=>{
    const y=scrollY; nav.classList.toggle('solid',y>60||document.body.classList.contains('hv-light'));
    nav.classList.toggle('hide',y>lastY&&y>500&&!$('.menu.open')); lastY=y;
    const max=document.documentElement.scrollHeight-innerHeight; if(prog)prog.style.transform=`scaleX(${max>0?y/max:0})`;
    $$('.page-hero>img').forEach(i=>{i.style.transform=`translateY(${Math.min(y,innerHeight)*.12}px) scale(1.04)`;i.style.animation='none';i.style.opacity=1});
    $$('.statement video').forEach(v=>{const r=v.parentElement.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)v.style.transform=`translateY(${(r.top-innerHeight/2)*-.12}px) scale(1.15)`});
    hscroll();
  };
  const burger=$('.burger'), menu=$('.menu');
  burger&&burger.addEventListener('click',()=>{burger.classList.toggle('open');menu.classList.toggle('open');document.body.style.overflow=menu.classList.contains('open')?'hidden':''});
  $$('.menu a').forEach(a=>a.addEventListener('click',()=>{burger.classList.remove('open');menu.classList.remove('open');document.body.style.overflow=''}));

  /* ---------- Galería horizontal anclada al scroll ---------- */
  const hs=$('.hscroll'); const hsTrack=hs&&$('.hs-track',hs), hsBar=hs&&$('.hs-prog i',hs);
  function hsSize(){ if(!hs)return; if(innerWidth<900){hs.style.height='auto';hsTrack.style.transform='';return}
    hs.style.height=(hsTrack.scrollWidth-innerWidth+innerHeight)+'px'; }
  function hscroll(){ if(!hs||innerWidth<900)return;
    const r=hs.getBoundingClientRect(), max=hs.offsetHeight-innerHeight; const p=Math.min(1,Math.max(0,-r.top/max));
    hsTrack.style.transform=`translate3d(${-p*(hsTrack.scrollWidth-innerWidth)}px,0,0)`; if(hsBar)hsBar.style.transform=`scaleX(${p})`; }
  addEventListener('resize',()=>{hsSize();hscroll()}); addEventListener('load',()=>{hsSize();hscroll()}); hsSize();
  addEventListener('scroll',onScroll,{passive:true}); onScroll();

  /* ---------- Titulares palabra a palabra ---------- */
  function split(el){let i=0;const walk=n=>{[...n.childNodes].forEach(c=>{
      if(c.nodeType===3){const f=document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(t=>{if(!t)return;if(/^\s+$/.test(t)){f.appendChild(document.createTextNode(' '))}
          else{const w=document.createElement('span');w.className='w';const s=document.createElement('i');s.textContent=t;s.style.setProperty('--i',i++);w.appendChild(s);f.appendChild(w)}});
        c.replaceWith(f)}
      else if(c.nodeType===1&&c.tagName!=='BR'&&!c.classList.contains('w'))walk(c)})};
    walk(el);el.classList.add('tsplit')}
  const splitIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('sin');splitIO.unobserve(e.target)}}),{threshold:.25});
  if(!reduce){
    $$('.h2:not(.hero .h2), .quote-big, .page-hero .h1').forEach(el=>{
      el.classList.remove('rv'); split(el);
      if(el.closest('.page-hero')) setTimeout(()=>el.classList.add('sin'),200+preDelay); else splitIO.observe(el);
    });
  }

  setInterval(()=>$$('.tsplit:not(.sin)').forEach(el=>{const r=el.getBoundingClientRect();if(r.top<innerHeight*.8&&r.bottom>innerHeight*.1)el.classList.add('sin')}),900);

  /* ---------- Revelado ---------- */
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  $$('.rv,.img-rv').forEach(el=>io.observe(el));
  setTimeout(()=>$$('.rv:not(.in),.img-rv:not(.in)').forEach(el=>{const r=el.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)el.classList.add('in')}),2500);

  /* ---------- Tarjetas: revelado, foco de luz e inclinación 3D ---------- */
  (function(){
    const cards=$$('.pillar,.review'); if(!cards.length)return;
    const cio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');cio.unobserve(e.target)}}),{threshold:.15});
    cards.forEach(c=>cio.observe(c));
    setTimeout(()=>cards.forEach(c=>{const r=c.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)c.classList.add('in')}),2600);
    if(!fine||reduce)return;
    cards.forEach(c=>{
      c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
        c.style.setProperty('--mx',x+'px');c.style.setProperty('--my',y+'px');
        c.style.setProperty('--ry',((x/r.width-.5)*9).toFixed(2)+'deg');c.style.setProperty('--rx',((y/r.height-.5)*-9).toFixed(2)+'deg')});
      c.addEventListener('pointerleave',()=>{c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')});
    });
  })();

  /* ---------- Contadores ---------- */
  const cio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;cio.unobserve(e.target);
    const el=e.target,to=parseFloat(el.dataset.count),dec=+(el.dataset.dec||0),suf=el.dataset.suf||'';let t0;
    const step=t=>{t0=t0||t;const k=Math.min(1,(t-t0)/1600),v=to*(1-Math.pow(1-k,4));el.textContent=v.toFixed(dec)+suf;if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}),{threshold:.6});
  if(!reduce)$$('[data-count]').forEach(el=>{el.textContent=(0).toFixed(+(el.dataset.dec||0))+(el.dataset.suf||'');cio.observe(el)});

  /* ---------- Reserva rápida ---------- */
  const sel=$('#quick-service'), go=$('#quick-go');
  if(sel&&go){const upd=()=>{go.href=sel.value};sel.addEventListener('change',upd);upd()}

  /* ---------- Antes y después ---------- */
  $$('.ba').forEach(ba=>{
    const after=$('.after',ba), line=$('.ba-line',ba), knob=$('.ba-knob',ba); let drag=false;
    const set=x=>{const r=ba.getBoundingClientRect(); const p=Math.max(0,Math.min(1,(x-r.left)/r.width))*100;
      after.style.clipPath=`inset(0 0 0 ${p}%)`; line.style.left=knob.style.left=p+'%'};
    ba.addEventListener('pointerdown',e=>{drag=true;ba.setPointerCapture(e.pointerId);set(e.clientX)});
    ba.addEventListener('pointermove',e=>{if(drag)set(e.clientX)});
    ba.addEventListener('pointerup',()=>drag=false);
    const demo=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){demo.disconnect();let t=0;const r=ba.getBoundingClientRect();
      const step=()=>{t+=.022;if(t>Math.PI*2||drag)return;set(r.left+r.width*(.5+Math.sin(t)*.32*(1-t/(Math.PI*2))));requestAnimationFrame(step)};step()}}),{threshold:.6});
    demo.observe(ba);
  });

  /* ---------- Reels ---------- */
  $$('.reel').forEach(r=>{
    const v=$('video',r); v.muted=true; v.loop=true; v.playsInline=true;
    const play=()=>{v.play().catch(()=>{});r.classList.add('playing')}, stop=()=>{v.pause();r.classList.remove('playing')};
    r.addEventListener('mouseenter',play); r.addEventListener('mouseleave',stop);
    r.addEventListener('click',()=>r.classList.contains('playing')?stop():play());
  });

  /* ---------- Lightbox ---------- */
  const lb=document.createElement('div'); lb.className='lightbox'; lb.innerHTML='<button aria-label="Cerrar">×</button><div></div>'; document.body.appendChild(lb);
  const close=()=>{lb.classList.remove('open');lb.lastChild.innerHTML=''};
  lb.addEventListener('click',e=>{if(e.target!==$('img',lb)&&e.target!==$('video',lb))close()});
  addEventListener('keydown',e=>{if(e.key==='Escape')close()});
  $$('[data-lb]').forEach(f=>f.addEventListener('click',()=>{
    const src=f.dataset.lb; lb.lastChild.innerHTML=/\.mp4$/.test(src)?`<video src="${src}" controls autoplay loop playsinline></video>`:`<img src="${src}" alt="">`; lb.classList.add('open')}));

  /* ---------- Estado abierto / cerrado (hora de Madrid) ---------- */
  (function(){
    const st=$('#status'); if(!st)return;
    const H={1:[[600,810],[930,1200]],2:[[600,810],[930,1200]],3:[[600,810],[930,1200]],4:[[600,810],[930,1200]],5:[[600,810],[930,1200]],6:[[600,840]],0:[]};
    const DN=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
    const hm=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
    const pi=$('.pole3 img',st);
    function poleVid(closed){ if(!pi)return; const want=closed?'assets/img/poste-quieto.webp':'assets/img/poste-animado.webp'; if(!pi.src.endsWith(want))pi.src=want }
    function calc(){
      const f=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Madrid',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date());
      const g=t=>f.find(p=>p.type===t).value; const wd=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(g('weekday'));
      const now=(+g('hour')%24)*60+(+g('minute'));
      const cur=(H[wd]||[]).find(r=>now>=r[0]&&now<r[1]);
      let t1,t2,cls='';
      if(cur){const left=cur[1]-now; t1='Abierto ahora'; t2=left<=30?'Cierra en '+left+' min':'Hasta las '+hm(cur[1]); if(left<=30)cls='soon'}
      else{
        const nx=(H[wd]||[]).find(r=>r[0]>now);
        t1='Cerrado'; cls='closed';
        if(nx)t2='Abrimos hoy a las '+hm(nx[0]);
        else{for(let d=1;d<=7;d++){const w=(wd+d)%7;if(H[w].length){t2='Abrimos '+(d===1?'mañana':'el '+DN[w])+' a las '+hm(H[w][0][0]);break}}}
      }
      st.className='status '+cls; poleVid(cls==='closed'); $('b',st).textContent=t1; $('small',st).textContent=t2;
      st.setAttribute('aria-label',t1+'. '+t2);
    }
    calc(); setInterval(calc,60000);
  })();

  /* ---------- Selector de portadas (demostración) ---------- */
  (function(){
    const pick=$('#hvPick'); if(!pick)return;
    const heroes=$$('.hero[data-v],.hv'); const label=$('#hvName');
    function setHero(n){
      heroes.forEach(h=>{const on=(h.dataset.v||'0')===String(n);
        if(h.classList.contains('hv'))h.classList.toggle('on',on);else h.classList.toggle('off',!on);
        $$('video',h).forEach(v=>{if(on){v.play().catch(()=>{})}else v.pause()})});
      const cur=heroes.find(h=>(h.dataset.v||'0')===String(n)); document.body.classList.toggle('hv-light',!!(cur&&cur.dataset.light));
      $$('button',pick).forEach(b=>b.classList.toggle('on',b.dataset.n===String(n)));
      label.textContent=n==0?'Actual':(cur?cur.dataset.name:''); try{localStorage.msHero=n}catch(e){}
      scrollTo(0,0); onScroll(); setTimeout(()=>{hsSize();hscroll()},50);
    }
    $$('button',pick).forEach(b=>b.addEventListener('click',()=>setHero(b.dataset.n)));
    const q=new URLSearchParams(location.search).get('hero'); let n=q;
    if(n===null){try{n=localStorage.msHero}catch(e){}}
    if(n!==null&&n!==undefined&&n!=='0')setHero(n);
  })();

  /* ---------- Horario: marcar hoy ---------- */
  const d=new Date().getDay(); $$('.hours li').forEach(li=>{if(+li.dataset.d===d)li.classList.add('today')});

  /* ---------- Solo con ratón: cursor, imanes, vista previa, parallax ---------- */
  if(fine && !reduce){
    const cur=document.createElement('div'); cur.className='cur'; cur.innerHTML='<div class="cur-dot"></div><div class="cur-ring"><span></span></div>'; document.body.appendChild(cur);
    const dot=$('.cur-dot',cur), ring=$('.cur-ring',cur), lab=$('span',ring);
    let mx=-100,my=-100,rx=-100,ry=-100,peekOn=false,px=0,py=0;
    const peek=document.createElement('div'); peek.className='peek'; peek.innerHTML='<img alt="">'; document.body.appendChild(peek);
    addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;dot.style.transform=`translate3d(${mx}px,${my}px,0)`});
    addEventListener('mouseleave',()=>cur.classList.add('off')); addEventListener('mouseenter',()=>cur.classList.remove('off'));
    const tick=()=>{rx=lerp(rx,mx,.16);ry=lerp(ry,my,.16);ring.style.transform=`translate3d(${rx}px,${ry}px,0)`;
      if(peekOn){px=lerp(px,mx,.14);py=lerp(py,my,.14);peek.style.transform=`translate3d(${px}px,${py}px,0) translate(-50%,-50%) rotate(${(mx-px)*.06}deg)`}
      requestAnimationFrame(tick)}; tick();
    const hoverables='a,button,.btn,select,.svc,.reel,[data-lb],.ba,.hs-card';
    document.addEventListener('mouseover',e=>{const t=e.target.closest(hoverables);
      if(!t){cur.classList.remove('big');lab.textContent='';return}
      cur.classList.add('big'); const l=t.closest('.reel')?'Play':t.closest('[data-lb],.hs-card')?'Ver':t.closest('.ba')?'Arrastra':''; lab.textContent=l; cur.classList.toggle('lab',!!l)});

    // imanes en botones
    $$('.btn,.badge').forEach(b=>{
      b.addEventListener('mousemove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.22}px,${(e.clientY-r.top-r.height/2)*.32}px)`});
      b.addEventListener('mouseleave',()=>{b.style.transform=''});
    });

    // vista previa flotante en servicios
    const pimg=$('img',peek);
    $$('.svc[data-img]').forEach(s=>{
      s.addEventListener('mouseenter',()=>{pimg.src=s.dataset.img;if(!peekOn){px=mx;py=my}peekOn=true;peek.classList.add('on')});
      s.addEventListener('mouseleave',()=>{peekOn=false;peek.classList.remove('on')});
    });

    // parallax del banner de portada
    const hero=$('.hero'), cols=$('.reel-cols');
    if(hero&&cols)hero.addEventListener('mousemove',e=>{const x=(e.clientX/innerWidth-.5),y=(e.clientY/innerHeight-.5);cols.style.transform=`translate3d(${x*-28}px,${y*-22}px,0)`});
  }

  /* ig feed: reproducir al pasar el cursor */
  $$('.igt').forEach(t=>{const v=$('video',t);if(!v)return;
    const go=()=>{t.classList.add('on');v.currentTime=0;v.play().catch(()=>{})},stop=()=>{t.classList.remove('on');v.pause()};
    t.addEventListener('mouseenter',go);t.addEventListener('mouseleave',stop);t.addEventListener('focus',go);t.addEventListener('blur',stop)});

  /* galería acordeón */
  $$('.acc').forEach(a=>{const ps=$$('.acc-p',a);const set=p=>{ps.forEach(x=>x.classList.toggle('on',x===p))};
    ps.forEach(p=>{p.addEventListener('mouseenter',()=>{if(fine)set(p)});p.addEventListener('click',()=>set(p));p.addEventListener('focus',()=>set(p))})});

  /* panel de servicios (escritorio) */
  (function(){
    const mp=$('#mp'), lk=$('.menu a[href="servicios.html"]'), hd=$('header.nav'); if(!mp||!lk)return;
    let t; const open=()=>{if(innerWidth<=1080)return;clearTimeout(t);mp.classList.add('open');mp.setAttribute('aria-hidden','false')};
    const close=()=>{t=setTimeout(()=>{mp.classList.remove('open');mp.setAttribute('aria-hidden','true')},180)};
    lk.addEventListener('mouseenter',open);lk.addEventListener('focus',open);
    mp.addEventListener('mouseenter',open);
    [lk,mp].forEach(e=>e.addEventListener('mouseleave',close));
    hd.addEventListener('focusout',e=>{if(!hd.contains(e.relatedTarget))close()});
    addEventListener('keydown',e=>{if(e.key==='Escape'){mp.classList.remove('open')}});
    addEventListener('scroll',()=>{mp.classList.remove('open')},{passive:true});
  })();
})();
