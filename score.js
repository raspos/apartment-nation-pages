// The recording runs at its original speed, independent of the visual guide.
// Use the visual clock to place the edit, never to stretch the recording.
window.DocumentaryScore=function({L,film,still,active,frame,rate=()=>1,resume,sequence}){
  const audio=document.getElementById('documentary-music')
  const video=document.getElementById('flight')
  const button=document.getElementById('score-toggle')
  const edit={
    home:0,title:21,birth:64.35,stock:93.55,time:110.25,compare:155.75,
    alley:191.4,living:244.65,price:280.7,divide:339.6,age:397.1,people:454.3,end:476.3
  }
  const chapters=new Set(['home','birth','stock','compare','living','price','divide','age','people','end'])
  // [next movement, outgoing point, lengths that can be revisited in seconds].
  // Four-second overlaps selected by matching the level and spectrum of the
  // existing master, inside each movement and outside its recorded dissolves.
  const reprises=[
    ['time',100.5,[9.5,16,31.5,35.75,41,54.25,59,67.25,72]],
    ['alley',178.5,[9.25,20.25,24,37.5,43.5,49.5,59.75]],
    // Avoid the quiet breaks around 218s and 241s just as the fade ends.
    // 45 + 33.25 or 56 + 33.25 preserve the two usual combined lengths.
    ['price',268,[15,23,33.25,38.75,45,56,63,67]],
    ['age',387.25,[8,23.5,24,39.5,40,50.5,63,64,77,85.5,89.5,101.75]],
    ['end',467,[10.25,23.75,24,39.75,40,55.25,63.75]]
  ]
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
    if(f&&f.to.cueScale){
      const left=f.hold+f.travel-f.elapsed
      const last=marks.at(-1)
      // At slower guide speeds, lead into the final piano from one passage
      // earlier. At faster speeds, preserve the closing notes and credits.
      if(f.to.music>=edit.end&&last.at!=null&&rate()!==1)
        return last.music-(last.clock-f.to.clock+left)/rate()
      return f.to.music-left*f.to.cueScale
    }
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
  function dissolve(duration){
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
  async function transition(reason='navigation',cue){
    pending=null
    if(mixing||!enabled||document.hidden||!chapter)return
    const here=section(),{id}=here
    if(reason==='navigation'&&chapter===id)return
    // The original master already contains the dissolves. On an uninterrupted
    // ride, crossing a boundary must not start a second copy of the music.
    const guided=active()&&reason==='navigation'
    if(guided&&id!=='end'&&!lead.paused){chapter=id;return}
    const time=cue??(reason==='extend'?here.music:position())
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
    if(section().id!==id&&reason!=='reprise'){
      spare.pause();mixing=false;observe();return
    }
    const old=lead
    lead=spare;spare=old;chapter=id
    if(reason==='extend')extended=true
    dissolve(reason==='reprise'?4:2)
  }
  function sustain(time){
    const passage=reprises.find(([,out])=>time>=out&&time<out+1.5)
    if(!passage)return
    const [next,,lengths]=passage
    const cue=marks.find(mark=>mark.id===next)
    const f=frame()
    if(!cue||!f)return
    // At this point, how much more music will the current pictures need?
    // Re-evaluate at each pass so a pause, resize or rate change cannot queue
    // unnecessary repetitions. The next movement still opens on the master.
    const clock=f.to.clock-f.hold-f.travel+f.elapsed
    const ahead=(cue.clock-clock)/rate()-(cue.music-time)
    if(!(ahead>=9))return
    const max=lengths.at(-1)
    const desired=ahead>max+8?Math.min(max,ahead*.6):ahead
    const length=lengths.reduce((a,b)=>Math.abs(a-desired)<Math.abs(b-desired)?a:b)
    transition('reprise',time-length)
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
      if(active()){
        if(chapter!=='end'){
          // A delayed stream can miss a splice. Protect against running out.
          if(!extended&&deck.duration-deck.currentTime<7)transition('extend')
          else sustain(deck.currentTime)
        }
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
