// Site, coverage and FAR have separate sources from the registered household counts.
// See docs/method.ko.md. Never infer legal coverage from the footprint polygons.
window.Density=function(){
  const openSite=SiteViewer()
  const el=id=>document.getElementById(id),num=(v,n=0)=>v.toLocaleString('en-US',{maximumFractionDigits:n,minimumFractionDigits:n})
  const sites=[
    ['A46377706','시범현대','Sibeom Hyundai',122197,23.0,194.1,11.4],
    ['A13822003','잠실리센츠','Jamsil Ricenz',219217.9,15.17,275.25,7.8],
    ['A10025850','헬리오시티','Helio City',346570.4,19.41,285.98,12.3]
  ].map(([code,ko,en,land,coverage,far,gap],i)=>{
    const [,name,date,units,max,count]=CITY.find(x=>x[0]===code)
    const shapes=FOOTPRINTS[code],floors=shapes.map(b=>b.levels).filter(Boolean)
    return {code,ko,en,land,coverage,far,gap,units,max,count,shapes,year:date.slice(0,4),
      avg:floors.reduce((x,y)=>x+y,0)/floors.length,known:floors.length,
      dp:i===0?1:2,areaDigit:i===0?0:1}
  })
  let mode='volume',en=false,motion=true,frame=0
  const L=(ko,eng)=>en?eng:ko
  const {surface,radial}=Architecture
  const clamp=x=>Math.max(0,Math.min(1,x))
  const ease=x=>clamp(x)**2*(3-2*clamp(x))
  // The footprint and every plate are constructed in a 100 m square.
  // Thickness, lighting and vertical separation are illustrative.
  function base(c,w,h,site,t){
    const ground=mode==='ground',u=Math.min(w/156,h/130)
    const X=w*.5,Y=h*(ground?.465:.645),sy=ground?.485:.327
    const iso=(x,y,z=0)=>[X+(x-y)*u*Math.SQRT1_2,Y+((x+y)*sy-z)*u]
    function rect(a,b,z){return [iso(-a,-b,z),iso(a,-b,z),iso(a,b,z),iso(-a,b,z)]}
    function line(a,b,color,size=.64){
      c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineWidth=size;c.strokeStyle=color;c.stroke()
    }
    function metal(a,b,colors){
      const g=c.createLinearGradient(...a,...b)
      colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
      return g
    }
    function edge(lo,hi,i,palette,shine){
      const j=i+1
      surface(c,[lo[i],lo[j],hi[j],hi[i]],metal(hi[i],hi[j],palette))
      line(hi[i],hi[j],shine,Math.min(1,.4*u))
    }
    const field=rect(50,50,0),foot=rect(50,50,-3.5)
    c.save()
    c.lineJoin='round'
    radial(c,X,Y-u*18,u*78,u*70,['#7499b444','#38617b19','#0f1f2f00'])
    radial(c,X,Y+u*7,u*78,u*50,['#010916ed','#020710a3','#02050b00'])
    edge(foot,field,1,['#1c3449','#375469','#5d7886'],'#a1b8c6')
    edge(foot,field,2,['#314a5a','#163044','#132734'],'#5e7c8e')
    const seam=rect(50,50,-2.62)
    line(seam[1],seam[2],'#a9c9d764');line(seam[2],seam[3],'#749dab55')
    surface(c,field,metal(field[0],field[2],['#4c6e7e','#334e5f','#213c50','#1a3144']),'#b4cbd9c9',.8)
    // Ten equal divisions on either axis. A cell has a real area of 100 m².
    for(let i=-40;i<=40;i+=10){
      const tone=i===0?'#c6e4ed85':'#b7dce456'
      line(iso(i,-50),iso(i,50),tone)
      line(iso(-50,i),iso(50,i),tone)
    }
    if(w>210){
      for(let i=-49;i<50;i++){
        const len=i%10===0?2.1:i%5===0?1.4:.65
        line(iso(i,50),iso(i,50-len),'#cfe7ef8f',.53)
        line(iso(50,i),iso(50-len,i),'#cfe7ef8f',.53)
      }
      const fs=Math.max(10,Math.min(14,u*5))
      c.save()
      c.translate(...iso(0,50,-3.5));c.rotate(Math.atan(sy*Math.SQRT2))
      const span=Math.hypot(u*50*Math.SQRT1_2,u*50*sy)
      c.font='480 '+fs+'px Pretendard, sans-serif';c.fillStyle='#c5d9e2'
      c.textAlign='center';c.textBaseline='middle'
      c.fillText('100 m',0,fs*.86)
      for(const sign of [-1,1]){
        const x=sign*span
        line([x,2],[x,fs*1.18],'#adcbd693')
        line([x,fs*.86],[sign*fs*1.8,fs*.86],'#adcbd693')
      }
      c.restore()
    }
    const half=Math.sqrt(site.coverage/100)*50
    const stack=ground?1:site.far/site.coverage
    const height=ground?2.1:1.44,space=3.76
    const last=Math.ceil(stack)-1
    c.save()
    c.beginPath();field.forEach(p=>c.lineTo(...p));c.closePath();c.clip()
    const shape=rect(half,half,0)
    const shift=(ground?3:5+last*space*.67*t)*u
    const drop=shape.map(([x,y])=>[x+shift,y+shift*.14])
    const shadow=metal(shape[1],drop[1],['#030710bb','#05111a66','#07142030'])
    surface(c,[shape[0],drop[0],drop[1],drop[2],shape[2],shape[3]],shadow)
    radial(c,X,Y,half*u*2,half*u,['#010b17fd','#000713a6','#00081200'])
    c.restore()
    // Lift one plate after another. Once a plate is visible its horizontal
    // area is already exact, including the fractional remainder at the top.
    for(let i=0;i<=last;i++){
      const b=half*Math.min(1,stack-i),q=i?ease(t*(last+1.6)-i+.4):1
      if(!q)break
      const z=i?space*(i-1+q):0
      const lo=rect(half,b,z),hi=rect(half,b,z+height)
      c.save()
      c.globalAlpha=q
      if(i){
        const dark=rect(half,b,z-.62)
        surface(c,dark,'#241d1f93')
      }
      edge(lo,hi,1,['#945330','#cf9158','#a55a30','#d59557'],'#ffd5a0')
      edge(lo,hi,2,['#b0693f','#764027','#4f2c25','#a35a31'],'#fdcf96')
      const top=metal(hi[3],hi[1],['#e5a365','#ffdeb0','#fae6c8','#eebb84','#ffce8b'])
      surface(c,hi,top,'#fff2d5dc',Math.max(.4,u*.27))
      const next=i<last?ease(t*(last+1.6)-i-.6):0
      if(next){
        // Contact shadow from the next plate, including a shorter last plate.
        const above=half*Math.min(1,stack-i-1)
        c.save()
        c.beginPath();hi.forEach(p=>c.lineTo(...p));c.closePath();c.clip()
        c.globalAlpha=next
        c.translate(u*2.5,u*.45)
        surface(c,rect(half,above,z+height),metal(hi[3],hi[1],['#70382067','#57270c93','#873f1c40']))
        c.restore()
      }
      if(!next){
        c.save()
        c.beginPath();hi.forEach(p=>c.lineTo(...p));c.closePath();c.clip()
        if(w>200){
          c.beginPath()
          for(let j=-half;j<half;j+=.58){
            c.moveTo(...iso(j,-b,z+height));c.lineTo(...iso(j,b,z+height))
          }
          c.lineWidth=.34;c.strokeStyle='#94684058';c.stroke()
        }
        if(ground){
          for(let a=-20;a<=20;a+=10){
            line(iso(a,-half,z+height),iso(a,half,z+height),'#78523588')
            line(iso(-half,a,z+height),iso(half,a,z+height),'#78523588')
          }
        }
        c.restore()
      }
      c.restore()
    }
    c.restore()
  }
  let progress=1,shown=1,animating=false
  function draw(t){
    shown=t
    const list=el('models').querySelectorAll('canvas')
    list.forEach((canvas,i)=>{
      const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(3,Math.max(2,devicePixelRatio||1)),site=sites[i]
      if(!w||!h)return
      if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
        canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
      }
      const c=canvas.getContext('2d')
      c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h)
      if(mode==='plan'){
        const scale=Math.min(w/995,(h-29)/658)
        ArchitecturalPlan(c,site.shapes,w/2,(h-23)/2,scale,0,w,h)
        c.fillStyle='#c6d5dd';c.fillRect(w/2-50*scale,h-20,100*scale,1.5)
        c.fillRect(w/2-50*scale,h-22,1,4);c.fillRect(w/2+50*scale,h-22,1,4)
        c.font='11px Pretendard, sans-serif';c.textAlign='center';c.fillText('100 m',w/2,h-6)
      }else base(c,w,h,site,ease((t-i*.175)/.65))
    })
  }
  function scroll(p){
    const value=motion?clamp(p):1
    if(progress===value)return
    progress=value
    if(mode==='volume'&&!animating&&shown!==value)draw(value)
  }
  function render(english=en,allowMotion=motion,animate=false){
    en=english;motion=allowMotion
    const actual=mode==='plan',vol=mode==='volume'
    el('model-type').textContent=actual?L('실제 주거동 외곽선 · 같은 축척 · 선택하면 확대','Residential footprints · Same scale · Select to enlarge'):
      L('같은 땅 1만 ㎡에 환산한 면적 모형','Standardised model · 10,000 m² of land')
    el('model-note').textContent=actual?
      L('각 동에서 가장 가까운 주거동까지의 간격은 단지에 따라 중앙값이 7.8~12.3m다. 지도 외곽선 사이의 최단거리로, 법정 이격거리와는 산식이 다르다.',
        'For each building we measured the shortest gap to another residential footprint. The medians differ from regulatory setback measurements.'):
      vol?L('용적률은 대지면적에 견준 산정용 연면적의 비율이다. 건축면적만 한 판에 그 면적을 나눠 쌓았다. 꼭대기에는 남은 면적만 올렸다. 판의 수는 실제 층수와 다르다.',
        'Floor area ratio compares qualifying floor area to land area. Each plate represents one building footprint’s worth of area, with the remainder on top. Plate counts are not storeys.'):
      L('건폐율은 대지면적 가운데 건축면적이 차지하는 비율이다. 한 칸이 100㎡인 격자 위에 건물들이 차지하는 면적을 한곳에 모았다.',
        'Coverage is the share of a site taken up by buildings. The shaded square consolidates their area on a grid of 100 m² cells.')
    el('models').innerHTML=sites.map(s=>{
      const title=L(s.ko,s.en)
      const value=actual?s.count+L('개 동',' blocks'):num(vol?s.far:s.coverage,s.dp)+'%'
      return '<figure><canvas aria-hidden="true"></canvas><figcaption><small>'+s.year+'</small><b>'+title+'</b><strong>'+value+'</strong></figcaption></figure>'
    }).join('')
    if(actual){
      el('models').querySelectorAll('figure').forEach((figure,i)=>{
        const control=document.createElement('button')
        control.className='open-plan'
        control.setAttribute('aria-label',L(sites[i].ko+' 배치 확대','Enlarge '+sites[i].en))
        control.innerHTML='<svg viewBox="0 0 24 24"><path d="M14 4h6v6M4 14v6h6m10-16-6 6M4 20l6-6"/></svg>'
        control.onclick=()=>openSite(sites[i],en)
        figure.append(control)
      })
    }
    const rows=[
      [L('대지면적 (㎡)','Land (m²)'),s=>num(s.land,s.areaDigit)],
      [L('건폐율','Coverage'),s=>num(s.coverage,s.dp)+'%',!actual&&!vol],
      [L('용적률','FAR'),s=>num(s.far,s.dp)+'%',vol],
      [L('최고층 (층)','Max. floors'),s=>s.max],
      [L('동별 평균층¹','Mean floors¹'),s=>num(s.avg,1)],
      [L('등록 가구 수','Homes'),s=>num(s.units)],
      [L('가구당 대지 (㎡)','m² per home'),s=>num(s.land/s.units,1)],
      [L('1만 ㎡당 가구','Homes per ha'),s=>num(10000*s.units/s.land,1),true],
      [L('최근접 동 간격² (m)','Median gap² (m)'),s=>num(s.gap,1),actual]
    ]
    el('table-wrap').innerHTML='<table><thead><tr><th scope="col">'+L('단지별 비교','Site data')+'</th>'+sites.map(s=>'<th scope="col">'+L(s.ko,s.en)+'</th>').join('')+'</tr></thead><tbody>'+
      rows.map(([label,value,em])=>'<tr class="'+(em?'em':'')+'"><th scope="row">'+label+'</th>'+sites.map(s=>'<td>'+value(s)+'</td>').join('')+'</tr>').join('')+
      '</tbody></table><p class="notes table-note">'+L('¹ OSM 층수 태그가 있는 29동·65동·83동의 단순평균. 헬리오시티 316동은 층수 미기재.　² 주거동 외곽선 기준 추정 거리의 중앙값.',
      '¹ Mean of 29, 65 and 83 OSM floor counts. Helio City tower 316 lacks a floor count. ² Median minimum gap between mapped residential outlines.')+'</p>'
    cancelAnimationFrame(frame)
    animating=animate&&motion&&vol
    if(animating){
      const start=performance.now()
      function step(now){
        const p=Math.min(1,Math.max(0,(now-start)/840))
        draw(p)
        if(p<1)frame=requestAnimationFrame(step)
        else animating=false
      }
      frame=requestAnimationFrame(step)
    }else draw(motion&&vol?progress:1)
  }
  document.querySelectorAll('[data-mode]').forEach(btn=>btn.onclick=()=>{
    mode=btn.dataset.mode
    document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))
    render(en,motion,true)
  })
  return {render,scroll,resize:()=>draw(shown)}
}
