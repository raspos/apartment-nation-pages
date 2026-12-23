// Drawing order and camera use metres in the same local grid as the site model.
// A ring is never matched to a roof in the film. The datum is the real site.
window.Survey=(()=>{
  function ease(x){
    const t=Math.min(1,Math.max(0,x))
    return t*t*(3-2*t)
  }
  function draw(c,rows,w,h,pose,sky,q,colour){
    const intro=ease((q-3.11)/.86),pull=1-intro
    const pitch=pose.pitch+(.29-pose.pitch)*pull
    const theta=pose.theta-.38*pull
    const si=Math.sin(theta),co=Math.cos(theta),v=Math.sin(pitch),u=Math.cos(pitch)
    const scale=pose.scale*Math.exp(pull*(w<h?1.95:1.61))
    const x=pose.x+(w*.51-pose.x)*pull,y=pose.y+(h*.69-pose.y)*pull
    const camera={x,y,theta,pitch,scale,ink:true}
    const project=([e,n],z)=>[x+(e*co+n*si)*scale,y+((e*si-n*co)*v-z*u)*scale]
    const mass=ease((q-3.33)/.54)
    const trace=ease((q-3.03)/.29)*(1-ease((q-3.55)/.42))
    const fill=ease((q-3.38)/.52)
    c.clearRect(0,0,w,h)
    c.save()
    if(sky>0&&mass>0){
      c.save()
      c.globalAlpha=sky*mass
      Architecture.radial(c,x,y-h*.15,w*.63,h*.88,['#314455','#172b3a','#09131c00'])
      c.translate(x,y);c.scale(1,v);c.rotate(theta)
      const range=2*Math.hypot(w,h)
      let step=50*scale
      while(step<22)step*=2
      c.beginPath();c.strokeStyle='#bccbd91d';c.lineWidth=.8
      for(let i=-Math.ceil(range/step);i<=range/step;i++){
        c.moveTo(i*step,-range);c.lineTo(i*step,range)
        c.moveTo(-range,i*step);c.lineTo(range,i*step)
      }
      c.stroke();c.restore()
    }
    if(mass>0){
      c.globalAlpha=mass
      Architecture.city(c,rows,camera)
    }
    c.lineJoin='round'
    for(const b of rows){
      const z=b.height||0
      const ring=b.points.map(p=>project(p,z))
      const [a,d]=ring[0]
      const wave=ease((q-3.04-.10*a/w-.08*(1-d/h))/.22)
      if(trace>0&&wave>0){
        c.globalAlpha=trace*wave
        c.beginPath()
        for(const [x0,y0] of ring)c.lineTo(x0,y0)
        c.closePath()
        c.strokeStyle='#f5f4e9';c.lineWidth=w>2200?2:1.2;c.stroke()
        if(z){
          const dz=z*scale*u*wave
          c.beginPath()
          ring.forEach(([r,t],i)=>{
            const [r1,t1]=ring[(i+1)%ring.length]
            if(Math.hypot(r1-r,t1-t)>7){
              c.moveTo(r,t);c.lineTo(r,t+dz)
              c.moveTo(r,t+dz);c.lineTo(r1,t1+dz)
            }
          })
          c.lineWidth=.8;c.strokeStyle='#c4dae5a8';c.stroke()
        }
      }
      if(z&&fill>0){
        c.globalAlpha=fill*.83
        Architecture.surface(c,ring,colour,'#ffe6cc',.6)
      }
    }
    c.restore()
  }
  return {draw}
})()
