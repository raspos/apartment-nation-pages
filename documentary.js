// Scroll editing for the documentary. All distances use the height of the
// sticky viewport. Reverse scrolling follows the same paths as forward travel.
window.Documentary=function(map,sizes,models){
  'use strict'
  const id=x=>document.getElementById(x)
  const clamp=x=>Math.min(1,Math.max(0,x))
  const ease=x=>clamp(x)**2*(3-2*clamp(x))
  const ramp=(x,a,b)=>ease((x-a)/(b-a))
  const mix=(a,b,p)=>a+(b-a)*p
  const hero=id('hero'),ground=id('metre'),history=id('reverse'),count=history.querySelector('.countback')
  const altitude=id('fifteen'),high=id('high-rise'),regional=id('regional-stage'),closing=id('closing')
  const field=id('area-drawing'),flight=id('commute'),comparison=id('comparison')
  const glass=id('size-glass'),sizesPanel=id('sizes')
  let flightKey='',fieldKey='',lastPlate=-1
  function prop(node,key,value){
    const s=String(value)
    if(node.style.getPropertyValue(key)!==s)node.style.setProperty(key,s)
  }
  function expose(node,k){
    prop(node,'opacity',k.toFixed(4))
    prop(node,'visibility',k<=0?'hidden':'visible')
  }
  function setCanvas(node,w,h){
    const d=Math.min(2,Math.max(1,(window.devicePixelRatio||1)),2600/w)
    const x=Math.round(w*d),y=Math.round(h*d)
    if(node.width!==x||node.height!==y){node.width=x;node.height=y}
    const c=node.getContext('2d')
    c.setTransform(x/w,0,0,y/h,0,0);c.clearRect(0,0,w,h)
    return c
  }
  // Coordinates and destination panes are joined on K-apt ID. No
  // interpolated routes are drawn for records without a visible starting point.
  function join(t,w,h){
    if(t<=0||t>=1){flight.hidden=true;flightKey='';return}
    flight.hidden=false
    const points=map.projected(),tiles=sizes.tiles()
    const k=[Math.round(t*160),w,h,points.length,tiles.length].join()
    if(k===flightKey||!tiles.length)return
    flightKey=k
    const c=setCanvas(flight,w,h)
    const box=glass.getBoundingClientRect(),sx=box.width/glass.width,sy=box.height/glass.height
    const lookup=new Map()
    for(const p of points)if(p.code)lookup.set(p.code,p)
    // The same projection and colour classes are used at either end.
    const fade=ramp(t,0,.21)*(1-ramp(t,.77,1))
    c.globalAlpha=fade
    for(const tile of tiles){
      const p=lookup.get(tile[9])
      if(!p)continue
      const v=ramp(t,.17*tile[0]/glass.width,.79+.17*tile[0]/glass.width)
      const x=box.left+(tile[0]+tile[2]*.5)*sx,y=box.top+(tile[1]+tile[3]*.5)*sy
      const x0=p.x,y0=p.y-(p.z||0)
      const ax=mix(x0,x,v),ay=mix(y0,y,v)-Math.sin(v*Math.PI)*Math.min(90,h*.065)*(1-tile[1]/glass.height)
      const dx=mix(1.4,tile[2]*sx*.79,v),dy=mix(1.5,tile[3]*sy*.74,v)
      c.fillStyle=tile[8]
      c.fillRect(ax-dx*.5,ay-dy*.5,dx,dy)
    }
  }
  // A drawing board, independent of the illustration. Both axes are
  // 100 m, with ten equal divisions. No dimensions are inferred from the image.
  function drawArea(k,w,h,en){
    const cache=[Math.round(k*150),w,h,en].join()
    if(fieldKey===cache)return
    fieldKey=cache
    const c=setCanvas(field,w,h)
    const tall=w/h<1.04, s=Math.min(w*(tall?.515:.35),h*(tall?.303:.57))
    const x0=w*(tall?.50:.675),y0=h*(tall?.638:.538)
    const tilt=ramp(k,.35,.96)
    const angle=mix(-.34,Math.PI*.25,ramp(k,0,.93)),z=1-tilt*.54
    const co=Math.cos(angle),si=Math.sin(angle)
    const at=(x,y)=>[x0+(x*co-y*si)*s,y0+(x*si+y*co)*s*z]
    const path=(pts,fill,stroke,width=1)=>{
      c.beginPath()
      for(const a of pts)c.lineTo(...at(...a))
      if(fill){c.closePath();c.fillStyle=fill;c.fill()}
      if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
    }
    const bound=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5],[-.5,-.5]]
    c.globalAlpha=ramp(k,0,.25)
    path(bound,'rgba(8,22,32,'+(.54+.34*tilt)+')')
    c.setLineDash([s*.014,s*.017])
    for(const v of [-.5,.5]){
      path([[v,-1.2],[v,1.2]],null,'#f5eddb82')
      path([[-1.2,v],[1.2,v]],null,'#f5eddb82')
    }
    c.setLineDash([])
    const f=ramp(k,.03,.56)
    for(let i=1;i<10;i++){
      const d=i*.1-.5
      path([[d,-.5],[d,-.5+f]],null,'#accecd63')
      path([[-.5,d],[-.5+f,d]],null,'#accecd63')
    }
    for(let i=0;i<4;i++){
      const a=bound[i],b=bound[i+1]
      const p=ramp(k,i*.048,.30+i*.048)
      path([a,[mix(a[0],b[0],p),mix(a[1],b[1],p)]],null,'#ffd7a2',Math.max(1.4,s*.004))
      const [x,y]=at(...a)
      c.beginPath();c.arc(x,y,Math.max(3,s*.011),0,7);c.fillStyle='#ffdaae';c.fill()
    }
    c.globalAlpha=ramp(k,.22,.47)
    c.textAlign='center';c.textBaseline='middle'
    const size=Math.max(12,s*.045)
    for(const [a,b,y] of [[0,.5,1],[.5,0,-1]]){
      c.save();c.translate(...at(a,b));c.rotate(Math.atan2((y===1?si:-co)*z,y===1?co:si))
      if(y===-1&&si<0)c.rotate(Math.PI)
      c.fillStyle='#fff4d8';c.shadowColor='#000';c.shadowBlur=5;c.font='500 '+size+'px Pretendard,sans-serif'
      c.fillText('100 m',0,(size+4)*(y===1||si>=0?1:-1));c.restore()
    }
    c.globalAlpha=ramp(k,.40,.62)
    c.shadowColor='#04101b';c.shadowBlur=14;c.fillStyle='#ffdaa7'
    c.font='500 '+Math.max(25,s*.112)+'px Book,Georgia,serif'
    c.fillText(en?'10,000 m²':'10,000㎡',x0,y0)
  }
  function front(path,w,h,en,still){
    const t=still?+(path>=5.5):clamp((path-5.19)/.76)
    const between=path>5.15&&path<6.09
    if(between||!flight.hidden){
      if(!still&&between)join(t,w,h)
      else flight.hidden=true
    }
    prop(sizesPanel,'--arrival',still?1:ramp(t,.59,1))
    prop(sizesPanel,'--read',still?1:ramp(t,.46,.94))
    if(path>=3.05&&path<5.24)prop(hero,'--reveal',still?1:ramp(path,3.23,3.94)*(1-ramp(path,4.17,4.75)))
    // The retrospective is a single dated scene with a rewind into the register.
    const rewind=still?+(path>=7.76&&path<9.34):ramp(path,7.36,7.98)*(1-ramp(path,9.02,9.78))
    expose(history,rewind)
    if(rewind>0){
      const v=still?1:ramp(path,7.68,8.47)
      const next=String(Math.round(2026-v*50))
      if(next!==count.textContent)count.textContent=next
      prop(history,'--old',still?1:ramp(path,8.37,8.64))
      prop(history,'--clock',still?1:ramp(path,7.68,8.02))
    }
    const density=still?+(path>=14.03&&path<16.34):ramp(path,13.63,14.33)*(1-ramp(path,15.93,16.84))
    expose(ground,density)
    if(density>0){
      const k=still?1:ramp(path,13.92,15.91)
      drawArea(k,w,h,en)
      prop(ground,'--engrave',ramp(k,.03,.29))
      prop(ground,'--expose',still?1:ramp(path,15.2,16.04))
      prop(ground,'--depart',still?1:1-ramp(path,15.91,16.34))
    }
    if(path>15.69||lastPlate!==0){
      const phase=still?1:ramp(path,15.94,16.87)
      prop(comparison,'--enter',phase)
      comparison.inert=phase<.51
      const t=still?1:Math.round(ramp(path,16.04,16.83)*100)*.01
      if(lastPlate!==t){models.scroll(t);lastPlate=t}
    }
  }
  // One interval per cut. Travel is linear in playback.js, so the same
  // exposure applies to scrolling, playback, pausing and seeking backwards.
  const shots=Array.from(closing.querySelectorAll('.end-title,.end-verse p,.bm-credit'))
  const actions=Array.from(closing.querySelectorAll('footer button'))
  const sound=id('score-toggle')
  const timing=[3.45,6.95,6.95,7.35,6.65,13.5]
  const finale={
    start:()=>closing.offsetTop,
    stops(mark,max){
      const y=closing.offsetTop,step=(max-y)/timing.length
      let at=1.25
      mark('end',y,at,1.65)
      timing.forEach((seconds,i)=>{
        at+=seconds
        mark('ending-'+(i+1),y+step*(i+1),0,seconds,true,at)
      })
    }
  }
  function closingFrame(still,h){
    const y=scrollY-closing.offsetTop
    if(y < -h)return
    const p=timing.length*clamp(y/Math.max(1,closing.offsetHeight-innerHeight))
    const i=Math.min(timing.length-1,Math.floor(p))
    const remaining=(1+i-p)*timing[i]
    // The intervening silence is visual. There is never a double exposure of type.
    const last=i===timing.length-1
    const out=last?4.1:3.45,after=last?2.35:2
    const opacity=j=>{
      if(still)return +(j===Math.round(p))
      if(j===i)return ramp(remaining,after,out)*(i===0?ramp(y/h,-.75,-.06):1)
      if(j===i+1)return 1-ramp(remaining,0,last?1.8:1.6)
      return 0
    }
    shots.forEach((node,j)=>prop(node,'opacity',opacity(j).toFixed(4)))
    const credit=opacity(shots.length-1)
    prop(closing,'--credit',credit.toFixed(4))
    if(sound.inert!==(credit>=.5))sound.inert=credit>=.5
    for(const b of actions)if(b.inert!==(credit<.5))b.inert=credit<.5
  }
  function tail(v,q,still,h){
    const entry=still?+(v<1.13):1-ramp(v,.95,1.87)
    expose(altitude,entry)
    if(entry>0)prop(altitude,'--up',still?0:ramp(v,.28,1.12))
    prop(high,'--build',still?1:ramp(v,1.06,1.88))
    prop(regional,'--night',still?1:ramp(q,-.84,-.05))
    closingFrame(still,h)
    high.inert=entry>.5
  }
  return {front,tail,finale}
}
