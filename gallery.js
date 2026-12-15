const films = [
  ['oJ46C5eqNpo','Basic tour'],['QPuhbXF5DRM','Premium tour'],['jEX2y0xW57w','Luxury tour'],
  ['KWgmaDdZSxc','Basic reel'],['DleGmOd0dbg','3D text reel'],['wIZSION4_bs','AI reel']
];
const byId = id => document.getElementById(id);
const track = byId('track'), modal = document.querySelector('dialog');
const wrap = i => (i + films.length) % films.length;
let current = 1, start = null, ignoreClick = false;
const slides = films.map(([id,name],i)=>{
  const slide = document.createElement('button');
  slide.className = i>2 ? 'slide reel' : 'slide';
  slide.innerHTML = '<img draggable="false" alt=""><span>▶</span><b></b>';
  slide.querySelector('img').src = 'https://img.youtube.com/vi/'+id+'/'+(i>2?'hq':'maxres')+'default.jpg';
  slide.querySelector('b').textContent = i>2?'Play reel · 9:16':'Play film · 16:9';
  slide.onclick = e=>{
    if(ignoreClick && e.detail) return;
    i===current ? play() : select(i);
  };
  track.append(slide);
  const dot = document.createElement('button');
  const thumb = slide.querySelector('img').cloneNode();
  slide.dataset.preview = dot.dataset.preview = id;
  dot.append(thumb);
  dot.ariaLabel = 'Select '+name;
  dot.onclick = ()=>select(i);
  byId('dots').append(dot);
  return slide;
});
function position(){
  const widths = slides.map(s=>s.offsetWidth);
  slides.forEach((s,i)=>{
    const delta = wrap(i-current+3)-3, d = Math.abs(delta), dir = Math.sign(delta);
    let offset = 0;
    if(d){
      offset = widths[current]/2 + widths[i]*(d===1?.414:.33) + Math.min(innerWidth*.02,32)*d;
      if(d>1) offset += widths[wrap(current+dir)]*.83;
    }
    s.style.setProperty('--x',dir*offset+'px');
    s.style.setProperty('--angle',-dir*24+'deg');
    s.style.setProperty('--size',[1,.82,.65,.5][d]);
    const previous = Number(s.dataset.delta);
    if(Math.abs(previous-delta)>2) {
      // Reposition wrapped films behind the visible strip.
      s.style.transition='none';
      s.style.opacity=0;
      void s.offsetWidth;
      s.style.transition='';
    }
    s.dataset.delta=delta;
    s.style.opacity = d===3?0:1;
    s.style.pointerEvents = d===3?'none':'auto';
    s.style.zIndex = 4-d;
  });
}
function select(i, hovering=false){
  if(!hovering) stopHover();
  const focused = slides.includes(document.activeElement);
  current = wrap(i);
  slides.forEach((s,j)=>{
    s.classList.toggle('active',j===current);
    s.tabIndex = j===current ? 0 : -1;
    s.ariaLabel = (j===current?'Play ':'Select ')+films[j][1];
    byId('dots').children[j].setAttribute('aria-current',j===current);
  });
  byId('title').textContent = films[current][1];
  byId('count').textContent = '0'+(current+1)+' / 06';
  byId('quote').href = 'contact.html?style='+films[current][0];
  position();
  if(focused) slides[current].focus({preventScroll:true});
}
function play(){
  stopHover();
  const [id,name] = films[current];
  const player = document.createElement('iframe');
  player.title = name;
  player.allow = 'autoplay; fullscreen';
  if(current>2) player.className='portrait';
  player.src='https://www.youtube.com/embed/'+id+'?autoplay=1&playsinline=1';
  byId('screen').replaceChildren(player);
  modal.querySelector('strong').textContent=name;
  const [external,quote] = modal.querySelectorAll('a');
  external.href='https://youtu.be/'+id;
  quote.href=byId('quote').href;
  modal.showModal();
}
modal.querySelector('button').onclick = ()=>modal.close();
modal.onclose = ()=>byId('screen').replaceChildren();
byId('prev').onclick = ()=>select(current-1);
byId('next').onclick = ()=>select(current+1);
window.addEventListener('resize',position);
window.addEventListener('keydown',e=>{
  if(!collection.hidden && !modal.open && ['ArrowLeft','ArrowRight'].includes(e.key)) select(current+(e.key==='ArrowLeft'?-1:1));
});
track.onpointerdown = e=>{
  if(!e.isPrimary || e.button!==0)return;
  stopHover();
  start = e.clientX;
  ignoreClick = false;
  e.target.setPointerCapture(e.pointerId);
};
track.onpointermove = e=>{
  if(start===null || !e.isPrimary)return;
  const dx = e.clientX-start;
  if(Math.abs(dx)>7) ignoreClick=true;
  if(ignoreClick){
    track.classList.add('dragging');
    track.style.setProperty('--drag',dx*.56+'px');
  }
};
track.onpointerup = track.onpointercancel = e=>{
  if(start===null || !e.isPrimary)return;
  const dx = e.clientX-start;
  start=null;
  track.classList.remove('dragging');
  track.style.removeProperty('--drag');
  if(e.type==='pointerup' && Math.abs(dx)>36){
    ignoreClick=true;
    select(current-Math.sign(dx));
  }
};

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let direction = 0, timer, delay;
function stopHover(){
  clearTimeout(timer);
  direction = 0;
}
function advance(){
  if(!direction || modal.open || document.hidden || start!==null || reduced.matches) return stopHover();
  select(current+direction,true);
  timer = setTimeout(advance,delay);
}
function follow(event){
  if(event.pointerType!=='mouse' || event.buttons || modal.open || start!==null || reduced.matches) return;
  const rect = track.getBoundingClientRect();
  const x = (event.clientX-rect.left)/rect.width - .5;
  const edge = Math.min(.5,slides[current].offsetWidth/rect.width/2+.009);
  if(Math.abs(x)<edge) return stopHover();
  delay = Math.round(1420-670*(Math.abs(x)-edge)/(.5-edge));
  if(direction===Math.sign(x)) return;
  stopHover();
  direction=Math.sign(x);
  timer=setTimeout(advance,260);
}
track.addEventListener('pointermove',follow);
track.addEventListener('pointerleave',stopHover);
window.addEventListener('blur',stopHover);
window.addEventListener('scroll',stopHover);
document.addEventListener('visibilitychange',stopHover);
reduced.addEventListener('change',stopHover);
select(current);
