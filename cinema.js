// The media clock drives ordinary playback. Seeking is coalesced so a long
// swipe never builds a queue of obsolete decoder requests.
window.Cinema=function(root,queue){
  const video=root.querySelector('video'),photos=Array.from(root.querySelectorAll('picture img'))
  const etch=root.querySelector('#etch')
  const end=2.66
  let seconds=21,requested=0,scrollEnd=end
  let variant='',still=false,failed=false,scrubbing=false,latest=0,etched='',movie=false
  let generation=0,latched=false,attempt=0,retries=0,stepping=false
  let lastChange=0,lastTime=0,stepAt=0
  video.playsInline=true
  video.defaultMuted=video.muted=true
  const frame=q=>Math.min(seconds-1/30,Math.max(0,q/end*seconds))
  const loaded=()=>latched||video.readyState>=2
  // Offline copies store both streams outside the live DOM controls. A short
  // blob URL lets the video decoder seek directly without reparsing a data URI.
  let resource=''
  function stream(key){
    const data=document.getElementById('media-'+key)
    if(!data){
      if(key==='tall'&&video.dataset.phone&&matchMedia('(max-width:600px)').matches)return video.dataset.phone
      return video.dataset[key]
    }
    const source=data.textContent
    const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(source):
      Uint8Array.from(atob(source),x=>x.charCodeAt(0))
    if(resource)URL.revokeObjectURL(resource)
    resource=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}))
    return resource
  }
  function size(w,h,low){
    // Match Opening.step's whole-pixel scroll position, including round-down.
    scrollEnd=h>0?Math.round(end*h)/h:end
    const key=matchMedia('(max-aspect-ratio:94/100)').matches?'tall':'wide'
    still=low
    if(still){stop();return}
    if(key===variant)return
    generation++
    variant=key;failed=false;movie=false;latched=false;etched='';scrubbing=false
    etch.hidden=true
    video.classList.remove('active')
    const src=stream(key)
    // The mobile cut can already be loading while the chapter data parses.
    if(video.getAttribute('src')!==src||video.error){
      video.preload='auto'
      video.src=src
      video.load()
    }else{
      if(Number.isFinite(video.duration)&&video.duration>0)seconds=video.duration
      latched=video.readyState>=2
    }
  }
  function seek(){
    if(still||(movie&&!stepping)||failed||scrubbing||video.readyState<1||!Number.isFinite(video.duration))return
    // Seeking back to duration - 1/30 at natural EOF can decode the penultimate frame.
    if(requested>=end&&video.currentTime>=seconds-1/30)return
    if(Math.abs(video.currentTime-latest)<1/65)return
    scrubbing=true
    video.currentTime=latest
  }
  video.addEventListener('loadedmetadata',()=>{
    if(Number.isFinite(video.duration)&&video.duration>0)seconds=video.duration
    latest=frame(requested)
    seek()
  })
  video.addEventListener('seeked',()=>{scrubbing=false;seek();queue()})
  // During a seek HAVE_METADATA can be reported again. Keep the last decoded
  // frame visible so the poster and movie never alternate under a fast scroll.
  video.addEventListener('loadeddata',()=>{latched=true;queue()})
  video.addEventListener('error',()=>{failed=true;movie=false;queue()})
  photos.forEach(img=>img.addEventListener('load',queue))
  function prepare(){
    if(!still&&variant)engraving()
  }
  video.addEventListener('loadeddata',()=>{
    if(window.requestIdleCallback)requestIdleCallback(prepare,{timeout:3000})
    else setTimeout(prepare,300)
  })
  // canplay may fire with less than a quarter second available. Give the
  // mobile stream a head start before music and video share the connection.
  // Some WebViews restrict preload, so never wait indefinitely for progress.
  function ready(begin){
    const phone=video.dataset.phone&&video.getAttribute('src')===video.dataset.phone
    const events=['canplay','canplaythrough','progress','suspend']
    // A gesture-gated WebView might never send canplay before play().
    const deadline=setTimeout(finish,phone?2500:6500)
    function finish(){
      clearTimeout(deadline)
      for(const name of events)video.removeEventListener(name,check)
      // If play() is refused before the first frame arrives, give the
      // untouched cover one chance to start when that frame becomes usable.
      if(!loaded())video.addEventListener('loadeddata',begin,{once:true})
      begin()
    }
    function check(){
      if(video.readyState<3)return
      const b=video.buffered
      // WebKit can report HAVE_ENOUGH_DATA while exposing no time ranges.
      // Keep the head start on browsers that actually report a buffer.
      if(!phone||!b.length||(b.start(0)<=.1&&b.end(0)>=2.5))finish()
    }
    for(const name of events)video.addEventListener(name,check)
    check()
  }
  function stop(){
    ++attempt
    movie=stepping=false
    video.pause()
  }
  function playNative(){
    const id=++attempt,source=generation
    video.muted=true
    video.classList.add('active')
    video.play().catch(error=>{
      if(source!==generation||id!==attempt||!movie||video.ended)return
      // Only use frames the browser has already made available. If preload
      // is also disabled a genuine user gesture is needed to open the stream.
      if(error.name==='NotAllowedError'){useFrames();return}
      recover()
    })
  }
  function recover(){
    if(!movie||stepping||document.hidden||video.ended)return
    lastChange=performance.now()
    if(retries++<2){
      video.pause()
      playNative()
      return
    }
    useFrames()
  }
  function useFrames(){
    // Some in-app players reclaim the media session whenever audio plays.
    // If native retries fail, advance the same muted MP4 via the scrubber.
    // Keep just one seek in flight and never advance through missing data.
    if(!loaded()){stop();queue();return}
    ++attempt
    stepping=true
    video.pause()
    stepAt=performance.now()
    lastTime=video.currentTime
  }
  function time(){
    if(!movie)return null
    if(video.ended)return end
    const now=performance.now()
    if(stepping){
      const dt=Math.min(.12,(now-stepAt)/1000)
      if(dt>=1/30&&!scrubbing&&!video.seeking&&video.readyState>=2){
        lastTime+=dt
        stepAt=now
      }
      return Math.min(end,lastTime*end/seconds)
    }
    const t=video.currentTime
    // Some mobile decoders park on the final sample without firing ended.
    // Do not classify a held last frame as an interruption and replay it.
    if(t>=seconds-1/24&&(video.paused||t===lastTime&&now-lastChange>220))return end
    if(lastTime!==t||video.seeking||video.readyState<3){
      lastChange=now
      lastTime=t
    }
    // Explicit pauses, tab changes and source swaps clear movie first.
    // A native interruption can also leave paused=false with a frozen clock.
    if(!document.hidden&&(video.paused||now-lastChange>1600))recover()
    return movie?t*end/seconds:null
  }
  function start(q){
    if(failed||still)return false
    requested=q
    latest=frame(q)
    if(video.readyState>=1&&Math.abs(video.currentTime-latest)>.035)video.currentTime=latest
    movie=true;stepping=false;retries=0
    lastChange=performance.now()
    lastTime=video.currentTime
    playNative()
    return true
  }
  // The final plate is an illustration. Its photographic contours disappear
  // before the measured vector scene settles. No data is inferred here.
  function engraving(){
    const img=photos[3]
    if(!img.naturalWidth||!img.complete||etched===variant||
      (img.naturalHeight>img.naturalWidth)!==(variant==='tall'))return
    const w=etch.width=img.naturalWidth,h=etch.height=img.naturalHeight
    const c=etch.getContext('2d',{willReadFrequently:true})
    c.drawImage(img,0,0,w,h)
    try{
      const pixels=c.getImageData(0,0,w,h),p=pixels.data,l=new Uint8Array(w*h)
      for(let i=0;i<l.length;i++)l[i]=p[i*4+1]
      for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
        const a=x>1?i-2:i,b=x<w-2?i+2:i,d=y>1?i-2*w:i,e=y<h-2?i+2*w:i
        const dx=l[a]-l[b],dy=l[d]-l[e],v=l[i]
        const edge=Math.min(1,Math.max(0,(Math.sqrt(dx*dx+dy*dy)-31)/154))
        const g=(.00049*v+.72*edge*edge*(3-2*edge))*(.4+.6*Math.min(1,y/h*2.4))
        p[i*4]=8+g*205;p[i*4+1]=16+g*216;p[i*4+2]=23+g*213
      }
      c.putImageData(pixels,0,0)
    }catch(e){
      // Some browsers isolate adjacent file:// assets from canvas readback.
      etch.style.filter='grayscale(1) contrast(1.8) brightness(.36)'
    }
    etched=variant
  }
  function draw(q,ink){
    // Only the stopped scroll clock is quantized. A capture can address any
    // exact position up to and including the very last moving exposure.
    if(!movie&&!window.captureFilm&&q>=scrollEnd)q=Math.max(q,end)
    requested=q
    latest=frame(q)
    if(!movie||stepping)seek()
    const show=!still&&!failed&&loaded()&&q<end
    const scene=still||q>=end?3:latest<3?0:latest<9.5?1:latest<seconds*.82?2:3
    // The poster stays underneath the decoder until the first frame is ready.
    photos.forEach((img,i)=>img.parentElement.classList.toggle('active',i===scene))
    video.classList.toggle('active',show||movie&&q<end)
    root.dataset.path=show?'film':still||failed?'stills':'poster'
    if(!still&&q>2.6)engraving()
    etch.hidden=!(ink>0&&etched)
    etch.style.opacity=ink
  }
  return {size,draw,stop,start,ready,end,video,photos,unavailable:()=>failed,
    time}
}
