// One continuously mixed recording. A mark is the moment the reader reaches a
// scene, before its reading time. Media time between marks follows the actual
// layout, including extra stops for translated text, small screens and tables.
window.DocumentaryScore=function({L,film,still,active,frame,rate,resume,position}){
  const audio=document.getElementById('documentary-music')
  const video=document.getElementById('flight')
  const button=document.getElementById('score-toggle')
  const edit={
    home:0,title:21,birth:64.35,stock:93.55,time:110.25,compare:155.75,
    alley:191.4,living:244.65,price:280.7,divide:339.6,age:397.1,people:454.3,end:476.3
  }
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
        plan[k].tempo=ratio
        plan[k].music=start.music+(plan[k].clock-start.clock)*ratio
      }
      anchor=i
    })
    return plan
  }
  let enabled=true,request=0,stallTimer=0
  function label(){
    const on=enabled&&!audio.paused
    const name=on?L('음악 끄기','Sound off'):L('음악 켜기','Sound on')
    button.setAttribute('aria-pressed',String(on))
    button.title=name
    button.setAttribute('aria-label',name)
    button.querySelector('span').textContent=name
  }
  function pause(){
    clearTimeout(stallTimer)
    request++
    if(!audio.paused)audio.pause()
    label()
  }
  function follow(t,speed){
    if(!enabled||window.captureFilm||document.hidden||!Number.isFinite(t))return
    const tempo=Math.max(.5,Math.min(2.1,+speed.toFixed(4)))
    if(Math.abs(audio.playbackRate-tempo)>.001)audio.playbackRate=tempo
    // Do not re-seek on every scroll event. Each transition is already
    // printed into the recording. Only correct real drift and deliberate seeks.
    if(audio.paused||Math.abs(audio.currentTime-t)>.75)audio.currentTime=Math.max(0,t)
    if(!audio.paused)return
    const token=++request
    audio.play().catch(()=>{
      if(token===request){enabled=false;label()}
    })
  }
  function sync(){
    if(!active()||still())return
    const f=frame()
    if(!f||!f.to.tempo)return
    follow(f.to.music-(f.hold+f.travel-f.elapsed)*f.to.tempo,rate()*f.to.tempo)
  }
  function opening(){
    if(film.playing()&&!video.paused&&!still())follow(video.currentTime,1)
  }
  for(const name of ['play','timeupdate'])video.addEventListener(name,opening)
  video.addEventListener('playing',()=>{clearTimeout(stallTimer);opening()})
  video.addEventListener('waiting',()=>{
    // A short decoder underrun often resolves in the very same frame.
    // Debounce buffering only. Intentional pauses and scrolls stay immediate.
    clearTimeout(stallTimer)
    stallTimer=setTimeout(()=>{
      if(!video.ended&&!video.paused&&!active()&&film.playing()&&video.readyState<3)pause()
    },500)
  })
  // At EOF Chrome can dispatch pause before the animation frame that starts
  // the guide. In either order the recording must keep rolling.
  video.addEventListener('pause',()=>{if(!video.ended&&!active()&&video.paused)pause()})
  for(const name of ['play','pause','ended'])audio.addEventListener(name,label)
  button.onclick=()=>{
    if(!audio.paused){enabled=false;pause();return}
    enabled=true
    if(still()){follow(position(),1);return}
    if(!active()&&!film.playing())resume()
    // Invoke play directly within the user gesture on browsers that block sound.
    if(active())sync()
    else if(film.playing())follow(video.currentTime,1)
  }
  return {button,align,sync,label,pause}
}
