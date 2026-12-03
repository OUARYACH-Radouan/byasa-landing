(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const menu = document.querySelector('#site-menu');
  const toggle = document.querySelector('.menu-toggle');
  function closeMenu(returnFocus = false) {
    menu.classList.remove('is-open');toggle.setAttribute('aria-expanded','false');
    if (returnFocus) toggle.focus();
  }
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded',String(open));menu.classList.toggle('is-open',open);
  });
  menu.querySelectorAll('a').forEach(link => link.addEventListener('click',() => closeMenu()));
  document.addEventListener('keydown',e => {if(e.key === 'Escape' && menu.classList.contains('is-open')) closeMenu(true);});
  document.addEventListener('click',e => {if(!e.target.closest('.bar')) closeMenu();});
  matchMedia('(min-width: 901px)').addEventListener('change',e => {if(e.matches)closeMenu();});

  // Sections reveal once. Content stays visible without JS or reduced-motion support.
  if ('IntersectionObserver' in window) {
    const items=[...document.querySelectorAll('.head, .hero-showcase, .real-life, .steps li, #questions, .final')];
    const observer=new IntersectionObserver(entries => entries.forEach(entry => {
      if(!entry.isIntersecting)return;
      entry.target.removeAttribute('data-pending');observer.unobserve(entry.target);
    }),{threshold:.08});
    items.forEach(item => {if(!reduced.matches){item.classList.add('reveal');item.setAttribute('data-pending','');observer.observe(item);}});
    const phone=document.querySelector('.hero-phone');
    new IntersectionObserver(entries=>entries.forEach(e=>phone.classList.toggle('is-visible',e.isIntersecting)),{threshold:.3}).observe(phone);
    reduced.addEventListener('change',e=>{if(e.matches){items.forEach(item=>item.removeAttribute('data-pending'));observer.disconnect();}});
  }

  const gallery=document.querySelector('#result-gallery');
  const cards=[...gallery.querySelectorAll('figure')];
  const previous=document.querySelector('[data-gallery-prev]'), next=document.querySelector('[data-gallery-next]');
  let active=0, galleryFrame=0;
  function updateGallery(){
    const left=gallery.getBoundingClientRect().left;
    active=cards.reduce((best,card,index)=>Math.abs(card.getBoundingClientRect().left-left)<Math.abs(cards[best].getBoundingClientRect().left-left)?index:best,0);
    previous.disabled=active===0;next.disabled=active===cards.length-1;
    document.querySelector('.gallery-count').textContent=`${active+1} / ${cards.length}`;
  }
  function moveGallery(step){
    const target=cards[Math.max(0,Math.min(cards.length-1,active+step))];
    gallery.scrollBy({left:target.getBoundingClientRect().left-gallery.getBoundingClientRect().left-2,behavior:reduced.matches?'instant':'smooth'});
  }
  previous.addEventListener('click',()=>moveGallery(-1));next.addEventListener('click',()=>moveGallery(1));
  gallery.addEventListener('scroll',()=>{if(!galleryFrame)galleryFrame=requestAnimationFrame(()=>{updateGallery();galleryFrame=0;});},{passive:true});
  gallery.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();moveGallery(e.key==='ArrowRight'?1:-1);}});
  window.addEventListener('resize',updateGallery);updateGallery();

  document.querySelectorAll('input[name=cas]').forEach(radio=>radio.addEventListener('change',()=>{
    const phone=document.querySelector('#phone');phone.classList.remove('result-flash');
    requestAnimationFrame(()=>phone.classList.add('result-flash'));
  }));

  const dock=document.querySelector('.download-dock');
  const android=isAndroidPhone(navigator);
  if(android){document.body.classList.add('has-download-dock');document.documentElement.style.scrollPaddingBottom='110px';}
  let frame=0;
  function updateScroll(){
    frame=0;
    const max=document.documentElement.scrollHeight-innerHeight;
    document.querySelector('.reading-progress span').style.transform=`scaleX(${max>0?Math.min(1,scrollY/max):0})`;
    const first=document.querySelector('.hero-gate').getBoundingClientRect();
    const last=document.querySelector('#telecharger').getBoundingClientRect();
    const focused=dock.contains(document.activeElement);
    dock.hidden=!(android && innerWidth<=700 && (focused || (first.bottom<20 && last.top>innerHeight)));
  }
  window.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(updateScroll);},{passive:true});
  window.addEventListener('resize',updateScroll);dock.addEventListener('focusout',()=>setTimeout(updateScroll,0));updateScroll();
})();
