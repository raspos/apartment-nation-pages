// The media clock drives ordinary playback. Seeking is coalesced so a long
// swipe never builds a queue of obsolete decoder requests.
window.Cinema=function(root,queue){
  const video=root.querySelector('video'),photos=Array.from(root.querySelectorAll('picture img'))
  const etch=root.querySelector('#etch')
  const end=2.66
  let seconds=21,requested=0,scrollEnd=end
  let variant='',still=false,failed=false,scrubbing=false,latest=0,etched='',movie=false
  let generation=0,latched=false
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
    if(still){video.pause();movie=false;return}
    if(key===variant)return
    generation++
    variant=key;failed=false;movie=false;latched=false;etched='';scrubbing=false
    etch.hidden=true
    video.classList.remove('active')
    video.src=stream(key)
    video.preload='auto'
    video.load()
  }
  function seek(){
    if(still||movie||failed||scrubbing||video.readyState<1||!Number.isFinite(video.duration))return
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
    function decoded(){
      if(!video.dataset.phone||video.getAttribute('src')!==video.dataset.phone){begin();return}
      const deadline=setTimeout(finish,6500)
      function finish(){
        clearTimeout(deadline)
        video.removeEventListener('progress',check)
        video.removeEventListener('suspend',check)
        begin()
      }
      function check(){
        const b=video.buffered
        // Some mobile browsers suspend preloading at about 2.6 s on this cut.
        if(b.length&&b.start(0)<=.1&&b.end(0)>=2.5)finish()
      }
      video.addEventListener('progress',check)
      video.addEventListener('suspend',check)
      check()
    }
    if(video.readyState>=3)decoded()
    else video.addEventListener('canplay',decoded,{once:true})
  }
  function stop(){movie=false;video.pause()}
  function start(q){
    if(failed||still)return false
    requested=q
    latest=frame(q)
    if(video.readyState>=1&&Math.abs(video.currentTime-latest)>.035)video.currentTime=latest
    movie=true
    const id=generation
    video.play().catch(e=>{
      if(generation!==id||!movie||e.name==='AbortError')return
      movie=false;queue()
    })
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
    if(!movie)seek()
    const show=!still&&!failed&&loaded()&&q<end
    const scene=still||q>=end?3:latest<3?0:latest<9.5?1:latest<seconds*.82?2:3
    // The poster stays underneath the decoder until the first frame is ready.
    photos.forEach((img,i)=>img.parentElement.classList.toggle('active',i===scene))
    video.classList.toggle('active',show)
    root.dataset.path=show?'film':still||failed?'stills':'poster'
    if(!still&&q>2.6)engraving()
    etch.hidden=!(ink>0&&etched)
    etch.style.opacity=ink
  }
  return {size,draw,stop,start,ready,end,video,photos,unavailable:()=>failed,
    time:()=>movie?video.ended?end:video.currentTime*end/seconds:null}
}
