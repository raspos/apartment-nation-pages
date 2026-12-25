// A single playhead moves the document. All graphics still read native scrollY.
window.GuidedReading=function(options){
  'use strict'
  const {stage,film,L,pause,queue,still,seek,finale}=options
  const $=q=>document.querySelector(q)
  const toggle=$('#guide-toggle'),rate=$('#guide-rate'),ring=$('#guide-progress')
  const wheelPref=$('#guided-wheel'),bar=$('#guide')
  const limit=()=>Math.max(0,document.documentElement.scrollHeight-innerHeight)
  const speeds=[1,1.5,2,.75]
  let running=false,phase=null,raf=0,previous=0,speed=0
  const touch=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches
  const fixed=()=>stage.clientHeight
  const cssTop=e=>scrollY+e.getBoundingClientRect().top
  const modal=()=>!!$('dialog[open]')
  const inside=target=>target instanceof Element&&(bar.contains(target)||sound.contains(target)||!!target.closest('#film-play'))
  // Controls are rebuilt on language changes. Delegate events so newly
  // rendered charts and their keyboard controls inherit the same idle timer.
  const chartSelector=[
    'main canvas:not(#etch,#towers)', 'main select','main input[type=range]',
    '#atlas .tools','#timeline','.size-steps','.pp-switch',
    '.geo-years','.geo-mode','#views','#eras','.lv-toolbar','.money-tools',
    '.paper-chart','#age-threshold','#age-steps','.su-graphic','.alley-controls'
  ].join(',')
  const chartTarget=target=>target instanceof Element&&!!target.closest(chartSelector)
  const canCheckPicker=window.CSS?.supports?.('selector(select:open)')
  const title=2.66
  const idleMs=4000
  let waiting=false,idleFrame=0,lastInput=0,seconds=0,holding=false,expectedY=null
  const score=DocumentaryScore({
    L,film,still,active:()=>running,frame:()=>phase,rate:()=>speeds[speed],
    sequence,
    resume:()=>{
      if(waiting)return
      if(scrollY<fixed()*(title-.006))film.start(true)
      else begin(false,false,true)
    }
  })
  const sound=score.button
  // Durations are in seconds. Re-evaluate layout after resizing or translating.
  function sequence(){
    const h=fixed(),max=limit(),plan=[]
    function mark(id,y,hold,travel=1,linear=false,at=null){
      if(!Number.isFinite(y))return
      plan.push({id,y:Math.round(Math.min(max,Math.max(0,y))),hold,travel,linear,at})
    }
    const scene=(id,hold,travel,straight)=>mark(id,seek(id),hold,travel,straight)
    function page(id,selector,seconds,travel=1){
      const node=$(selector)
      if(!node)return
      const start=cssTop(node),tail=node.offsetHeight-h
      if(tail<=h*.075){mark(id,start,seconds,travel);return}
      // One reading budget per spread. Share it with the lower chart on a
      // short screen instead of repeating the whole pause for each fold.
      const count=Math.ceil(tail/(h*.88))
      const heightPerStep=tail/count/h
      const pan=.72+.65*heightPerStep
      const lower=Math.min(seconds*.5,3.5+heightPerStep*6)
      const first=Math.max(seconds*.54,seconds-(lower+pan)*count)
      mark(id,start,first,travel)
      for(let i=1;i<=count;i++)mark(id+'-'+i,start+tail*i/count,lower,pan)
    }
    mark('home',0,0)
    if(!still())mark('title',title*h,3.3,1.1)
    // One building, one dot, then a change in the unit being counted.
    scene('site',9,2.7);scene('outline',11,2.4)
    scene('scale',7,1.35);scene('homes',9,1.35);scene('choice',16)
    page('birth','.br-gap',23);page('record','.br-record',19);page('supply','.br-rise',23)
    page('stock','#stock',23)
    scene('rewind',6,1.35);scene('time',4,1.3)
    const time=seek('time')
    // The first complex outside Seoul is visible for only two of 50 years.
    // Hold that caption once during playback, without adding a scroll step.
    if(!still())mark('suwon',time+3.65*h*2/50,3.6,1.36,true)
    mark('expansion',time+3.65*h,4,32.64,true)
    scene('centers',6,1.15);scene('radius',7,11,true)
    mark('land',seek('land')+.30*h,5,1.9)
    page('compare','#comparison',22,1.35)
    page('estates','#estates',19)
    // Let the street photograph disappear before the split view moves.
    scene('alley',11,1.2);mark('lane',seek('alley')+h,16,1.85)
    mark('clearance',seek('alley')+1.44*h,4,1.6)
    scene('streets',15,2.5);scene('blocks',17,4.2,true)
    scene('height-cut',6);scene('rise',13,1.95)
    page('living','#living .lv-stage',19);page('parking','.lv-parking',17);page('sale','.lv-sale',21)
    scene('price',10,1.25);scene('today',9,6);scene('seoul',5,1.75);scene('gangnam',5,1.75)
    page('regional','#regional-pay',17);page('income','#race-page',24);page('outrun','#outrun-page',19)
    scene('divide',11);scene('finishline',11,7);page('twins','#report .chapter-spread',24)
    scene('budget',21);page('wealth','#wealth-page',18);page('old-price','#age-price',18)
    // Read the 2036 crossing before continuing to 2046.
    scene('age',12);scene('half',14,6,true);scene('future',9,5,true)
    page('renewal','.rn-garak',23);page('incheon','.rn-incheon',23)
    page('plans','#plans',23)
    scene('people',16);scene('overlap',19,2)
    finale.stops(mark,max)
    return score.align(plan.sort((a,b)=>a.y-b.y).filter((s,i,v)=>!i||s.y>v[i-1].y+4))
  }
  function translate(){
    score.label()
    const name=waiting?L('자동 재개 취소','Cancel automatic resume'):running?L('일시정지','Pause'):L('자동 재생','Play')
    toggle.querySelector('span').textContent=waiting?L(seconds+'초 후 재생','Resumes in '+seconds+'s'):name
    if(waiting)toggle.dataset.waiting='true'
    else delete toggle.dataset.waiting
    toggle.querySelector('path').setAttribute('d',running||waiting?'M11 10h3.5v12H11z M17.5 10H21v12h-3.5z':'M12 9.5v13l10-6.5z')
    toggle.title=name+L(' · 스페이스바',' · Space')
    toggle.setAttribute('aria-label',name)
    toggle.setAttribute('aria-pressed',String(running))
    const label=speeds[speed]+'×'
    rate.textContent=label
    rate.title=L('재생 속도 변경 · ','Playback speed · ')+label
    rate.setAttribute('aria-label',rate.title)
  }
  function cover(q){
    const visible=waiting||q>=title-.006||still()
    if(bar.hidden===visible)bar.hidden=!visible
  }
  // A reader arriving manually can sit back for the ending. Never restart
  // a paused cut, or override a 4-second interruption, reduced motion or a seek.
  let entered=false
  function closingArrival(){
    const distance=scrollY-finale.start()
    if(distance < -fixed()*.35){
      entered=false;return
    }
    if(distance < -1||entered||(!running&&phase))return
    entered=true
    if(distance<fixed()*.95&&!running&&!waiting&&!still()&&!window.captureFilm)begin()
  }
  function cueEnd(){entered=false}
  function progress(t){ring.style.strokeDashoffset=String(100-100*t)}
  // Navigation, scrubbing and the idle timer only own the visual playhead.
  function halt(){
    cancelAnimationFrame(raf);raf=0
    phase=null;expectedY=null
    if(running){running=false;translate()}
  }
  function stop(){
    halt()
    cancelAnimationFrame(idleFrame);idleFrame=0
    if(waiting){waiting=false;translate();cover(scrollY/fixed())}
    progress(0)
  }
  function pauseAll(){stop();score.pause()}
  // Only a playing documentary can be interrupted. Repeated input and momentum
  // move one deadline, independently of the chosen film speed.
  function activity(){
    if(waiting)lastInput=performance.now()
  }
  let interrupted=null
  function suspend(){
    if(waiting){activity();return}
    if(!running&&!film.playing())return
    if(modal()||document.hidden){pauseAll();return}
    if(still()){stop();return}
    // When a chart was inspected without moving the page, resume the same
    // reading time, not the beginning or the end of the current paragraph.
    interrupted=running&&phase?{id:phase.to.id,y:scrollY,left:phase.hold-phase.elapsed}:null
    halt();film.pause()
    waiting=true;seconds=idleMs/1000
    activity();translate();cover(scrollY/fixed())
    idleFrame=requestAnimationFrame(idle)
  }
  function chartInput(e){
    if(!chartTarget(e.target))return
    suspend()
    // Cancel any remaining glide from a manual step before a range input
    // moves the document. Otherwise it would overwrite the selected year.
    if(phase)halt()
    if(e.type==='change'&&e.target.matches('select'))holding=false
  }
  function idle(now){
    if(!waiting)return
    if(modal()||document.hidden){pauseAll();return}
    if(still()){stop();return}
    if(holding||phase||(canCheckPicker&&$('main select:open')))lastInput=now
    const left=Math.min(1,1-(now-lastInput)/idleMs)
    if(!holding&&!phase&&limit()-scrollY<=6){stop();return}
    if(left<=0){
      stop()
      if(scrollY/fixed()<title-.006)film.start(true)
      else begin(false,true)
      return
    }
    const count=Math.ceil(left*idleMs/1000)
    if(count!==seconds){seconds=count;translate()}
    progress(left)
    idleFrame=requestAnimationFrame(idle)
  }
  function setPosition(y){
    expectedY=Math.round(y)
    scrollTo(0,expectedY)
    queue()
  }
  // Start each automatic segment at its edit point. WebKit may still report
  // the preceding scroll offset when the next segment is already due.
  function next(starting=false,current=scrollY){
    const plan=sequence()
    const to=plan.find(s=>s.y>current+5)
    if(!to){stop();return}
    const from=plan[plan.indexOf(to)-1]
    const span=Math.max(1,to.y-(from?.y||0))
    const fraction=Math.min(1,(to.y-current)/span)
    const hold=from&&Math.abs(from.y-current)<Math.max(6,.18*fixed())?from.hold:0
    phase={from:current,to,elapsed:0,hold,travel:still()?0:Math.max(.42,to.travel*fraction),
      height:fixed(),width:stage.clientWidth,anchor:from?.id,offset:current-(from?.y||0)}
    if(!starting)syncScore()
  }
  function syncScore(){
    // An unavailable audio route must not strand the visual playhead.
    try{score.sync()}catch(error){console.warn('Soundtrack unavailable',error)}
  }
  function tick(now){
    raf=0
    if(document.hidden||modal()){pauseAll();return}
    if(!phase)return
    const frame=phase
    const dt=Math.max(0,Math.min(110,now-previous))/1000;previous=now
    frame.elapsed+=dt*(running?speeds[speed]:1)
    const {elapsed,hold,travel,from,to}=frame
    if(elapsed<hold){
      // Leave a reader who grabbed the scrollbar exactly where they stopped.
      if(Math.abs(scrollY-from)>6){
        if(!touch){suspend();return}
        // A toolbar change can swallow a scroll request. Retry after the
        // viewport settles, without extending the reading time.
        if(elapsed>.18&&elapsed>=(frame.retryAt||0)){
          setPosition(from)
          frame.retryAt=elapsed+.3
        }
      }
      progress(elapsed/hold)
    }else{
      const t=travel?Math.min(1,(elapsed-hold)/travel):1
      const f=running&&to.linear?t:t*t*(3-2*t)
      setPosition(from+(to.y-from)*f)
      if(running)progress(1-t)
      if(t>=1){
        if(!running){phase=null;return}
        next(false,to.y)
      }
    }
    if(phase)raf=requestAnimationFrame(tick)
  }
  function begin(fromFilm=false,resuming=false,withSound=false){
    if(document.hidden||modal())return
    stop();pause();film.pause()
    if(limit()-scrollY<6){
      setPosition(0)
      if(!still()){film.start();return}
    }
    expectedY=fromFilm?Math.round(title*fixed()):scrollY
    if(fromFilm&&Math.abs(scrollY-expectedY)>1)setPosition(expectedY)
    running=true;translate()
    next(true,expectedY)
    if(phase){
      if(resuming){
        const same=interrupted&&phase.to.id===interrupted.id&&Math.abs(scrollY-interrupted.y)<4
        phase.hold=same?Math.max(0,interrupted.left):0
      }
      else if(!fromFilm&&!withSound&&phase.hold)phase.hold=Math.min(phase.hold,1.15)
      syncScore()
      previous=performance.now();raf=requestAnimationFrame(tick)
    }
  }
  function play(){
    if(running||waiting){pauseAll();return}
    if(scrollY<fixed()*(title-.006)&&!still()){
      if(film.playing()){film.pause();score.pause()}
      else film.start()
    }else begin()
  }
  film.onEnd(()=>{if(!still()&&!window.captureFilm)begin(true)})
  toggle.onclick=play
  rate.onclick=()=>{activity();speed=(speed+1)%speeds.length;syncScore();translate()}
  // One intentional gesture crosses one visual beat. Native scrolling stays
  // available in overflowing copy, scrolling charts and all dialogs.
  function step(dir,origin=scrollY){
    const plan=sequence().filter(m=>m.id!=='suwon'),eps=Math.max(6,Math.min(96,fixed()*.105))
    // Under reduced motion a half-completed dissolve already displays its nearer line.
    if(still()&&origin>=finale.start()){
      const nearest=plan.reduce((a,b)=>Math.abs(b.y-origin)<Math.abs(a.y-origin)?b:a)
      origin=nearest.y
    }
    const to=dir>0?plan.find(a=>a.y>origin+eps)||plan.find(a=>a.y>origin+5):plan.reverse().find(a=>a.y<origin-eps)||plan.find(a=>a.y<origin-5)
    if(!to)return false
    suspend();halt();pause();film.pause()
    if(still()){setPosition(to.y);return true}
    phase={from:scrollY,to,elapsed:0,hold:0,travel:Math.min(.98,.47+.13*Math.abs(scrollY-to.y)/fixed())}
    previous=performance.now();raf=requestAnimationFrame(tick)
    return true
  }
  function free(target,dir){
    if(!wheelPref.checked||modal()||!(target instanceof Element))return true
    if(target.closest('input,select,textarea,summary,details,[contenteditable=true],[role=slider]'))return true
    const article=target.closest('#birth article,.chapter-spread,.lv-spread,#renewal article,#comparison')
    if(article&&article.offsetHeight>fixed()*1.075){
      const b=article.getBoundingClientRect()
      if(dir>0?b.bottom>fixed()+6:b.top< -6)return true
    }
    for(let e=target;e&&e!==document.body;e=e.parentElement){
      if(e.scrollHeight>e.clientHeight+3&&/auto|scroll/.test(getComputedStyle(e).overflowY)){
        if(dir>0?e.scrollTop+e.clientHeight<e.scrollHeight-2:e.scrollTop>2)return true
      }
    }
    return false
  }
  let lastWheel=-Infinity,wheelDir=0,carry=0,captured=false
  function wheel(e){
    if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||Math.abs(e.deltaY)<=Math.abs(e.deltaX))return
    suspend()
    const dir=Math.sign(e.deltaY),now=performance.now()
    const newGesture=dir!==wheelDir||now-lastWheel>160
    lastWheel=now;wheelDir=dir
    if(newGesture){captured=false;carry=0}
    if(captured){if(e.cancelable)e.preventDefault();return}
    if(free(e.target,dir)||!e.cancelable){if(phase)halt();return}
    if(scrollY<2&&dir<0||limit()-scrollY<2&&dir>0)return
    e.preventDefault()
    carry+=Math.abs(e.deltaY)*(e.deltaMode?16:1)
    if(carry<12)return
    captured=step(dir,phase&&Math.sign(phase.to.y-phase.from)===dir?phase.to.y:scrollY)
  }
  let swipe=null
  function touched(e){
    swipe=null
    if(!inside(e.target)){
      holding=!e.target.closest('select')
      suspend()
    }
    if(e.touches.length!==1||!wheelPref.checked||modal()||e.target.closest('button,a,select,input,summary,details,[contenteditable=true]'))return
    const t=e.touches[0]
    swipe={x:t.clientX,y:t.clientY,dir:0,at:scrollY}
  }
  function dragged(e){
    if(!swipe)return
    if(e.touches.length!==1||!e.cancelable||e.defaultPrevented){swipe=null;return}
    const t=e.touches[0],dx=t.clientX-swipe.x,dy=swipe.y-t.clientY
    if(Math.abs(dx)>Math.abs(dy)||free(e.target,Math.sign(dy))){swipe=null;return}
    if(Math.abs(dy)<4)return
    e.preventDefault()
    swipe.dir=Math.abs(dy)>30?Math.sign(dy):0
  }
  function interrupt(e){
    if(inside(e.target)){activity();return}
    if(chartTarget(e.target)){
      chartInput(e)
      // Native dropdowns may consume pointerup. Track the picker itself.
      holding=!e.target.closest('select')
      return
    }
    if(e.pointerType==='touch'||e.target===document.documentElement){
      holding=true;suspend();return
    }
    if(waiting&&!e.target.closest('button,a,summary,input,select,textarea')){
      holding=true;activity();return
    }
    stop()
  }
  function release(){holding=false;activity()}
  // The opening also listens on window. Capture its playing state before
  // its native controls pause the video in response to the same input.
  addEventListener('wheel',wheel,{passive:false,capture:true})
  addEventListener('touchstart',touched,{passive:true,capture:true})
  addEventListener('touchmove',dragged,{passive:false})
  addEventListener('touchend',e=>{
    if(!e.touches.length)release()
    if(swipe?.dir)step(swipe.dir,swipe.at)
    swipe=null
  },{passive:true})
  addEventListener('touchcancel',()=>{swipe=null;release()})
  addEventListener('pointerdown',interrupt,{passive:true,capture:true})
  addEventListener('pointerup',e=>{if(e.pointerType!=='touch')release()},{capture:true})
  addEventListener('pointercancel',e=>{if(e.pointerType!=='touch')release()},{capture:true})
  for(const type of ['input','change'])addEventListener(type,chartInput,true)
  addEventListener('click',e=>{
    if(e.target.closest('#film-play')){
      if(film.playing())pauseAll()
      else stop()
      return
    }
    if(chartTarget(e.target)){chartInput(e);return}
    if(waiting&&!inside(e.target)&&e.target.closest('button,a,summary,input,select,textarea'))stop()
  },true)
  // Hover inspection is intentional only when the pointer moved and the
  // atlas found a site. Auto-scrolling underneath a still cursor must not pause.
  $('#map').addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse'&&(e.movementX||e.movementY)&&!$('#tooltip').hidden)suspend()
  },{passive:true})
  addEventListener('scroll',e=>{
    if(waiting){activity();return}
    if(e.target!==document||document.hidden||film.pinned())return
    // Touch, wheel and keyboard input is captured separately. A scroll
    // notification on its own can be several animation frames old in iOS.
    if(touch&&(running||film.playing()))return
    const expected=film.playing()?film.position()*fixed():running?expectedY:null
    if(expected!=null&&Math.abs(scrollY-expected)>2)suspend()
  },{passive:true,capture:true})
  addEventListener('keydown',e=>{
    if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&chartTarget(e.target)){
      if(e.key!=='Tab')chartInput(e)
      return
    }
    if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&['PageDown','PageUp','ArrowDown','ArrowUp','Home','End'].includes(e.key)
       &&!e.target.closest('input,textarea,select,[contenteditable=true],[role=slider],canvas'))suspend()
    else activity()
  },true)
  addEventListener('keydown',e=>{
    if(e.defaultPrevented||modal()||e.metaKey||e.altKey||e.ctrlKey)return
    if(e.key==='Tab'){suspend();return}
    if(chartTarget(e.target))return
    if(e.key==='Escape'){pauseAll();return}
    if(e.target.closest('input,textarea,select,[contenteditable=true],button,a,summary,[role=slider],canvas,[tabindex="0"]'))return
    if(e.code==='Space'){e.preventDefault();if(!e.repeat)play();return}
    if(['PageDown','PageUp','ArrowDown','ArrowUp'].includes(e.key)&&wheelPref.checked){
      e.preventDefault()
      if(!e.repeat)step(e.key.endsWith('Down')?1:-1)
    }
  })
  document.addEventListener('visibilitychange',()=>{if(document.hidden){holding=false;pauseAll()}})
  addEventListener('pagehide',pauseAll)
  function reframe(){
    if(!running||!phase)return
    if(still()){pauseAll();return}
    const h=fixed(),w=stage.clientWidth
    if(!h||!w||(phase.width===w&&phase.height===h))return
    const plan=sequence()
    const dest=plan.find(m=>m.id===phase.to.id)
    if(!dest){next(false,expectedY??scrollY);return}
    const anchor=plan.find(m=>m.id===phase.anchor)
    const start=anchor?anchor.y+phase.offset*h/phase.height:phase.from*h/phase.height
    phase.from=start;phase.to=dest;phase.height=h;phase.width=w
    phase.offset=start-(anchor?.y||0)
    if(phase.elapsed<phase.hold)setPosition(start)
  }
  addEventListener('resize',()=>{if(running)requestAnimationFrame(reframe)})
  // The opening, Helio City and the first charts share one sticky stage.
  // Keep its visual clock continuous while the host catches up with scrollTo.
  function position(){
    const height=fixed()
    if(touch&&running&&height&&expectedY!==null&&expectedY<=9.57*height)return expectedY/height
    return film.position()
  }
  return {stop,pauseAll,translate,cover,chartTarget,closingArrival,cueEnd,position}
}
