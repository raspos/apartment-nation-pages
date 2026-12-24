// The recording runs at its original speed, independent of the visual guide.
// Layout and cue times are used only to find the right spot on entry or a jump.
window.DocumentaryScore=function({L,film,still,active,frame,resume,sequence}){
  const audio=document.getElementById('documentary-music')
  const video=document.getElementById('flight')
  const button=document.getElementById('score-toggle')
  const edit={
    home:0,title:21,birth:64.35,stock:93.55,time:110.25,compare:155.75,
    alley:191.4,living:244.65,price:280.7,divide:339.6,age:397.1,people:454.3,end:476.3
  }
  const chapters=new Set(['home','birth','stock','compare','living','price','divide','age','people','end'])
  let marks,sections
  function align(plan){
    let anchor=0
    plan.forEach((mark,i)=>{
      mark.clock=i?plan[i-1].clock+plan[i-1].hold+mark.travel:0
      const cue=mark.at!==null?edit.end+mark.at:edit[mark.id]
      if(cue===undefined)return
      mark.music=cue
      if(i===0)return
      const start=plan[anchor]
      const ratio=(cue-start.music)/(mark.clock-start.clock)
      for(let k=anchor+1;k<=i;k++){
        plan[k].cueScale=ratio
        plan[k].music=start.music+(plan[k].clock-start.clock)*ratio
      }
      anchor=i
    })
    marks=plan
    sections=plan.filter(m=>chapters.has(m.id))
    return plan
  }
  // A native player per side of the dissolve. Both stream the same recording,
  // including in the single-file edition. Never seek the audible player.
  const other=document.createElement('audio')
  other.preload='none'
  audio.after(other)
  let lead=audio,spare=other,enabled=true,chapter=null
  let token=0,pending=null,settle=0,fade=0,mixing=false
  const duration=2
  let extended=false
  let context
  const gains=new Map()
  function initMixer(){
    // A separate file: MP3 is an opaque source for Web Audio in Chromium.
    // Keep native volume control there and when the audio API is unavailable.
    const Context=window.AudioContext||window.webkitAudioContext
    if(context||!Context||audio.src.startsWith('file:'))return
    try{
      context=new Context()
      if(context.state==='suspended')context.resume().catch(()=>{})
      for(const deck of [audio,other]){
        const output=context.createGain()
        output.gain.value=deck===lead?1:0
        context.createMediaElementSource(deck).connect(output).connect(context.destination)
        gains.set(deck,output.gain)
        deck.volume=1
      }
    }catch{/* Native volume is sufficient on desktop browsers without a mixer. */}
  }
  function level(deck,value){
    const param=gains.get(deck)
    if(!param){deck.volume=value;return}
    param.cancelScheduledValues(0)
    param.value=value
  }
  function label(){
    const on=enabled&&(!lead.paused||!spare.paused)
    const name=on?L('음악 끄기','Sound off'):L('음악 켜기','Sound on')
    button.setAttribute('aria-pressed',String(on))
    button.title=name
    button.setAttribute('aria-label',name)
    button.querySelector('span').textContent=name
  }
  function pause(){
    ++token
    clearTimeout(settle);cancelAnimationFrame(fade)
    mixing=false;pending=chapter=null
    lead.pause();spare.pause()
    level(lead,1);level(spare,0)
    label()
  }
  function section(){
    if(!marks)sequence()
    const y=scrollY+.28*innerHeight
    let i=0
    while(i+1<sections.length&&sections[i+1].y<=y)i++
    return sections[i]
  }
  function position(){
    if(film.playing()&&(!video.paused||film.pinned()))return video.currentTime
    const f=active()&&!still()&&frame()
    if(f&&f.to.cueScale)return f.to.music-(f.hold+f.travel-f.elapsed)*f.to.cueScale
    const nearest=marks.reduce((a,b)=>Math.abs(a.y-scrollY)<Math.abs(b.y-scrollY)?a:b)
    return nearest.music
  }
  function start(id,time){
    if(!enabled||window.captureFilm||document.hidden||!Number.isFinite(time))return
    initMixer()
    if(context?.state==='suspended')context.resume().catch(()=>{})
    const request=++token
    chapter=id;extended=false
    // On a cold start the embedded MP3 can take a moment to open. Set the
    // initial offset before decoding the first sample, never during a swipe.
    if(id==='home'&&lead.readyState===0&&film.playing()){
      lead.addEventListener('loadedmetadata',()=>{
        if(request===token&&film.playing()&&(!video.paused||film.pinned()))lead.currentTime=video.currentTime
      },{once:true})
    }
    lead.currentTime=Math.max(0,time)
    lead.play().catch(()=>{
      if(request===token){enabled=false;pause()}
    })
  }
  // Equal-power curves on the audio clock keep playing through expensive map
  // frames. Only retire the outgoing stream once its replacement is audible.
  function dissolve(){
    const native=gains.size!==2
    const now=()=>native?performance.now()/1000:context.currentTime
    const begin=now()
    if(!native){
      for(const deck of [lead,spare]){
        const param=gains.get(deck)
        param.setValueAtTime(deck===lead?0:1,begin)
        for(let i=1;i<=48;i++){
          const t=i/48
          param.linearRampToValueAtTime(Math.sin((deck===lead?t:1-t)*Math.PI/2),begin+duration*t)
        }
      }
    }
    function advance(){
      const t=Math.min(1,(now()-begin)/duration)
      if(native){level(lead,Math.sin(t*Math.PI/2));level(spare,Math.cos(t*Math.PI/2))}
      if(t<1){fade=requestAnimationFrame(advance);return}
      spare.pause();level(spare,0);level(lead,1)
      mixing=false
      observe()
    }
    advance()
  }
  async function transition(reason='navigation'){
    pending=null
    if(mixing||!enabled||document.hidden||!chapter)return
    const here=section(),{id}=here
    if(reason==='navigation'&&chapter===id)return
    // The original master already contains the dissolves. On an uninterrupted
    // ride, crossing a boundary must not start a second copy of the music.
    const guided=active()&&reason==='navigation'
    if(guided&&id!=='end'&&!lead.paused){chapter=id;return}
    const time=reason==='extend'?here.music:position()
    if(!Number.isFinite(time))return
    // The closing shot has its own recorded cadence. Keep small drift, but
    // crossfade into the intended ending after a much longer or faster tour.
    if(!lead.paused&&Math.abs(time-lead.currentTime)<(guided?2.5:1.5)){chapter=id;return}
    mixing=true
    const request=++token
    level(spare,0)
    if(!other.hasAttribute('src'))other.src=audio.src
    try{
      spare.currentTime=Math.max(0,time)
      await spare.play()
    }catch{
      if(request===token){mixing=false;spare.pause()}
      return
    }
    if(request!==token)return
    if(section().id!==id){
      spare.pause();mixing=false;observe();return
    }
    const old=lead
    lead=spare;spare=old;chapter=id
    if(reason==='extend')extended=true
    dissolve()
  }
  function observe(){
    if(!chapter||mixing||document.hidden)return
    const id=section().id
    if(pending===id||(!pending&&chapter===id))return
    clearTimeout(settle)
    pending=id===chapter?null:id
    // Ignore chapters passed through in a single flick or scrollbar drag.
    if(pending)settle=setTimeout(()=>transition(),280)
  }
  function sync(){
    if(!active()||still())return
    if(!chapter)start(section().id,position())
    else observe()
  }
  function opening(){
    if(!film.playing()||video.paused||still())return
    if(!chapter)start('home',video.currentTime)
    else observe()
  }
  // Pausing or scrubbing the muted video does not pause the soundtrack.
  // WebKit can send "play" before its autoplay decision. Starting a second
  // player at that point can leave music playing over a frozen first frame.
  video.addEventListener('playing',opening)
  addEventListener('scroll',observe,{passive:true})
  addEventListener('resize',()=>{marks=null;observe()})
  for(const deck of [audio,other]){
    for(const name of ['play','pause','ended'])deck.addEventListener(name,label)
    deck.addEventListener('timeupdate',()=>{
      if(deck!==lead||deck.paused||!chapter||mixing||pending)return
      const here=section()
      if(here.id!==chapter){observe();return}
      // Only a very long layout can exhaust the recording before the finale.
      // Re-enter the current movement once, without rewinding the live deck.
      if(active()){
        if(!extended&&chapter!=='end'&&deck.duration-deck.currentTime<7)transition('extend')
        return
      }
      // A long inspection must not run into the next movement or the credits.
      const next=sections[sections.indexOf(here)+1]
      if(next&&deck.currentTime>next.music+5)transition('inspection')
      else if(!next&&deck.duration-deck.currentTime<5&&scrollY<marks.at(-1).y-innerHeight*.5)
        transition('inspection')
    })
  }
  button.onclick=()=>{
    if(!lead.paused||!spare.paused){enabled=false;pause();return}
    enabled=true
    if(!still()&&!active()&&!film.playing())resume()
    if(!chapter||lead.ended){
      start(section().id,position())
    }
  }
  return {button,align,sync,label,pause}
}
