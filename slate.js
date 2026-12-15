const opening = document.querySelector('#opening');
const slate = document.querySelector('#slate');
const collection = document.querySelector('#collection');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let navigationTimer;
function cancelTransition(){
  clearTimeout(navigationTimer);
  opening.classList.remove('zoom');
}
function route(){
  cancelTransition();
  const films=['#films','#gallery'].includes(location.hash);
  opening.hidden=films;
  collection.hidden=!films;
  window.scrollTo(0,0);
  if(films){
    window.dispatchEvent(new Event('resize'));
    collection.querySelector('.active')?.focus({preventScroll:true});
  }else if(location.hash==='#intro'){
    slate.focus({preventScroll:true});
  }
}
function openDestination(destination){
  if(opening.classList.contains('zoom'))return;
  if(calm.matches){location.assign(destination);return}
  clearTimeout(leave);
  opening.classList.add('zoom');
  navigationTimer=setTimeout(()=>location.assign(destination),760);
}
slate.onclick=()=>openDestination('#films');
document.querySelector('#enter').onclick=()=>openDestination('#films');
window.addEventListener('pagehide',()=>clearTimeout(navigationTimer));
window.addEventListener('pageshow',e=>{
  if(e.persisted){cancelTransition(); resetPreview();}
});
document.querySelector('#skip').onclick=()=>location.hash='films';
window.addEventListener('hashchange',route);
window.addEventListener('load',route);
route();

// Each link can open normally, even when the preview host is unavailable.
const backdrop = document.querySelector('#backdrop');
const targets = document.querySelectorAll('#targets a, #slate');
let target, preload, player, leave, cleanup;
const videoOrigin = 'https://www.youtube.com';
function resetPreview(){
  if(opening.classList.contains('zoom'))return;
  clearTimeout(leave);
  clearTimeout(preload);
  target?.classList.remove('targeted');
  target = null;
  opening.classList.remove('aim');
  for(const prop of ['--travel','--lift','--factor'])opening.style.removeProperty(prop);
  document.querySelector('#legend').textContent='REAL ESTATE FILMS';
  clearTimeout(cleanup);
  cleanup=setTimeout(clearMedia, 680);
}
function clearMedia(){
  clearTimeout(cleanup);
  if (player?.tagName === 'VIDEO') {
    player.pause();
    player.removeAttribute('src');
    player.load();
  }
  backdrop.replaceChildren();
  player = null;
}
function aim(link){
  clearTimeout(leave);
  if (target === link || calm.matches || opening.hidden || opening.classList.contains('zoom')) return;
  resetPreview();
  clearMedia();
  target = link;
  const number = link === slate ? 0 : Array.from(targets).indexOf(link);
  document.querySelector('#legend').textContent=['LUXURY TOUR','AI STYLE','BASIC TOUR','BASIC REEL'][number];
  link.classList.add('targeted');
  const box = link.getBoundingClientRect();
  // Measure the stationary button so an in-flight board never affects its next destination.
  const anchor = slate.getBoundingClientRect();
  const x = box.left + box.width / 2;

  const edge = Math.min(x, innerWidth-x);
  opening.style.setProperty('--travel', (x-anchor.left-anchor.width/2)+'px');
  // Place the link over the take number, below the wordmark (divider at SVG y=295).
  const factor = Math.min(.52, (edge*2-8)/anchor.width, Math.max(.20,(box.top-84)/anchor.width/1.13));
  const unit = anchor.height * factor / 480;
  const y = Math.min(box.top + box.height / 2 - 121 * unit, box.top - 6 - 55 * unit);
  opening.style.setProperty('--lift', (y-anchor.top-anchor.height/2)+'px');
  opening.style.setProperty('--factor', factor);
  opening.classList.add('aim');
  const id = link.dataset.film;
  const vertical = link.hasAttribute('data-vertical');
  backdrop.classList.toggle('vertical-preview',vertical);
  backdrop.style.backgroundImage='url("previews/'+id+'.jpg")';
  preload = setTimeout(()=>{
    const clip = document.createElement('video');
    player = clip;
    clip.muted = true;
    clip.loop = true;
    clip.playsInline = true;
    clip.addEventListener('playing',()=>clip.classList.add('ready'));
    function fallback(){
      if (player !== clip || target !== link) return;
      const embed = document.createElement('iframe');
      player = embed;
      embed.title='Muted preview';
      embed.tabIndex=-1;
      embed.allow='autoplay; encrypted-media';
      embed.src = videoOrigin+'/embed/'+id+'?autoplay=1&mute=1&controls=0&playsinline=1&loop=1&playlist='+id+'&enablejsapi=1&rel=0&origin='+encodeURIComponent(location.origin);
      embed.onload=()=>embed.contentWindow?.postMessage(JSON.stringify({event:'listening',id:1}),videoOrigin);
      backdrop.replaceChildren(embed);
    }
    clip.addEventListener('error',fallback,{once:true});
    clip.src = 'previews/'+id+'.webm';
    backdrop.append(clip);
    clip.play().catch(fallback);
  },180);
}
window.addEventListener('message',event=>{
  if(!player || event.origin!==videoOrigin || event.source!==player.contentWindow)return;
  let data;
  try{ data=JSON.parse(event.data); }catch{return}
  if(data?.info?.playerState===1 || data?.info?.currentTime>0)player.classList.add('ready');
  if(data?.event==='onError')player.classList.remove('ready');
});
for(const link of targets){
  link.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')aim(link)});
  link.addEventListener('pointerleave',()=>{leave=setTimeout(resetPreview,95)});
  link.addEventListener('focus',()=>{if(link.matches(':focus-visible'))aim(link)});
  link.addEventListener('blur',resetPreview);
  if(link !== slate) link.addEventListener('click',event=>{
    if(event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return;
    event.preventDefault();
    aim(link);
    openDestination(link.href);
  });
}
for(const event of ['pagehide','blur','hashchange','resize']) window.addEventListener(event,resetPreview);
document.addEventListener('visibilitychange',resetPreview);
calm.addEventListener('change',resetPreview);
