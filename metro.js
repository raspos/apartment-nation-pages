// One point per catalogue entry, keyed to K-apt where the crosswalk is unique.
window.Metro = function(canvas,rows) {
  const ctx=canvas.getContext('2d',{alpha:false})
  const el=id=>document.getElementById(id), tip=el('tooltip')
  const clamp=(n,a,b)=>Math.min(Math.max(n,a),b)
  const linked=new Map(rows.filter(r=>r[6]!=null).map(r=>[r[0],r]))
  const data=CATALOGUE.map(([ref,name,type,lon,lat,code,rawDate,rawUnits,addr])=>{
    const r=linked.get(code)
    const project=type==='ABYG'||type==='EBYG'
    const date=r?.[2]||String(rawDate??'').replace(/^(\d{4})(\d\d)$/,'$1-$2')
    const year=project?null:Number(date.slice(0,4))
    return {ref,name,type,code,date,year,project,floor:r?.[4],units:r?r[3]:rawUnits,
      n:+(/^목동신시가지(\d+)단지$/.exec(name)?.[1]||0),place:addr||r?.[8]||'',
      east:(lon-127)*88.32,north:(lat-37.49)*110.99}
  })
  const sources={
    all:data,jgc:data.filter(a=>a.type==='JGC'),
    mok:data.filter(a=>a.n).sort((a,b)=>a.n-b.n),
    built:data.filter(a=>!a.project).sort((a,b)=>a.year-b.year)
  }
  let filter='all',lastCaption=''
  const openingTitle=document.querySelector('#out-copy h2')
  const openingText=document.querySelector('#out-copy .deck')
  const generalTitle=[openingTitle.innerHTML,openingTitle.dataset.en]
  const generalText=[openingText.innerHTML,openingText.dataset.en]
  const tabs=Array.from(document.querySelectorAll('[data-filter]'))
  function choose(value){
    filter=value
    el('atlas').dataset.scope=value
    tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)))
    reset()
  }
  tabs.forEach(b=>b.onclick=()=>choose(b.dataset.filter))
  const colors=[[103,132,172],[133,182,204],[198,216,206],[244,201,149],[243,147,88]]
  function palette(y){
    const z=clamp((y-1965)/61*4,0,3.9999),i=Math.floor(z)
    const t=colors[i].map((v,j)=>Math.round(v+(colors[i+1][j]-v)*(z-i)))
    return [1,.53,1.16].map(f=>'rgb('+t.map(q=>Math.round(q*f)).join(',')+')')
  }
  data.forEach(p=>{p.colors=palette(p.year)})
  let zoom=1,dx=0,dy=0,w,h,mobile,flat=false,state,drag,shown=[],paintFrame=0,selected
  function size(width,height,dpr,small) {
    w=width;h=height;mobile=small
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
    ctx.setTransform(dpr,0,0,dpr,0,0)
    dx=dy=0;zoom=1
  }
  // Units are metres in the site drawing and kilometres on the atlas.
  // Same local origin as the Helio City footprint extract.
  const anchor=[(127.10725065-127)*88.32,(37.49746595-37.49)*110.99]
  const unitSite=rows.find(row=>row[0]==='A10025850')
  const helio=[(unitSite[6]-127)*88.32,(unitSite[7]-37.49)*110.99]
  // Surface finish stays fixed while the geographic grid moves with the camera.
  let grain
  function paper(){
    if(!grain){
      const tile=document.createElement('canvas')
      tile.width=tile.height=157
      const g=tile.getContext('2d'),im=g.createImageData(157,157)
      let seed=996
      for(let i=0;i<im.data.length;i+=4){
        seed=seed*16807%2147483647
        im.data[i]=im.data[i+1]=im.data[i+2]=seed%2?195:0
        im.data[i+3]=seed%6
      }
      g.putImageData(im,0,0)
      grain=ctx.createPattern(tile,'repeat')
    }
    ctx.fillStyle=grain;ctx.fillRect(0,0,w,h)
  }
  const ease=t=>{const j=clamp(t,0,1);return j*j*(3-2*j)}
  function ground(f,yaw,x,y,scale,frame,district,lite){
    ctx.fillStyle='#07111a';ctx.fillRect(0,0,w,h)
    const centerX=w*(mobile?.49:.64)
    Architecture.radial(ctx,centerX,h*(mobile?.59:.48),frame*.83,frame*.79,
      ['#203a49','#182f40','#0d1c28','#07111a'])
    // Only a coordinate grid and the observed points are on this ground plane.
    ctx.save()
    ctx.translate(x,y);ctx.scale(1,f);ctx.rotate(yaw)
    const k=(district?.5:scale<5?20:scale>20?5:10)*scale
    const reach=Math.hypot(w,h)/f
    // Work in the visible neighbourhood even when the origin is well off screen.
    const X=w*.5-x,Y=(h*.5-y)/f
    const a=Math.round((X*Math.cos(yaw)+Y*Math.sin(yaw))/k)
    const b=Math.round((Y*Math.cos(yaw)-X*Math.sin(yaw))/k)
    ctx.translate(a*k,b*k)
    const count=Math.ceil(.5*reach/k)+1
    if(count<90){
      const end=k*count
      ctx.lineWidth=.83;ctx.strokeStyle='#afdaec13';ctx.beginPath()
      for(let i=-count;i<=count;i++){
        ctx.moveTo(i*k,-end);ctx.lineTo(i*k,end)
        ctx.moveTo(-end,i*k);ctx.lineTo(end,i*k)
      }
      ctx.stroke()
      if(!lite&&count<27&&k>30){
        const m=clamp(k*.038,1.3,3.5)
        ctx.beginPath()
        for(let i=-count;i<=count;i++)for(let j=-count;j<=count;j++){
          ctx.moveTo(i*k-m,j*k);ctx.lineTo(i*k+m,j*k)
          ctx.moveTo(i*k,j*k-m);ctx.lineTo(i*k,j*k+m)
        }
        ctx.strokeStyle='#b1d1de40';ctx.lineWidth=1;ctx.stroke()
      }
    }
    ctx.restore()
    if(!lite)paper()
  }
  // A low-resolution light pass uses only the projected, dated marks.
  // Project and unmatched symbols remain unlit. No invented geography.
  const light=document.createElement('canvas')
  const glow=light.getContext('2d')
  function scatter(){
    if(shown.length<100)return
    const k=clamp(Math.min(w,h)/59,8,37)
    const W=Math.ceil(w/k),H=Math.ceil(h/k)
    if(light.width!==W||light.height!==H){
      light.width=W;light.height=H
    }else glow.clearRect(0,0,W,H)
    glow.globalAlpha=.012
    glow.fillStyle='#71b7dc'
    for(const p of shown)if(p.code&&p.year<2000)glow.fillRect(p.x/k-1.4,(p.y-p.z*.4)/k-1.4,2.8,2.8)
    glow.fillStyle='#cc915d'
    for(const p of shown)if(p.code&&p.year>=2000)glow.fillRect(p.x/k-1.4,(p.y-p.z*.4)/k-1.4,2.8,2.8)
    ctx.save()
    ctx.globalAlpha=.31;ctx.globalCompositeOperation='screen'
    ctx.drawImage(light,0,0,W*k,H*k)
    ctx.restore()
  }
  function column(a,r,early,depth){
    const {x,y,z,colors}=a,top=y-z
    // Split fill near the subpixel limit. More of the side faces and each
    // floor become legible when the view is close enough to resolve them.
    if(r<2.75||z<3){
      ctx.fillStyle=colors[1];ctx.fillRect(x-r,top,2*r,z)
      ctx.fillStyle=colors[0];ctx.fillRect(x-r,top,r*1.15,z)
      ctx.fillStyle=colors[2];ctx.fillRect(x-r,top,2*r,Math.max(.85,r*.54))
      return
    }
    const seam=x+r*.32,slant=r*depth*.66
    ctx.beginPath()
    ctx.moveTo(x-r,top);ctx.lineTo(x-r,y);ctx.lineTo(seam,y+slant);ctx.lineTo(x+r,y);ctx.lineTo(x+r,top);ctx.closePath()
    ctx.fillStyle=colors[1];ctx.fill()
    ctx.beginPath();ctx.moveTo(x-r,top);ctx.lineTo(x-r,y);ctx.lineTo(seam,y+slant);ctx.lineTo(seam,top);ctx.closePath()
    ctx.fillStyle=colors[0];ctx.fill()
    if(z/a.floor>1.65&&r>3.4){
      const dz=z/a.floor
      ctx.save()
      ctx.translate(x-r,top);ctx.transform(1,slant/(1.32*r),0,1,0,0)
      ctx.fillStyle='#0a1e3091'
      for(let i=0;i<a.floor;i++)ctx.fillRect(.14*r,(i+.2)*dz,1.06*r,.53*dz)
      ctx.fillStyle='#c7dfe495'
      ctx.fillRect(r*.6,0,.07*r,z)
      ctx.restore()
    }
    ctx.beginPath();ctx.moveTo(x-r,top);ctx.lineTo(x-.32*r,top-slant)
    ctx.lineTo(x+r,top);ctx.lineTo(seam,top+slant);ctx.closePath()
    ctx.fillStyle=early>.75?'#c1e3fc':colors[2];ctx.fill()
  }
  // Source names tied to matched points. The leaders travel with the actual sites.
  const landmarks=[
    ['여의도공작','Yeouido Gongjak',-1,-1],
    ['이촌한강맨션','Ichon Hangang Mansion',1,1],
    ['낙원아파트','Nagwon',1,-1]
  ]
  function beginnings(early,en){
    ctx.save()
    ctx.globalAlpha=ease((early-.69)/.26)
    ctx.lineJoin='round'
    const sz=mobile?11:clamp(w*.0098,13,26)
    ctx.font='510 '+sz+'px Pretendard, sans-serif'
    ctx.textBaseline='middle'
    for(const [ko,english,d,v] of landmarks){
      const p=shown.find(row=>linked.get(row.code)?.[1]===ko)
      if(!p)continue
      const caption=en?english:ko
      const x=p.x,y=p.y-p.z,L=ctx.measureText(caption).width
      const dy=(mobile?2:3)*sz*v
      const ty=y+dy,tx=x+d*(Math.abs(dy)+sz*1.2)
      if(ty<h*(mobile?.418:.21)||ty>h*(mobile?.71:.706)||tx-(d<0?L:0)<w*(mobile?.025:.375)||tx+(d>0?L:0)>w*(mobile?.822:.96))continue
      ctx.strokeStyle='#d4e7ee9e';ctx.lineWidth=1
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+d*Math.abs(dy),ty);ctx.lineTo(tx-d*sz*.33,ty);ctx.stroke()
      ctx.textAlign=d===1?'left':'right'
      ctx.strokeStyle='#0d1d2a';ctx.lineWidth=4;ctx.strokeText(caption,tx,ty)
      ctx.fillStyle='#d7e7ef';ctx.fillText(caption,tx,ty)
    }
    ctx.restore()
  }
  let pose
  function draw(next){
    state=next
    let {year,growth,progress,reduce,lite,en,partial}=state
    const scope=growth?'built':state.from?'all':filter
    const district=scope==='mok',source=sources[scope]
    const planar=flat||lite,p=reduce||lite?1:progress
    const count=growth?source.filter(a=>a.year<=year).length:source.length
    canvas.dataset.records=count
    const captionKey=scope+'-'+en
    if(growth)lastCaption=''
    if(!growth&&lastCaption!==captionKey){
      lastCaption=captionKey
      const titles=scope==='mok'?['목동신시가지','Mokdong New Town']:scope==='jgc'?['재건축 아파트','Reconstruction']:generalTitle
      const narrative=scope==='mok'?
        ['1985년 1단지에서 시작해 1988년까지 14개 단지가 들어섰다. 1~7단지는 목동, 8~14단지는 신정동에 있다.','Fourteen complexes opened from 1985 to 1988. Numbers 1–7 are in Mok-dong and 8–14 in Sinjeong-dong.']:
        scope==='jgc'?['재건축 분류 521건 중 317곳은 K-apt와 대조했다. 나머지 204건은 원본에 기록된 위치를 빈 원으로 표시했다.','Of 521 JGC records, 317 match the K-apt register. Open circles mark the other 204.']:generalText
      openingTitle.innerHTML=titles[+en];openingText.innerHTML=narrative[+en]
      const brief=scope==='mok'?(en?'Mokdong New Town · 14 complexes, 392 buildings, 26,629 homes. Select a number.':'14개 단지 · 392개 동 · 26,629가구. 번호를 누르면 단지별 기록을 볼 수 있다.'):
        scope==='jgc'?(en?'521 records classified as JGC. This category does not confirm a project’s legal status.':'APT-Rank의 JGC 분류를 따랐다. 실제 재건축 인허가 단계는 별도 확인이 필요하다.'):
        (en?'11,029 records, including 8,362 matched to K-apt. Circles are additional records and crosses include planned projects.':'원본 11,029건 중 8,362곳을 K-apt와 연결했다. ○는 미연결 기록, ＋는 준공 예정 등이 포함된 별도 분류다.')
      el('scope-info').textContent=brief
      canvas.setAttribute('aria-label',brief+(en?' Press Enter to explore.':' Enter 키로 탐색.'))
    }
    const {from,arrival=1}=state
    const mix=(u,v)=>u+(v-u)*arrival
    const release=ease(p/.49),sweep=ease(p)
    let yaw=planar?0:growth?-.26+.50*sweep:.2
    let pitch=planar?Math.PI/2:growth? .54+.245*sweep:.83
    if(district)yaw=0
    const frame=mobile?Math.min(w*.95,h*.62):Math.min(w*.60,h*(growth?.78:.93))
    let scale=frame/(growth?21+43*release+32*sweep:88)*zoom
    let x0=(mobile?w*.5:w*.65)+dx
    let y0=(mobile?h*(growth?.57:.605):h*(growth?.435:.53))+dy
    const offset=([e,n])=>[scale*(e*Math.cos(yaw)+n*Math.sin(yaw)),scale*(e*Math.sin(yaw)-n*Math.cos(yaw))*Math.sin(pitch)]
    if(district){
      const es=source.map(a=>a.east),ns=source.map(a=>a.north)
      const l=Math.min(...es),r=Math.max(...es),b=Math.min(...ns),t=Math.max(...ns)
      const width=w*(mobile?.61:.46),height=h*(mobile?.385:.59)
      scale=Math.min(width/(r-l),height/((t-b)*Math.sin(pitch)))*zoom
      x0=w*(mobile?.42:.655)+dx-(l+r)*.5*scale
      y0=h*(mobile?.591:.535)+dy+(b+t)*.5*scale*Math.sin(pitch)
    }
    if(from&&arrival<1){
      const [ux,uy]=offset(anchor)
      const x=mix(from.x,x0+ux),y=mix(from.y,y0+uy)
      yaw=mix(from.theta,yaw);pitch=mix(from.pitch,pitch)
      scale=Math.exp(mix(Math.log(from.scale*1000),Math.log(scale)))
      const [a,b]=offset(anchor)
      x0=x-a;y0=y-b
    }
    const s=Math.sin(yaw),c=Math.cos(yaw),f=Math.sin(pitch)
    if(growth){
      const [pushX,pushY]=offset([-5.7*(1-release),4.7*(1-release)+.65*(1-sweep)])
      x0-=pushX;y0-=pushY
    }
    const project=(east,north)=>[x0+scale*(east*c+north*s),y0+scale*(east*s-north*c)*f]
    const [x,y]=project(...anchor)
    pose={x,y,scale:scale/1000,theta:yaw,pitch}
    ground(f,yaw,x0,y0,scale,frame,district,lite)
    shown=[]
    const early=growth?(reduce||lite?clamp((1990-year)/14,0,1):1-ease(p/.34)):0
    const emergence=clamp((arrival-.39)/.5,0,1)
    const radius=(clamp(scale*.20,1.04,6.5)+early*1.48)*(.4+.6*emergence)*(scope==='jgc'?1.55:1)
    const unit=clamp(scale*.098,.32,4.85)*Math.cos(pitch)*emergence
    for(const a of source) {
      if(growth&&a.year>year)break
      const [x,y]=project(a.east,a.north)
      if(x<-10||x>w+10||y<-20||y>h+100)continue
      const birth=(growth&&!reduce&&a.year===year&&year>1976)?.15+.85*ease(partial*1.25):1
      a.x=x;a.y=y;a.z=planar||!a.floor?0:unit*a.floor*birth
      shown.push(a)
    }
    if(!planar){
      scatter()
      shown.sort((a,b)=>a.y-b.y)
      // A cast shadow indicates relief, not measured sunshine. Draw behind
      // every mark so the metropolitan core stays distinguishable.
      const slide=.97+early*.34
      ctx.fillStyle='#02091150'
      ctx.save()
      ctx.transform(1,0,-slide,1,0,0)
      for(const a of shown){
        if(!a.z)continue
        ctx.fillRect(a.x+slide*a.y-radius,a.y,radius*2,a.z*.59)
      }
      ctx.restore()
      if(early>.25){
        ctx.globalAlpha=early*.73
        for(const a of shown)if(a.code)Architecture.radial(ctx,a.x,a.y,radius*5,radius*2.4,['#aecced45','#84abca15','#84abca00'])
        ctx.globalAlpha=1
      }
    }
    for(const a of shown) {
      const {x,y,z,colors}=a,r=radius
      if(!a.code){
        ctx.strokeStyle=a.project?'#87cfde':colors[2]
        ctx.lineWidth=a.project?1:.96
        ctx.globalAlpha=.84-early*.2
        const size=Math.max(a.project?2.15:1.65,r*.76)
        ctx.beginPath()
        if(a.project){ctx.moveTo(x-size,y);ctx.lineTo(x+size,y);ctx.moveTo(x,y-size);ctx.lineTo(x,y+size)}
        else ctx.arc(x,y,size,0,Math.PI*2)
        ctx.stroke();ctx.globalAlpha=1;continue
      }
      if(!z){
        ctx.fillStyle=colors[0]
        ctx.fillRect(x-r,y-r,2*r,2*r)
        continue
      }
      column(a,r,early,f)
    }
    if(!planar&&arrival>.5){
      // Atmospheric separation along the projected ground plane.
      const fog=ctx.createLinearGradient(0,h*(mobile?.28:.08),0,h*(mobile?.64:.62))
      fog.addColorStop(0,'#5d8a9c30');fog.addColorStop(.5,'#577f921a');fog.addColorStop(1,'#577f9200')
      ctx.fillStyle=fog;ctx.fillRect(0,0,w,h)
    }
    if(district){
      ctx.save();ctx.textAlign='center';ctx.textBaseline='middle'
      ctx.font='600 '+(mobile?11:14)+'px Pretendard,sans-serif'
      for(const a of shown){
        const x=a.x,y=a.y-a.z
        ctx.fillStyle='#eec392';ctx.beginPath();ctx.arc(x,y,mobile?9:13,0,Math.PI*2);ctx.fill()
        ctx.fillStyle='#10202b';ctx.fillText(a.n,x,y+.5)
      }
      ctx.restore()
    }
    if(arrival<1){
      // A short-lived halo identifies the *same* mapped point during the scale change.
      const extent=clamp((arrival-.18)/.28,0,1)*clamp((.94-arrival)/.28,0,1)
      const [hx,hy]=project(...helio)
      const r=Math.max(17,scale*.57)
      ctx.save();ctx.globalAlpha=extent;ctx.strokeStyle='#f6dcba';ctx.lineWidth=1.5
      ctx.beginPath();ctx.ellipse(hx,hy,r,r*f,0,0,2*Math.PI);ctx.stroke()
      ctx.restore()
    }
    if(arrival<.82)return
    // Small place names are orientation aids, not data marks.
    if(early>.69)beginnings(early,en)
    const labels=[[126.978,37.5665,'서울','Seoul'],[126.706,37.456,'인천','Incheon'],[127.029,37.263,'수원','Suwon'],[127.73,37.28,'여주','Yeoju'],[127.034,37.739,'의정부','Uijeongbu']]
    ctx.lineWidth=3.5;ctx.strokeStyle='#0b1c28';ctx.fillStyle='#f4f3ef';ctx.lineJoin='round'
    ctx.font='550 '+(mobile?11:clamp(w*.0098,13,26))+'px Pretendard, sans-serif'
    ctx.textAlign='center'
    ctx.globalAlpha=ease((.8-early)/.24)
    for(const [lon,lat,ko,english] of labels){
      const [x,y]=project((lon-127)*88.32,(lat-37.49)*110.99)
      if(x<(mobile?.06:.395)*w||x>w*.93||y<h*(mobile?.405:.18)||y>h*(growth?.78:.87))continue
      const txt=en?english:ko
      const ty=y-9-early*14;ctx.strokeText(txt,x,ty);ctx.fillText(txt,x,ty)
    }
    ctx.globalAlpha=1
    ctx.strokeStyle='#d0dde8';ctx.lineWidth=1
    const compassX=mobile?w*.087:w*.425,compassY=h*(mobile?(growth?.785:.856):(growth?.735:.889))
    ctx.save();ctx.translate(compassX,compassY);ctx.rotate(Math.atan2(s,c*f))
    ctx.beginPath();ctx.moveTo(-4,2);ctx.lineTo(0,-12);ctx.lineTo(4,2);ctx.lineTo(0,0);ctx.closePath();ctx.fill()
    ctx.font='11px sans-serif';ctx.fillText('N',0,-17);ctx.restore()
    const km=scale<4?20:scale<11?10:scale<21?5:scale<58?2:scale<220?.5:.1
    const u=compassX+18,bar=km*scale*Math.hypot(c,s*f)
    ctx.beginPath();ctx.moveTo(u,compassY-5);ctx.lineTo(u,compassY);ctx.lineTo(u+bar,compassY);ctx.lineTo(u+bar,compassY-5);ctx.stroke()
    ctx.font='11px sans-serif';ctx.fillText(km+' km',u+bar*.5,compassY-7)
    el('projection').textContent=planar?'3D':en?'Plan':'평면'
    el('legend-desc').textContent=planar?(en?'One mark per complex':'기호 하나에 한 단지'):(en?'Height = tallest floor count':'높이는 단지별 최고층')
    if(district)el('legend-desc').textContent=en?'Numbers identify complexes':'숫자는 단지 번호'
    else if(!planar)el('legend-desc').textContent=en?'Columns show max. floors':'기둥은 최고층 기준'
    else el('legend-desc').textContent=en?'Representative points':'단지 대표점'
    hideTip()
  }
  function queue(){
    if(!paintFrame)paintFrame=requestAnimationFrame(()=>{paintFrame=0;if(state)draw(state)})
  }
  function hideTip(){tip.hidden=true;selected=null}
  function show(a){
    if(!a){hideTip();return}
    if(a===selected)return
    selected=a
    const units=a.units?a.units.toLocaleString()+(state.en?' homes':'가구'):'—'
    const levels=a.floor?(state.en?'Up to '+a.floor+' floors':'최고 '+a.floor+'층'):(state.en?'Height withheld':'층수 보류')
    const heading=document.createElement('b'),sub=document.createElement('small'),meta=document.createElement('small')
    heading.textContent=a.name
    const kind=a.type==='JGC'?(state.en?'Reconstruction':'재건축'):a.type
    sub.textContent=a.place+' · '+kind
    const date=a.date||(state.en?'Date unavailable':'시기 미상')
    meta.textContent=a.code?date+' · '+units+' · '+levels:
      (state.en?'Source only · ':'원본 기록 · ')+date+' · '+units
    if(a.project)meta.textContent=(state.en?'Source date · ':'원자료 기재 시기 · ')+date+' · '+units
    const same=shown.filter(b=>b.east===a.east&&b.north===a.north)
    if(same.length>1)meta.textContent+=' · '+(1+same.indexOf(a))+'/'+same.length+(state.en?' at this point, tap again':' 같은 위치, 다시 선택')
    tip.replaceChildren(heading,sub,meta);tip.hidden=false
    tip.style.left=clamp(a.x+13,8,w-tip.offsetWidth-8)+'px'
    tip.style.top=clamp(a.y-a.z-tip.offsetHeight-4,65,h-tip.offsetHeight-8)+'px'
  }
  function identify(e,cycle=false){
    let best=null,dist=(e.pointerType==='touch'?18:filter==='mok'?14:9)**2
    const box=canvas.getBoundingClientRect()
    const x=(e.clientX-box.left)*w/box.width,y=(e.clientY-box.top)*h/box.height
    for(const a of shown){
      const r=(x-a.x)**2+(y-clamp(y,a.y-a.z,a.y))**2
      if(r<=dist){best=a;dist=r}
    }
    if(cycle&&best&&selected?.east===best.east&&selected?.north===best.north){
      const same=shown.filter(a=>a.east===best.east&&a.north===best.north)
      best=same[(same.indexOf(selected)+1)%same.length]
    }
    show(best)
  }
  function adjust(factor){zoom=clamp(zoom*factor,.45,6);queue()}
  function reset(){dx=dy=0;zoom=1;hideTip();queue()}
  el('plus').onclick=()=>adjust(1.38);el('minus').onclick=()=>adjust(1/1.38)
  el('reset').onclick=reset
  el('projection').onclick=()=>{
    if(state.lite){flat=false;el('lite').click()}else flat=!flat
    queue()
  }
  canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,dx,dy];canvas.setPointerCapture(e.pointerId)}
  canvas.onpointermove=e=>{
    if(drag){
      dx=clamp(drag[2]+e.clientX-drag[0],-w*zoom,w*zoom)
      dy=clamp(drag[3]+e.clientY-drag[1],-h*zoom,h*zoom)
      queue()
    }else if(e.pointerType!=='touch'&&!e.buttons)identify(e)
  }
  canvas.onpointerup=e=>{if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<6)identify(e,true);drag=null}
  canvas.onpointercancel=()=>{drag=null}
  canvas.onpointerleave=e=>{if(e.pointerType==='mouse')hideTip()}
  canvas.onkeydown=e=>{
    const arrows={ArrowLeft:[36,0],ArrowRight:[-36,0],ArrowUp:[0,36],ArrowDown:[0,-36]}
    if(arrows[e.key]){e.preventDefault();dx+=arrows[e.key][0];dy+=arrows[e.key][1];queue()}
    else if(['+','=','-'].includes(e.key))adjust(e.key==='-'?1/1.38:1.38)
    else if(e.key==='Escape')reset()
    else if(e.key==='Enter'&&shown.length){e.preventDefault(); show(shown[(shown.indexOf(selected)+1)%shown.length])}
  }
  choose('all')
  return {draw,size,reset,choose,palette,all:()=>choose('all'),pose:()=>pose,projected:()=>shown,extra:y=>sources.built.filter(a=>!a.code&&a.year<=y).length}
}
