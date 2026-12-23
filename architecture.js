// Orthographic camera in site-local metres. The OSM rings are ordered CCW.
window.Architecture = (() => {
  const PI=Math.PI, sin=Math.sin, cos=Math.cos
  function surface(c,points,fill,stroke,width=1) {
    c.beginPath()
    for(const [x,y] of points)c.lineTo(x,y)
    c.closePath()
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  }
  function radial(c,x,y,w,h,colors){
    c.save();c.translate(x,y);c.scale(w,h)
    const g=c.createRadialGradient(0,0,0,0,0,1)
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
  const mix=(a,b,t)=>a.map((n,i)=>Math.round(n*(1-t)+b[i]*t))
  const rgb=arr=>'rgb('+arr.join(',')+')'
  // Schematic crown details. Keep the high point at the recorded height.
  function crown(c,ring,z,cap,screen,shade){
    let start,ux,uy,length=0
    for(let i=0;i<ring.length;i++){
      const a=ring[i],b=ring[(i+1)%ring.length]
      const len=Math.hypot(b[0]-a[0],b[1]-a[1])
      if(len>length){length=len;start=a;ux=(b[0]-a[0])/len;uy=(b[1]-a[1])/len}
    }
    if(length<9||cap<=0)return
    const place=(u,v,alt)=>screen([start[0]+ux*u-uy*v,start[1]+uy*u+ux*v],z+alt)
    const box=(u,v,a,b,t,pale)=>{
      const ring=[[u,v],[u+a,v],[u+a,v+b],[u,v+b]]
      const bottom=ring.map(p=>place(...p,0)),top=ring.map(p=>place(...p,t))
      for(let i=0;i<4;i++){
        const j=(i+1)%4
        if(top[j][0]<top[i][0])continue
        const bright=top[j][1]>top[i][1]
        surface(c,[bottom[i],bottom[j],top[j],top[i]],shade(bright?[180,179,169]:[58,78,94]))
      }
      surface(c,top,shade(pale?[236,224,195]:[75,100,122]),shade([221,220,198]),.45)
    }
    const modules=length>28?2:1
    for(let j=0;j<modules;j++){
      const u=(j+.5)*length/modules
      box(u-3.4,2.45,6.8,4.25,cap,true)
      if(length>23)box(u-6.3,2.8,2.5,3.1,cap*.67,false)
      box(u-2.3,1.1,4.7,1.05,cap*.55,false)
    }
    if(length>25){
      const [x,y]=place(length*.25,3.5,cap)
      c.fillStyle='#ffb382';c.fillRect(x,y-1,.95,1.2)
    }
  }
  function city(c,blocks,{x,y,scale,theta,pitch,detail=0,plan=false,ink=false,levelScale=0}){
    const s=sin(theta),q=cos(theta),v=sin(pitch),h=cos(pitch)
    const rotate=([e,n])=>[e*q+n*s,n*q-e*s]
    const screen=([u,d],z=0)=>[x+u*scale,y-(d*v+z*h)*scale]
    const buildings=blocks.map(b=>{
      const ring=b.points.map(rotate)
      const center=ring.reduce(([x,y],[u,d])=>[x+u/ring.length,y+d/ring.length],[0,0])
      const z=plan?0:levelScale?(b.levels||0)*levelScale:(b.height||0)
      const cap=detail>1?Math.min(3.45,z*.05):0
      return {...b,ring,z:z-cap,center,cap}
    }).sort((a,b)=>b.center[1]-a.center[1])
    const maxDepth=Math.max(...buildings.map(b=>b.center[1]))
    const minDepth=Math.min(...buildings.map(b=>b.center[1]))
    c.save()
    c.lineJoin='round'
    if(!plan){
      for(const {ring,center,z} of buildings){
        const [u,t]=screen(center)
        if(detail)radial(c,u,t,46*scale,26*scale,['#000b12cd','#020a1350','#04111a00'])
        // Oblique ground shadow, drawn behind all geometry.
        const base=ring.map(p=>screen(p))
        const tip=base.map(([a,b])=>[a+z*scale*.84,b+z*scale*.22])
        c.beginPath()
        for(let i=0;i<base.length;i++){
          const j=(i+1)%base.length
          c.moveTo(...base[i]);c.lineTo(...base[j]);c.lineTo(...tip[j]);c.lineTo(...tip[i]);c.closePath()
        }
        const grad=c.createLinearGradient(u,t,u+z*scale*.84,t+z*scale*.22)
        grad.addColorStop(0,'#000712a6');grad.addColorStop(1,'#02071200')
        c.fillStyle=grad;c.fill('evenodd')
      }
    }
    for(const {ring,center,z,levels,name,id,cap} of buildings){
      const top=ring.map(p=>screen(p,z))
      if(!plan&&!z){surface(c,top,null,'#b2bcc4aa',.85);continue}
      const depth=(center[1]-minDepth)/(maxDepth-minDepth||1)
      const fog=detail ? Math.pow(depth,1.75)*.71 : ink ? depth*.42 : 0
      const shade=col=>rgb(mix(col,[27,46,60],fog))
      if(plan){
        surface(c,top,ink?'#719dad':'#eac59a','#fff0d6',.65)
        continue
      }
      const faces=[]
      ring.forEach((a,i)=>{
        const b=ring[(i+1)%ring.length]
        const du=b[0]-a[0], dd=b[1]-a[1]
        if(du<.01)return
        faces.push({a,b,du,dd,len:Math.hypot(du,dd),depth:(a[1]+b[1])/2})
      })
      faces.sort((a,b)=>b.depth-a.depth)
      for(const {a,b,du,dd,len} of faces){
        const [x0,y0]=screen(a,z),wall=z*h*scale
        if(wall<.001)continue
        const light=Math.max(0,(-dd*.87+du*.49)/len)
        const face=ink?mix([30,58,77],[179,207,214],light**1.35):mix([57,82,99],[239,221,188],Math.pow(light,1.5))
        const lit=light>.48
        c.save()
        // Local face axes follow each measured footprint segment.
        c.transform(du*scale,-dd*v*scale,0,wall,x0,y0)
        const g=c.createLinearGradient(0,0,0,1)
        g.addColorStop(0,shade(face))
        g.addColorStop(.47,shade(mix(face,[72,98,112],.24)))
        g.addColorStop(1,shade(mix(face,[11,30,48],detail?.86:.53)))
        c.fillStyle=g;c.fillRect(-.004,0,1.008,1)
        if(ink&&du*scale>3){
          c.fillStyle='#ecfbff46'
          c.fillRect(0,0,.65/(du*scale),1)
        }
        if(detail && len>6 && len<14 && levels){
          c.fillStyle='rgba(10,34,55,.21)';c.fillRect(.06,.017,.21,.983)
          c.fillRect(.79,.01,.12,.99)
          for(let j=1;j<levels;j++){
            c.fillStyle=lit?'#1a304483':'#08172b91';c.fillRect(.11,(j+.21)/levels,.11,.58/levels)
            if(j%4===0){c.fillStyle='#f0c89e55';c.fillRect(.11,(j+.26)/levels,.09,.34/levels)}
          }
          c.fillStyle=lit?'#fff2d538':'#cad9e531';c.fillRect(.32,.007,.065,.993)
        }else if(detail && du*scale>2 && len>3 && levels){
          // A graphic screen on the facade. These marks are not unit counts or observations.
          const columns=Math.max(1,Math.round(len/3.45)),cw=1/columns,ch=1/levels
          c.fillStyle=lit?'#1e334456':'#0e1e3077'
          for(let j=0;j<columns;j++){
            c.fillRect(j*cw+cw*.085,.025,cw*(j%3===2?.46:.75),.97)
          }
          if(detail>1 && du*scale>5){
            for(let f=1;f<levels;f++){
              const t=f*ch
              c.fillStyle=lit?'rgba(241,229,201,'+(.56*(1-t)*(1-fog))+')':'rgba(177,202,212,'+(.26*(1-t)*(1-fog))+')'
              c.fillRect(0,t,1,ch*.21)
              c.fillStyle='rgba(8,24,40,'+(.49*(1-fog))+')'
              c.fillRect(0,t+ch*.21,1,ch*.12)
              for(let j=0;j<columns;j++){
                const mark=Math.abs(Math.sin((+id%1051+f*19+j*271+len)*5.849)*3817)%1
                if(mark<.12){
                  c.fillStyle=mark<.043?'rgba(255,217,157,'+(.94-fog)+')':'rgba(236,186,123,'+(.60-fog*.6)+')'
                  c.fillRect((j+.13)*cw,t+ch*.35,cw*(j%3===2?.32:.58),ch*.47)
                }else if(mark>.70){
                  c.fillStyle='rgba(3,17,31,.32)'
                  c.fillRect((j+.14)*cw,t+ch*.34,cw*.4,ch*.54)
                }
              }
            }
          }
          for(let j=0;j<columns;j+=3){
            c.fillStyle=lit?'rgba(235,225,204,.29)':'rgba(114,151,168,.22)'
            c.fillRect(j*cw,.012,cw*.19,.98)
            c.fillStyle='rgba(3,18,31,.32)'
            c.fillRect((j+.19)*cw,.012,cw*.12,.98)
          }
        }
        c.restore()
      }
      surface(c,top,shade(ink?[229,210,177]:detail?[222,215,196]:[214,228,230]),shade([248,232,200]),detail?.8:.4)
      if(detail>1){
        const [u,t]=screen(center,z)
        const inset=top.map(([a,b])=>[u+(a-u)*.88,t+(b-t)*.88])
        surface(c,inset,shade([161,171,171]),shade([117,133,141]),.65)
        // Fine parapet line and a stepped silhouette distinguish the roof from the facade.
        const line=top.map(([a,b])=>[u+(a-u)*.79,t+(b-t)*.79])
        surface(c,line,null,shade([193,197,188]),.65)
        crown(c,ring,z,cap,screen,shade)
      }
    }
    c.restore()
  }
  // Fit both the base and the roof of every measured outline into the reading area.
  function framing(blocks,w,h,vertical,theta=vertical?1.74:.82){
    const pitch=vertical?1:.77
    const s=sin(theta),q=cos(theta),v=sin(pitch),f=cos(pitch)
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
    for(const b of blocks)for(const [e,n] of b.points){
      const u=e*q+n*s,d=(e*s-n*q)*v
      left=Math.min(left,u);right=Math.max(right,u)
      top=Math.min(top,d-f*(b.height||0));bottom=Math.max(bottom,d)
    }
    const scale=Math.min(w*(vertical?.9:.584)/(right-left),h*(vertical?.485:.705)/(bottom-top))
    const x=w*(vertical?.50:.68)-(left+right)*scale/2
    const y=h*(vertical?.598:.49)-(top+bottom)*scale/2
    return {x,y,scale,theta,pitch}
  }
  function opening(c,blocks,w,h,camera,sky){
    const {x,y,scale,theta,pitch}=camera
    c.clearRect(0,0,w,h)
    if(sky>0){
      c.save()
      c.globalAlpha=sky
      radial(c,x,y-h*.16,w*.65,h*.85,['#354f61','#1a3243','#09131c00'])
      c.translate(x,y);c.scale(1,sin(pitch));c.rotate(theta)
      c.strokeStyle='#a3c7d71c';c.lineWidth=.75
      const range=2*Math.hypot(w,h)
      let step=50*scale
      while(step<22)step*=2
      c.beginPath()
      for(let i=-Math.ceil(range/step);i<=range/step;i++){
        c.moveTo(i*step,-range);c.lineTo(i*step,range)
        c.moveTo(-range,i*step);c.lineTo(range,i*step)
      }
      c.stroke();c.restore()
    }
    city(c,blocks,{...camera,ink:true})
  }
  return {city,opening,surface,radial,framing}
})()
