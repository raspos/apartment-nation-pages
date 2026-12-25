// The final chapters use the same K-apt population and coordinates as the atlas.
window.LaterChapters=function(rows,_builders,jumpTo,cut){
  'use strict'
  const el=id=>document.getElementById(id), n=x=>x.toLocaleString('en-US')
  const clamp=x=>Math.max(0,Math.min(1,x)),smooth=t=>clamp(t)**2*(3-2*clamp(t))
  const pct=(a,b)=>(100*a/b).toFixed(1)+'%'
  const year=r=>Number(r[2].slice(0,4))
  const sum=data=>data.reduce((s,r)=>s+(r[3]||0),0)
  const allHomes=sum(rows)
  const high=el('vertical-sequence'),regions=el('regions'),stage=el('regional-stage'),end=el('closing')
  const dots=el('dots'),towers=el('storeys'),range=el('age-year')
  let en=false,still=false,lite=false,choice=4,threshold=30
  let mapKey='',copyKey='',riseKey='',nextKey='',lastOffset=-2
  const L=(kr,eng)=>en?eng:kr
  const buttons=(id,count,action)=>Array.from({length:count},(_,i)=>{
    const button=document.createElement('button')
    button.onclick=()=>action(i)
    el(id).appendChild(button)
    return button
  })
  const eras=[1980,1990,2000,2010,2020].map(start=>{
    const values=rows.filter(r=>r[4]>0&&year(r)>=start&&year(r)<start+10).map(r=>r[4]).sort((a,b)=>a-b)
    const count=values.length, low=values.filter(z=>z<=15).length
    return {start,count,low,median:(values[(count-1)>>1]+values[count>>1])/2}
  })
  const eraButtons=buttons('eras',eras.length,i=>{choice=i;paintHeight()})
  towers.onclick=event=>{
    const box=towers.getBoundingClientRect()
    const idx=Math.min(4,Math.max(0,Math.floor(5*(event.clientX-box.left)/box.width)))
    eraButtons[idx].click()
  }
  function surface(canvas){
    const w=canvas.clientWidth,h=canvas.clientHeight
    const d=lite?1:Math.min(3,Math.max(devicePixelRatio||1,Math.min(2.5,2000/w)))
    const c=canvas.getContext('2d')
    if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
      canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
    }else c.clearRect(0,0,w,h)
    c.setTransform(d,0,0,d,0,0)
    return {c,w,h}
  }
  // Architectural section symbols. One course per storey. The same scale
  // and facade width are used across decades. Panes carry no data.
  function facade(c,x,y,width,dy,floors,selected,index){
    c.save()
    c.translate(x,y)
    c.scale(width,dy)
    const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
    const poly=(a,color)=>{
      c.fillStyle=color;c.beginPath()
      for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1])
      c.closePath();c.fill()
    }
    let seed=71+index*131
    const sample=()=>((seed=seed*16807%2147483647)/2147483647)
    const face=c.createLinearGradient(0,-floors,0,0)
    face.addColorStop(0,selected?'#eed2a9':'#b1cad3')
    face.addColorStop(.62,selected?'#928577':'#617989')
    face.addColorStop(1,selected?'#534c49':'#344655')
    const edge=selected?'#ffc88d':'#c2d9e2'
    const shade=selected?'#4f4843':'#203442'
    const ratio=width/dy,dx=.124,slant=dx*ratio*.27
    poly([0,0,dx,-slant,dx,-floors-slant,0,-floors],shade)
    for(let f=0;f<floors;f++){
      const v=-f-.83
      for(const a of [.02,.068])rect(a,v-slant*a/dx,.025,.47,'#08142191')
    }
    rect(dx,-floors,.876,floors,face)
    for(let f=0;f<floors;f++){
      const v=-1-f
      rect(dx,v,.876,.045,'#f5f5ee7f')
      for(let j=0;j<4;j++){
        const u=.153+j*.211
        rect(u,v+.092,.183,.764,'#101f2d')
        const light=sample()<(selected?.44:.124)
        const tint=light?['#efb06e','#ffd49a','#fff0c8','#976747']:['#2f4352','#263949','#182834','#496070']
        const panel=tint[Math.floor(sample()*4)]
        for(let k=0;k<4;k++){
          const a=u+.005+k*.044
          rect(a,v+.16,.039,.66,sample()>.79?tint[Math.floor(sample()*4)]:panel)
          rect(a,v+.16,.006,.65,'#d7e2e428')
          rect(a,v+.16,.038,.12,'#0b142d42')
          if(sample()>.64)rect(a,v+.58,.039,.23,'#1826397c')
        }
        rect(u,v+.59,.184,.039,'#e9ecec89')
        for(let k=0;k<10;k++)rect(u+.018*k,v+.626,.003,.227,'#dbe2e770')
        rect(u-.003,v+.862,.19,.08,'#efffff56')
        rect(u-.004,v+.95,.19,.04,'#030f1877')
      }
      rect(.553,v,.014,1,'#1d314067')
    }
    for(let j=0;j<2;j++){
      const u=.22+j*.421
      rect(u,-floors-.63,.21,.64,face)
      rect(u,-floors-.63,.047,.64,shade)
      rect(u-.005,-floors-.68,.225,.077,edge)
      rect(u+.128,-floors-.47,.063,.285,shade)
      rect(u+.04,-floors-.94,.004,.36,edge)
    }
    rect(.124,-floors-.08,.88,.107,edge)
    rect(.118,-floors,.009,floors,'#f9faff55')
    c.restore()
  }
  function paintHeight(build=1){
    const key=[towers.clientWidth,towers.clientHeight,en,lite,choice,Math.round(build*96),devicePixelRatio].join()
    if(riseKey===key)return
    riseKey=key
    const {c,w,h}=surface(towers)
    if(!w||!h){riseKey='';return}
    const dx=w/5,dy=h/30
    const font=Math.min(dx*.34,dy*1.6)
    c.textAlign='center'
    c.setLineDash([2,4])
    for(let j=5;j<=25;j+=5){
      c.strokeStyle=j===15?'#ccdeea66':'#97b1c034';c.lineWidth=.8
      c.beginPath();c.moveTo(0,h-j*dy);c.lineTo(w,h-j*dy);c.stroke()
    }
    c.setLineDash([])
    eras.forEach(({median,start},i)=>{
      const active=i===choice, x=dx*(i+.5),width=Math.min(dx*.76,dy*7.8)
      const growth=smooth((build-i*.106)/.576)
      if(active&&growth>.01){
        const glow=c.createRadialGradient(x,h*.42,0,x,h*.42,h*.50)
        glow.addColorStop(0,'#ffc48e1a');glow.addColorStop(1,'#fdc99a00')
        c.save();c.translate(x,0);c.scale(Math.min(.45,dx/h),1);c.translate(-x,0)
        c.fillStyle=glow;c.fillRect(x-h*.5,0,h,h);c.restore()
      }
      c.save()
      c.beginPath();c.rect(0,0,w,h);c.clip()
      const roof=h+(1-growth)*(median+1.1)*dy
      if(growth>0)facade(c,x-width/2,roof,width,dy,median,active,i)
      c.globalAlpha=smooth((growth-.55)/.42)
      c.fillStyle=active?'#ffd098':'#dfecf1'
      c.font='480 '+font+'px Pretendard,sans-serif'
      c.fillText(median+L('층',''),x,roof-(median+1.84)*dy)
      c.restore()
      const button=eraButtons[i]
      button.textContent=start+L('년대','s')
      button.setAttribute('aria-pressed',active)
    })
    towers.setAttribute('aria-label',L('단지별 최고층의 중앙값. ','Median height of the tallest building in each complex. ')+eras.map(a=>a.start+L('년대 ','s ')+a.median+L('층',' floors')).join(', '))
    const {start,count,low}=eras[choice],period=start===2020?L('2020~2026년','2020–26'):start+L('년대','s')
    const ratio='<b>'+pct(low,count)+'</b>'
    el('floor-detail').innerHTML=L(period+'에 지은 단지 중 '+ratio+'는 가장 높은 동도 15층을 넘지 않았다.',
      ratio+' of complexes built in '+(start===2020?'':'the ')+period+' topped out at 15 floors or less.')
  }
  const stops={age:0,half:1,future:2}
  const list=[20,30,40]
  const points=rows.filter(r=>r[6]!=null)
  const byDate=new Map()
  // The three clocks share cohorts (2036 at 30 = 2046 at 40).
  for(let y=1986;y<=2026;y++){
    const date=y+'-12-11',cohort=rows.filter(r=>r[2]<=date)
    byDate.set(y,{date,sites:cohort.length,homes:sum(cohort),mapped:cohort.filter(r=>r[6]!=null).length})
  }
  let counted=0
  const median=rows.slice().sort((a,b)=>a[2].localeCompare(b[2])).find(r=>(counted+=r[3]||0)>allHomes/2)[2]
  const controls=buttons('age-threshold',3,i=>{threshold=list[i];frame(en,still,lite)})
  const group=el('age-threshold')
  group.setAttribute('role','group')
  group.onkeydown=e=>{
    const index=controls.indexOf(e.target)
    if(index===-1||!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return
    e.preventDefault()
    const chosen=controls[e.key==='Home'?0:e.key==='End'?2:(index+(e.key==='ArrowLeft'?2:1))%3]
    chosen.focus({preventScroll:true})
    chosen.click()
  }
  el('age-total').setAttribute('aria-live','polite')
  el('region-note').innerHTML='<a href="https://www.data.go.kr/data/15073271/fileData.do" target="_blank" rel="noopener">K-apt ↗</a> · <span data-en="11 December 2026">2026년 12월 11일 기준</span>'
  function copy(i,cohort){
    const key=[threshold,i,en].join()
    if(key===copyKey)return
    copyKey=key
    const stamp=2026+i,share=pct(cohort.homes,allHomes)
    group.setAttribute('aria-label',L('사용승인 경과 연수','Years since approval'))
    controls.forEach((b,j)=>{
      b.textContent=list[j]+L('년 이상','+ years')
      b.setAttribute('aria-pressed',threshold===list[j])
    })
    const pass=Number(median.slice(0,4))+threshold
    const date=pass+L('년 '+Number(median.slice(5,7))+'월 '+Number(median.slice(8))+'일','')
    el('age-narrative').textContent=stamp<pass?
      L('집을 더 짓지도 헐지도 않는다면, 수도권 아파트의 절반이 지은 지 '+threshold+'년이 되는 건 언제일까.',
        'With no new construction or demolition, when would half the apartments in the Seoul region be at least '+threshold+' years old?'):
      L('신축과 철거가 없다면 '+date+'에 수도권 아파트 중 준공 '+threshold+'년 이상인 집이 절반을 넘는다.',
        'Without new construction or demolition, the share of apartments aged '+threshold+' years or more in the Seoul region would pass 50% in '+date+'.')
    el('age-stamp').textContent=stamp+L('년','')
    el('age-share').textContent=share
    el('age-total').textContent=L(threshold+'년 이상 '+n(cohort.sites)+'개 단지 · '+n(cohort.homes)+'가구',
      n(cohort.sites)+' sites · '+n(cohort.homes)+' homes aged '+threshold+'+')
    range.value=stamp
    range.style.setProperty('--filled',5*i+'%')
    range.setAttribute('aria-label',L('12월 11일 기준 연도','Year, as of 11 December'))
    range.setAttribute('aria-valuetext',stamp+L('년, '+threshold+'년 이상 가구 ',' · Homes aged '+threshold+'+ ')+share)
    ;[...el('age-steps').children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j*10))
    const legend=L('사용승인 후 '+threshold+'년 이상','At least '+threshold+' years since approval')
    const assumption=L('2026년 이후 신축·철거 제외','No new builds or demolitions after 2026')
    nextKey=i<10?'half':i<20?'future':'renewal'
    el('continue').textContent=i===20?L('다시 짓는다는 것 ↓','Rebuilding ↓'):(i<10?2036:2046)+L('년으로 ↓',' ↓')
    el('region-key').innerHTML='<i></i>'+L(legend,threshold+'+ years old')+' · '+assumption
    dots.setAttribute('aria-label',legend+'. '+el('age-total').textContent+' ('+share+'). '+assumption)
  }
  el('continue').onclick=()=>jumpTo(nextKey)
  function target(key){
    if(key==='height-cut')return high.offsetTop+.23*stage.clientHeight
    if(key==='rise')return high.offsetTop+2.39*stage.clientHeight
    if(key==='end')return end.offsetTop
    if(key==='renewal')return el('renewal').offsetTop
    if(Object.hasOwn(stops,key))return regions.offsetTop+stops[key]*stage.clientHeight
    return null
  }
  range.oninput=()=>{
    scrollTo({top:regions.offsetTop+(Number(range.value)-2026)/10*stage.clientHeight,behavior:'instant'})
  }
  const pt=points.map(row=>({row,x:(row[6]-126.99)*88.32,y:(37.51-row[7])*110.99}))
  const districts=[
    ['서울 종로구','종로','Jongno',1,-1],['인천 부평구','부평','Bupyeong',-1,1],
    ['경기 수원팔달구','수원','Suwon',1,1],['경기 의정부시','의정부','Uijeongbu',1,-1],
    ['경기 고양일산','일산','Ilsan',-1,-1],
    ['경기 성남분당구','분당','Bundang',1,1]
  ].map(([prefix,ko,eng,h,v])=>{
    const matches=pt.filter(p=>p.row[8].startsWith(prefix))
    const mean=k=>matches.reduce((s,p)=>s+p[k],0)/matches.length
    return {x:mean('x'),y:mean('y'),ko,eng,h,v}
  }).filter(p=>Number.isFinite(p.x))
  // Reusable radial stamps keep the wide view fast even with 8,362 positions.
  const lamp=rgb=>{
    const sprite=document.createElement('canvas')
    sprite.width=sprite.height=72
    const g=sprite.getContext('2d'),a=g.createRadialGradient(36,36,0,36,36,36)
    for(const [t,opacity] of [[0,.74],[.12,.48],[.32,.2],[.67,.044],[1,0]])a.addColorStop(t,'rgba('+rgb+','+opacity+')')
    g.fillStyle=a;g.fillRect(0,0,72,72)
    return sprite
  }
  const amber=lamp('255,139,65'),ice=lamp('82,176,217')
  function drawAtlas({date}){
    const key=[date,en,lite,dots.clientWidth,dots.clientHeight,devicePixelRatio].join()
    if(key===mapKey)return
    mapKey=key
    const {c,w,h}=surface(dots)
    if(!w||!h){mapKey='';return}
    const s=Math.min(w/111,h/106),sy=s*.765
    const unit=Math.min(w/640,h/630,3.3),type=Math.max(10,Math.min(w*.023,h*.028,38))
    const cx=w*.50,cy=h*.51
    const X=p=>cx+p.x*s,Y=p=>cy+p.y*sy
    const line=(x,y,x2,y2,color,weight=1)=>{
      c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=weight;c.stroke()
    }
    const km=10,a=s*km,b=sy*km
    for(let x=cx%a;x<w;x+=a){
      line(x,0,x,h,'#91cbdb16',.75)
      for(let y=cy%b;y<h;y+=b){
        const f=Math.max(.95,unit*2)
        line(x-f,y,x+f,y,'#a1cfdb54',.8)
        line(x,y-f,x,y+f,'#a1cfdb54',.8)
      }
    }
    for(let y=cy%b;y<h;y+=b)line(0,y,w,y,'#91cbdb16',.75)
    const cool=[],warm=[]
    for(const p of pt)(p.row[2]<=date?warm:cool).push(p)
    for(const list of [cool,warm]){
      const hot=list===warm,r=Math.max(.49,1.22*unit)*(hot?1.06:.93)
      if(!lite){
        const size=r*6
        c.globalAlpha=hot?.17:.13
        for(const p of list)c.drawImage(hot?amber:ice,X(p)-size,Y(p)-size,size*2,size*2)
      }
      c.globalAlpha=1
      c.fillStyle=hot?'#e3894cd9':'#5185a4bd'
      const depth=r*1.34
      for(const p of list)c.fillRect(X(p)-r*.68,Y(p)-depth,r*1.36,depth)
      c.fillStyle=hot?'#ffd997db':'#bbdfefcf'
      for(const p of list)c.fillRect(X(p)-r*.66,Y(p)-depth-r*.39,r*1.32,r*.74)
    }
    for(const p of districts){
      if(h<240&&!['종로','부평','수원'].includes(p.ko))continue
      const x=X(p),y=Y(p),t=L(p.ko,p.eng)
      c.font='500 '+type+'px Pretendard,sans-serif'
      c.textAlign=p.h>0?'left':'right';c.textBaseline='middle'
      const safe=c.measureText(t).width+4,arm=2.3*type
      const anchor=x+p.h*arm*1.28
      const tx=p.h>0?Math.min(w-safe,anchor):Math.max(safe,anchor)
      const ty=Math.max(type,Math.min(h-type,y+p.v*arm*.84))
      const end=tx-p.h*.28*type,elbow=x+p.h*Math.abs(end-x)*.75
      line(x,y,elbow,ty,'#d2e6f0',Math.max(.6,.69*unit))
      line(elbow,ty,end,ty,'#d2e6f0',Math.max(.6,.69*unit))
      c.lineWidth=type*.48;c.lineJoin='round';c.strokeStyle='#06121fe6'
      c.strokeText(t,tx,ty);c.fillStyle='#d2e6f0';c.fillText(t,tx,ty)
    }
    const start=w*.046,bottom=h-type*.72,gap=km*s
    c.textAlign='left';c.textBaseline='bottom'
    c.font='500 '+type*.86+'px Pretendard,sans-serif';c.fillStyle='#b9cbd9'
    c.fillText(km<1?'200 m':km+' km',start,bottom-type*.4)
    line(start,bottom,start+gap,bottom,'#b0c4d2',1.25)
    for(const x of [start,start+gap])line(x,bottom-type*.32,x,bottom+1,'#b0c4d2')
  }
  function frame(english,noMotion,light){
    en=english;still=noMotion;lite=light
    const h=stage.clientHeight
    const y=scrollY,a=high.offsetTop,b=regions.offsetTop,z=end.offsetTop
    const q=(y-b)/h,v=(y-a)/h
    lastOffset=q
    cut.tail(v,q,still,h)
    if(y+h>=a&&v<4.14)paintHeight(still?1:clamp((v-1.13)/1.11))
    if(q>=-1.1&&q<=2.5){
      const i=Math.round(clamp(q/2)*20)
      const cohort=byDate.get(2026+i-threshold)
      copy(i,cohort)
      drawAtlas(cohort)
    }
    if(y+h*.45>=z)return 'end'
    if(q>=-.45)return 'age'
    if(y+h*.45>=a)return 'rise'
    return null
  }
  function restore(){
    if(lastOffset>=-.01&&lastOffset<=2.01){
      scrollTo({top:regions.offsetTop+lastOffset*stage.clientHeight,behavior:'instant'})
    }
    mapKey=riseKey=''
  }
  return {target,frame,restore}
}
