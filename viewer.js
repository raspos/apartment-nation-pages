// All roofs use the original rings. Inset highlights are clipped to these
// rings, and do not imply a measured setback, parapet or façade.
window.ArchitecturalPlan=function(c,shapes,x,y,scale,theta,w,h){
  const s=Math.sin(theta),q=Math.cos(theta)
  const screen=([e,n])=>[x+(e*q+n*s)*scale,y-(n*q-e*s)*scale]
  const paths=shapes.map(b=>{
    const path=new Path2D()
    b.points.forEach(a=>path.lineTo(...screen(a)))
    path.closePath()
    return path
  })
  c.save()
  Architecture.radial(c,x,y,w*.57,h*.53,['#4e76859c','#32516365','#192f4500'])
  c.lineJoin='round'
  const grid=100*scale
  c.save()
  c.translate(x,y);c.rotate(theta)
  const extent=Math.ceil(Math.hypot(w,h)*.5/grid)
  const shade=c.createRadialGradient(0,0,0,0,0,Math.max(w,h)*.52)
  shade.addColorStop(0,'#bfe4f65c');shade.addColorStop(.7,'#c7eafa31');shade.addColorStop(1,'#d9f2ff00')
  c.strokeStyle=shade;c.lineWidth=.55
  c.beginPath()
  for(let k=-extent;k<=extent;k++){
    c.moveTo(k*grid,-extent*grid);c.lineTo(k*grid,extent*grid)
    c.moveTo(-extent*grid,k*grid);c.lineTo(extent*grid,k*grid)
  }
  c.stroke()
  c.restore()
  const metal=c.createLinearGradient(x-w*.45,y-h*.26,x+w*.45,y+h*.26)
  ;['#deaa76','#ffe3b9','#fff4d9','#ecc691','#ffe9c7'].forEach((v,i)=>metal.addColorStop(i*.25,v))
  const rim=Math.max(.42,Math.min(1.2,scale*2))
  c.fillStyle='#0209137f'
  for(const d of [4,2]){
    c.save();c.translate(d*scale,d*scale*.92)
    for(const shape of paths)c.fill(shape)
    c.restore()
  }
  for(const path of paths){
    c.fillStyle=metal;c.fill(path)
    c.save();c.clip(path)
    c.lineWidth=rim*4;c.strokeStyle='#6f442a8c';c.stroke(path)
    c.lineWidth=rim*2;c.strokeStyle='#ffedcb';c.stroke(path)
    c.restore()
  }
  c.restore()
}
// An enlarged footprint is a plan by default. In section view the vertical
// channel encodes storeys. No missing building height is imputed.
window.SiteViewer=function(){
  const dialog=document.getElementById('viewer'),picture=document.getElementById('detail')
  const heading=dialog.querySelector('h2'),text=dialog.querySelector('p')
  const rotation=document.getElementById('rotation'),mode=document.getElementById('tilt')
  let site,english,raised=false
  const L=(a,b)=>english?b:a
  function draw(){
    if(!dialog.open||!site)return
    const w=picture.clientWidth,h=picture.clientHeight
    if(!w||!h)return
    const pixel=Math.min(3,Math.max(2,devicePixelRatio||1))
    picture.width=Math.round(w*pixel);picture.height=Math.round(h*pixel)
    const c=picture.getContext('2d')
    c.setTransform(pixel,0,0,pixel,0,0)
    const theta=Number(rotation.value)*Math.PI/180
    const all=site.shapes.flatMap(b=>b.points)
    const extent=Math.max(...all.map(p=>Math.hypot(...p)))*2
    const pitch=raised?.68:Math.PI/2
    const scale=Math.min((w-18)/extent,(h-30)/extent)
    const centerX=w/2,centerY=h/2+(raised?h*.073:0)
    const length=scale*100
    if(!raised)ArchitecturalPlan(c,site.shapes,centerX,centerY,scale,theta,w,h)
    else{
      Architecture.radial(c,centerX,centerY,w*.56,h*.53,['#47647486','#31475e58','#14283800'])
      c.save();c.translate(centerX,centerY);c.scale(1,Math.sin(pitch));c.rotate(theta)
      c.strokeStyle='#8fbdd321';c.lineWidth=.8
      for(let a=-10;a<=10;a++){
        c.beginPath();c.moveTo(a*length,-length*10);c.lineTo(a*length,length*10)
        c.moveTo(-length*10,a*length);c.lineTo(length*10,a*length);c.stroke()
      }
      c.restore()
      Architecture.city(c,site.shapes,{x:centerX,y:centerY,theta,pitch,scale,levelScale:extent/220,detail:2})
    }
    c.strokeStyle='#dee4e6';c.fillStyle='#e1e7e9';c.lineWidth=1.2
    c.font='12px Pretendard, sans-serif'
    c.beginPath();c.moveTo(12,h-14);c.lineTo(12,h-9);c.lineTo(12+length,h-9);c.lineTo(12+length,h-14);c.stroke()
    c.fillText('100 m',12,h-20)
    c.save();c.translate(w-33,33);c.rotate(Math.atan2(Math.sin(theta),Math.cos(theta)*Math.sin(pitch)))
    c.textAlign='center';c.fillText('N',0,-14)
    Architecture.surface(c,[[-5,7],[0,-10],[5,7],[0,4]],'#e1e7e9')
    c.restore()
    mode.setAttribute('aria-pressed',String(raised))
    mode.textContent=raised?L('평면으로 보기','View plan'):L('층수로 세워 보기','Show floor counts')
    text.textContent=raised?L('높이는 지상층 수에 비례한 도식이다. 실제 건물 높이와 다르다.','Vertical scale represents floor counts, not measured height.')+
      (site.known===site.count?'':L(' 층수가 없는 316동은 윤곽만 표시했다.',' Tower 316 has no floor count and remains an outline.')):
      L('주거동 '+site.count+'개 · 동별 최근접 거리 중앙값 약 '+site.gap+'m',site.count+' blocks · Median nearest gap ≈ '+site.gap+' m')
    picture.setAttribute('aria-label',heading.textContent+' · '+text.textContent)
  }
  dialog.querySelector('.dialog-line button').onclick=()=>dialog.close()
  rotation.oninput=draw
  mode.onclick=()=>{raised=!raised;draw()}
  addEventListener('resize',draw)
  return (record,en)=>{
    site=record;english=en;raised=false;rotation.value=0
    heading.textContent=site.year+' · '+L(site.ko,site.en)
    dialog.showModal()
    draw()
  }
}
