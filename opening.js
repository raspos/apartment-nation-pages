// One playhead for the native film, keyboard, touch, and camera flight.
window.Opening=function(cover,queue,L,identity){
  const find=s=>cover.querySelector(s)
  const cinema=Cinema(find('.plates'),queue),copy=find('.hero-copy'),shade=find('.vignette')
  const play=find('#film-play'),next=find('.scroll')
  // Mobile WebViews can report a scroll several video frames late. The cover
  // is fixed, so keep its scroll coordinate virtual until control changes.
  const touch=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches
  const pinned=()=>touch&&auto&&!glide
  const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
  let width=1,height=1,still=false,auto=false,last=0,frame=0,cursor=0,glide=null,touched=false
  // The initial layout measures the cover before the chapter jump. On a
  // deep link, wait for a visible cover *after* that first layout before
  // attaching an MP4 or decoding an embedded stream in the offline edition.
  let onFinish=()=>{}
  let deferFilm=!!location.hash&&!window.captureFilm,layoutReady=false
  function describe(){
    const label=auto?L('오프닝 일시 정지','Pause opening'):
      cursor>=2.64?L('오프닝 다시 보기','Replay film'):L('오프닝 재생','Play opening')
    const icon=auto?'M5 4h4v16H5zM15 4h4v16h-4z':cursor>=2.64?
      'M12 4a8 8 0 1 1-7.55 10.6L6.4 14a6 6 0 1 0 1.2-6H11v2H4V3h2v3.68A7.95 7.95 0 0 1 12 4Z':'M7 4v16l13-8z'
    play.querySelector('path').setAttribute('d',icon)
    play.setAttribute('aria-label',label);play.title=label
  }
  function pause(){
    const align=pinned()
    cancelAnimationFrame(frame);cinema.stop();auto=false;glide=null;describe()
    if(align)step()
  }
  function step(){
    if(!pinned())scrollTo(0,Math.round(cursor*height))
    queue()
  }
  function finish(){
    if(!auto)return
    cursor=cinema.end
    if(!pinned())step()
    pause()
    onFinish()
  }
  cinema.video.addEventListener('ended',()=>{
    if(!glide&&cinema.video.ended)finish()
  })
  function tick(time){
    if(!auto)return
    if(glide){
      glide.elapsed+=Math.min(92,Math.max(0,time-last))
      const path=glide.q>4?regionalPull(glide.elapsed/glide.duration):smooth(0,glide.duration,glide.elapsed)
      cursor=glide.from+(glide.q-glide.from)*path
      last=time;step()
      if(glide.elapsed>=glide.duration){
        if(glide.q===cinema.end)finish()
        else pause()
        return
      }
    }else{
      const q=cinema.time()
      if(q===null){pause();return}
      if(q>=cinema.end){finish();return}
      cursor=q;step()
    }
    frame=requestAnimationFrame(tick)
  }
  function go(q){
    pause()
    if(still){scrollTo({top:q*height,behavior:'instant'});return}
    cursor=scrollY/height
    glide={from:cursor,q,elapsed:0,duration:q===4?4900:q>4?3600:1500}
    last=performance.now();auto=true;describe();frame=requestAnimationFrame(tick)
  }
  function start(resuming=false){
    if(still||auto)return
    cursor=scrollY/height
    if(!resuming&&cursor>=2.64){cursor=0;step()}
    auto=cinema.start(cursor);describe()
    if(auto)frame=requestAnimationFrame(tick)
  }
  play.onclick=()=>auto?pause():start()
  next.onclick=()=>go(still||scrollY/height>2.535?4:cinema.end)
  for(const type of ['wheel','pointerdown','touchstart','keydown']){
    addEventListener(type,e=>{
      if(type!=='wheel'&&e.target.closest?.('#score-toggle'))return
      touched=true
      if(auto&&(!(e.target instanceof Node)||!play.contains(e.target)||type==='wheel'||
          (type==='keydown'&&!['Enter',' '].includes(e.key))))pause()
    },{passive:true})
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  function size(w,h,dpr,lite,reduce){
    width=w;height=h;still=reduce||lite
    if(!deferFilm)cinema.size(w,h,still)
    play.hidden=still
    describe()
  }
  function draw(q){
    if(deferFilm){
      if(!layoutReady)return
      deferFilm=false
      cinema.size(width,height,still)
    }
    const title=still?1:smooth(2.535,2.637,q)*(1-smooth(2.76,3.075,q))
    const ink=still?0:smooth(2.94,3.32,q)
    cinema.draw(q,ink)
    identity.frame(q/cinema.end,still)
    play.hidden=still||cinema.unavailable()
    copy.style.opacity=title;shade.style.opacity=title
    const details=still?1:smooth(2.576,2.659,q)
    find('.subtitle').style.opacity=details
    const state=+(still||q>2.535)
    if(!auto&&cursor!==q){
      const replay=cursor>=2.64
      cursor=q
      if(replay!==(q>=2.64))describe()
    }
    next.setAttribute('aria-label',state?L('실제 건물 외곽선 보기','See mapped buildings'):L('제목으로 이동','Skip to title'))
    play.style.opacity=next.style.opacity=1-smooth(2.85,3.18,q)
    play.disabled=next.disabled=q>3.2
  }
  function ready(){
    layoutReady=true
    queue()
    if(still||window.captureFilm||location.hash)return
    // Let the first decoded image reach the compositor before starting the
    // media clock. An offline copy may still be parsing fonts and posters.
    // The host may preload a link in a hidden tab. Preserve the initial
    // start until it is visible, never restart after a reader interaction.
    let prepared=false
    function begin(){
      if(!prepared||document.hidden)return
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        if(document.hidden)return
        document.removeEventListener('visibilitychange',begin)
        removeEventListener('pageshow',begin)
        if(!still&&!auto&&!touched&&Math.abs(scrollY)<1&&!location.hash)start()
      }))
    }
    document.addEventListener('visibilitychange',begin)
    addEventListener('pageshow',begin)
    cinema.ready(()=>{prepared=true;begin()})
  }
  return {size,draw,pause,ready,go,start,pinned,playing:()=>auto,onEnd:fn=>{onFinish=fn},position:()=>auto?cursor:scrollY/height}
}
