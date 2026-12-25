// Chapter 04. Vector room boundaries read on the two plans on p. 27.
// Each plan uses its own dimension calibration. No shared stairwell is added to a flat.
(()=>{
  const old={
    factor:36.44,ox:277,oy:1069,w:340,h:358,
    slab:[[277,1092],[416,1092],[416,1069],[485,1069],[485,1122],[617,1122],[617,1402],[466,1402],[466,1427],[347,1427],[347,1379],[325,1379],[325,1219],[277,1219]],
    rooms:[
      [277,1092,354,1219,'bed'],[485,1122,617,1224,'bed'],[466,1281,617,1402,'front'],
      [325,1288,466,1379,'live'],[354,1269,466,1288,'live'],[354,1092,440,1219,'kitchen'],
      [440,1069,485,1224,'wet'],[416,1069,440,1092,'wet'],[523,1224,597,1281,'wet'],
      [347,1379,466,1427,'balc'],[325,1219,354,1288,'wet']],
    walls:[
      [277,1219,277,1092],[277,1092,354,1092],[354,1092,440,1092],[354,1092,354,1192],
      [277,1219,331,1219],[349,1219,354,1219],[325,1219,325,1379],[325,1288,354,1288],
      [354,1251,354,1288],[325,1251,354,1251],
      [416,1092,416,1069],[416,1069,485,1069],[485,1069,485,1224],[440,1092,440,1120],
      [440,1142,440,1224],[440,1224,489,1224],[512,1224,617,1224],
      [485,1122,617,1122],[617,1122,617,1402],[523,1224,523,1234],[523,1257,523,1281],
      [523,1281,617,1281],[597,1224,597,1281],[466,1270,466,1402],[466,1270,475,1270],[496,1270,523,1270],
      [325,1379,356,1379],[453,1379,466,1379],[347,1379,347,1427],[466,1379,466,1427],
      [347,1427,466,1427,1],[466,1402,617,1402,1],[356,1379,453,1379,1]],
    labels:[[316,1152,'방','Bed'],[551,1173,'방','Bed'],[541,1340,'방','Bed'],[396,1328,'거실','Living'],[408,1152,'주방','Kitchen'],[408,1404,'발코니','Balcony']],
    front:[[347,1427,466],[466,1402,617]]},
  fresh={
    factor:32.48,ox:833,oy:1098,w:458,h:301,
    slab:[[833,1108],[963,1108],[963,1098],[1154,1098],[1154,1170],[1291,1170],[1291,1386],[1107,1386],[1107,1399],[833,1399]],
    rooms:[
      [833,1233,963,1350,'front'],[963,1229,1107,1399,'live'],[1107,1269,1194,1386,'front'],[1194,1269,1291,1386,'front'],
      [833,1108,890,1192,'wet'],[890,1155,963,1233,'wet'],[1236,1170,1291,1269,'wet'],
      [963,1098,1070,1229,'kitchen'],[1070,1098,1154,1157,'balc'],[883,1350,963,1399,'balc'],
      [833,1350,883,1399,'wet'],[1154,1170,1236,1229,'wet'],[833,1192,890,1233,'kitchen']],
    walls:[
      [833,1108,833,1399],[833,1108,963,1108],[963,1108,963,1098],[963,1098,1154,1098],
      [1154,1098,1154,1229],[1154,1170,1175,1170],[1199,1170,1291,1170],[1291,1170,1291,1386],
      [890,1108,890,1127],[890,1149,890,1155],[890,1155,963,1155],[890,1155,890,1197],
      [890,1219,890,1233],[833,1192,890,1192],[833,1233,860,1233],[890,1233,938,1233],[955,1233,963,1233],
      [963,1108,963,1233],[963,1259,963,1373],[963,1390,963,1399],[833,1350,882,1350],[882,1350,882,1399],
      [882,1350,963,1350,1],[833,1399,883,1399],[883,1399,963,1399,1],[963,1399,1107,1399,1],
      [1070,1098,1070,1157],[1070,1157,1154,1157],[1097,1157,1097,1229],[1070,1157,1070,1229],
      [1070,1229,1154,1229],[1207,1170,1207,1229],[1207,1229,1236,1229],
      [1236,1170,1236,1242],[1236,1260,1236,1269],[1236,1195,1291,1195],
      [1107,1269,1107,1399],[1107,1269,1113,1269],[1133,1269,1194,1269],[1194,1269,1194,1386],
      [1194,1269,1200,1269],[1220,1269,1291,1269],[1107,1386,1194,1386,1],[1194,1386,1291,1386,1]],
    labels:[[900,1290,'방','Bed'],[1034,1311,'거실','Living'],[1152,1328,'방','Bed'],[1242,1328,'방','Bed'],[1026,1142,'주방','Kitchen'],[1112,1130,'발코니','Balcony']],
    front:[[883,1399,963],[963,1399,1107],[1107,1386,1194],[1194,1386,1291]]}

  function draw(canvas,plan,t,en){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    const k=Math.max(1,Math.min(2600/w,Math.max(2,devicePixelRatio)))
    if(canvas.width!==Math.round(w*k)||canvas.height!==Math.round(h*k)){
      canvas.width=Math.round(w*k);canvas.height=Math.round(h*k)
    }
    const ctx=canvas.getContext('2d')
    ctx.setTransform(k,0,0,k,0,0);ctx.clearRect(0,0,w,h)
    const cos=Math.cos(t*.21),sin=Math.sin(t*.21),pitch=t*.92
    const squish=Math.cos(pitch),vert=Math.sin(pitch)
    const scale=Math.min(w/17.15,h/13.35)
    const {factor,ox,oy}=plan
    function p(x,y,z=0){
      const u=(x-ox-plan.w*.5)/factor,v=(y-oy-plan.h*.5)/factor
      return [w*.5+scale*(u*cos-v*sin),h*(.464+t*.053)+scale*((u*sin+v*cos)*squish-z*vert)]
    }
    function shape(v,color,stroke,weight=.8){
      ctx.beginPath();ctx.moveTo(...v[0])
      for(const pt of v.slice(1))ctx.lineTo(...pt)
      if(color){ctx.closePath();ctx.fillStyle=color;ctx.fill()}
      if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=weight;ctx.stroke()}
    }
    const line=(a,b,col,width)=>shape([a,b],null,col,width)
    const rect=(x,y,r,b,z=0)=>[p(x,y,z),p(r,y,z),p(r,b,z),p(x,b,z)]
    const P=plan.slab.map(v=>p(...v))
    const pen=Math.max(.7,scale*.038)
    // Abstract cut height and wall width are drawing conventions, not measurements.
    for(let j=-9;j<=9;j++){
      const x=ox+plan.w/2+j*factor,y=oy+plan.h/2+j*factor
      line(p(x,oy-2*factor),p(x,oy+12*factor),'#bcdee818',.65)
      line(p(ox-4*factor,y),p(ox+19*factor,y),'#bcdee818',.65)
    }
    ctx.save();ctx.shadowColor='#010a14';ctx.shadowBlur=scale*.64*k;ctx.shadowOffsetY=scale*.7*k
    shape(plan.slab.map(v=>p(...v,-.24)),'#455661');ctx.restore()
    shape(P,'#a77c59','#d1be9b',pen)
    for(const [x,y,r,b,type] of plan.rooms){
      const fill=({bed:'#5f7c8d',kitchen:'#8f6f54',live:'#ce8650',front:'#cf9364',wet:'#405967',balc:'#6d8995'})[type]
      shape(rect(x,y,r,b),fill)
      if(type==='balc'||type==='wet'){
        for(let j=x+15;j<r;j+=15)line(p(j,y),p(j,b),'#d0e5ef32',.5)
        for(let j=y+15;j<b;j+=15)line(p(x,j),p(r,j),'#d0e5ef32',.5)
      }else{
        for(let j=y+6;j<b;j+=6)line(p(x,j),p(r,j),'#ffdbaf28',.6)
      }
    }
    const walls=plan.walls.slice().sort((a,b)=>p((a[0]+a[2])*.5,(a[1]+a[3])*.5)[1]-p((b[0]+b[2])*.5,(b[1]+b[3])*.5)[1])
    const thickness=Math.max(1.12,scale*.102)
    for(const [x,y,r,b,window] of walls){
      const z=window?.23:1.04
      if(t>.005){
        const shade=[p(x,y),p(r,b),p(r+z*t*11,b+z*t*15),p(x+z*t*11,y+z*t*15)]
        shape(shade,'#0a17263e')
      }
    }
    for(const [x,y,r,b,window] of walls){
      const z=window?.23:1.04
      const a=p(x,y),d=p(r,b),u=p(x,y,z),v=p(r,b,z)
      if(t>.01)shape([a,d,v,u],window?'#e9b985c2':x===r?'#658296':'#9db3bd','#314654',pen*.48)
      line(u,v,window?'#ffda94':'#ebefeb',thickness)
    }
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowColor='#172029';ctx.shadowBlur=3.2*k
    const font=Math.max(9,Math.min(w/26,scale*.595))
    for(const [x,y,ko,eng] of plan.labels){
      if(w<290&&['발코니','주방'].includes(ko))continue
      ctx.font='560 '+font+'px Pretendard,Arial';ctx.fillStyle='#fffaf2'
      ctx.fillText(en?eng:ko,...p(x,y,.13),scale*(ko==='발코니'?2:2.55))
    }
    ctx.shadowBlur=0
    for(const [a,y,b] of plan.front)line(p(a+4,y+8),p(b-4,y+8),'#ffba73',Math.max(2,scale*.13))
  }

  let cleanup
  window.LivingStory=function(en=false){
    cleanup?.()
    const root=document.getElementById('living')
    const {cohorts,sales}=window.LIVING
    const C=(a,b)=>en?b:a,fmt=n=>n.toLocaleString('en-US')
    const rows=cohorts.filter(r=>r.year>=1980)
    const period=r=>r.year===2020?'2020–26':r.year+C('년대','s')
    const frac=(a,b)=>(a/b*100).toFixed(1)+'%'
    const citation=(i,label)=>'<a rel="noopener noreferrer" target="_blank" href="'+window.LIVING_SOURCES[i][1]+'">'+label+' ↗</a>'
    const figure=(title,bay,desc)=>'<figure><figcaption><strong>'+title+'</strong><span>'+bay+'</span></figcaption><canvas role="img" aria-label="'+desc+'"></canvas></figure>'
    const spaces=rows.map(r=>{
      const p=r.parking
      return '<div class="lv-pcol"><b>'+p.perUnit.toFixed(2)+'</b><div><i style="height:'+p.above/p.units*100+'%"></i></div><div><i style="height:'+p.below/p.units*100+'%"></i></div><strong>'+period(r)+'</strong></div>'
    }).join('')
    const gaps=rows.map(({stairs:s,sites:n})=>[s.계단식,s.복도식,s.혼합식,n-(s.계단식+s.복도식+s.혼합식)])
    const areaBar=(d,i)=>'<div class="lv-ab"><div><strong>'+d.year+'</strong><b>'+C('거래 중앙값 ','Median ')+d.median.toFixed(2)+'㎡</b></div><div class="lv-bands">'+d.counts.map(n=>'<span style="width:'+(n/d.n*100)+'%">'+frac(n,d.n)+'</span>').join('')+'</div><small>'+fmt(d.n)+C('건',' sales')+'</small></div>'
    root.innerHTML=`
    <div class="lv-stage">
      <div class="lv-pin">
        <div class="lv-copy">
          <p class="kicker">${C('04　 /　 변화','04　 /　 THE WAY WE LIVE')}</p>
          <h2>${C('거실 옆으로 <br>방 세 개가 나란히','Three bedrooms <br>along the front')}</h2>
          <p>${C('1980년대 83㎡ 평면도에선 방 두 개가 집 뒤쪽에 있다. 2018년 입주 예정이던 84㎡ 집에선 방 세 개가 모두 거실과 나란히 앞을 향한다.', 'In the 83 m² plan from the 1980s, two bedrooms face the back. In the 84 m² home slated for 2018, all three face the front alongside the living room.')}</p>
          <p class="lv-note">${C('서울의 85㎡급 아파트 평면도 1,713개를 보면, 앞쪽에 놓인 방과 거실은 2000년 평균 2칸에서 2020년 3.4칸으로 늘었다.', 'Across 1,713 plans for Seoul apartments of about 85 m², the average number of rooms facing the front rose from 2 in 2000 to 3.4 in 2020.')}</p>
        </div>
        <div class="lv-homes">
          <div class="lv-toolbar"><span>${C('전면의 방과 거실','Front rooms')}</span><div><button type="button">${C('평면','Plan')}</button><button type="button">${C('입체','Cutaway')}</button></div></div>
          <div class="lv-pair">
            ${figure(C('1980년대 · 83㎡','1980s · 83 m²'),C('전면 2칸','2 bays'),C('앞쪽은 거실과 방 한 개, 뒤로 방 두 개. 거실 앞 발코니.','Living room and one bedroom facing front, two bedrooms at rear, balcony by living room.'))}
            ${figure(C('2018년 입주 예정 · 84㎡','2018 planned · 84 m²'),C('전면 4칸','4 bays'),C('거실과 세 방 모두 앞쪽. 안방 앞과 주방 옆에 발코니.','The living room and three bedrooms all face front. Balconies by the main bedroom and kitchen.'))}
          </div>
          <div class="lv-scale"><i></i><span>3 m</span><span>${C('같은 축척의 개략도','Schematic plans at the same scale')}</span></div>
        </div>
        <p class="lv-source">${citation(2,C('도표 42·43 · 유진투자증권','Eugene Investment, 42–43'))}　${citation(3,C('한국주거학회 표 1','KHA table 1'))}<span>${C('원도 네이버 부동산', 'Original plans via Naver')}</span></p>
      </div>
    </div>
    <div class="lv-spread lv-parking">
      <div class="lv-copy">
        <p class="kicker">${C('04　 /　 현관 밖','04　 /　 OUTSIDE THE DOOR')}</p>
        <h2>${C('주차장이 <br>지하로 내려갔다','Parking went <br>underground')}</h2>
        <p>${C('수도권에서 1980년대에 지은 아파트는 주차 공간의 4.9%가 지하다. 2020년 이후 단지는 94.8%다. 가구당 주차 공간은 0.64대에서 1.24대로 늘었다.', 'In complexes built in the Seoul region in the 1980s, 4.9% of parking spaces are underground. In those built since 2020, the share is 94.8%. Spaces per home rose from 0.64 to 1.24.')}</p>
        <p class="lv-note">${C('현관문을 열면 곧바로 계단이나 승강기와 마주하는 계단식 단지의 비중도 42.5%에서 69.9%로 늘었다.', 'The share of complexes where front doors open directly onto a stair or lift landing rose from 42.5% to 69.9%.')}</p>
      </div>
      <div class="lv-chart">
        <p class="lv-key">${C('가구당 주차 공간 · 사용승인 시기별','Parking spaces per home by approval period')}</p>
        <div class="lv-section" aria-hidden="true"><div class="lv-sign"><span>${C('지상','Above')}</span><span>${C('지하','Below')}</span></div>${spaces}</div>
        <details><summary>${C('집계 기준과 단지 수 보기','See counts and definitions')}</summary><div>
        <p>${C('2026년 12월 11일 현재 수도권 등록 아파트와 주상복합의 현황이다. 주차면은 총수와 지상·지하 합계가 같고 가구 수와 주차면이 양수인 단지에서 총 주차면을 총 가구 수로 나눴다. 복도 유형은 단지별로 한 번씩 세고 미상도 분모에 포함했다.','Capital-region apartments and mixed-use sites as of 11 Dec 2026. Parking totals must match the surface and underground sum. Spaces and units must both be positive. Total spaces are divided by total units. Access shares count each site once and include unknowns in the denominator.')}</p>
        <table><thead><tr>${[C('승인','Approved'),C('단지','Sites'),C('계단식','Landing'),C('복도식','Corridor'),C('혼합','Mixed'),C('기타·미상','Other/NA')].map(a=>'<th>'+a+'</th>').join('')}</tr></thead><tbody>${rows.map((r,i)=>'<tr><th>'+period(r)+'</th><td>'+[r.sites,...gaps[i]].map(fmt).join('</td><td>')+'</td></tr>').join('')}</tbody></table>
        <table><thead><tr>${[C('승인','Approved'),C('단지','Sites'),C('가구','Units'),C('주차면','Spaces'),C('지하 비율','Below'),C('가구당','Per home')].map(a=>'<th>'+a+'</th>').join('')}</tr></thead><tbody>${rows.map(r=>'<tr><th>'+period(r)+'</th><td>'+[fmt(r.parking.n),fmt(r.parking.units),fmt(r.parking.spaces),frac(r.parking.below,r.parking.spaces),r.parking.perUnit.toFixed(2)].join('</td><td>')+'</td></tr>').join('')}</tbody></table>
        </div></details>
      </div>
      <p class="lv-source">${citation(4,C('국토교통부 K-apt','K-apt register'))}<span>${C('2026년 12월','December 2026')}</span></p>
    </div>
    <div class="lv-spread lv-sale">
      <div class="lv-copy">
        <p class="kicker">${C('04　 /　 가족과 집의 크기','04　 /　 HOUSEHOLD AND HOME')}</p>
        <h2>${C('식구가 줄면 <br>집도 작아질까','Smaller households, <br>smaller homes?')}</h2>
        <p>${C('1985년 전국의 가구당 평균 인원은 4.16명이었다. 2010년엔 2.69명, 2025년엔 2.16명으로 줄었다.', 'Across Korea, the average household shrank from 4.16 people in 1985 to 2.69 in 2010 and 2.16 in 2025.')}</p>
        <p>${C('수도권에서 팔린 아파트의 전용면적 중앙값은 2016년 83.85㎡에서 2026년 78.12㎡로 줄었다.', 'In the Seoul region, the median floor area of apartments sold fell from 83.85 m² in 2016 to 78.12 m² in 2026.')}</p>
        <p class="lv-note">${C('전용 60㎡ 이하의 거래 비중은 두 해 모두 40% 안팎이었다.', 'Homes of 60 m² or less accounted for about 40% of sales in both years.')}</p>
      </div>
      <div class="lv-chart">
        <p class="lv-key">${C('수도권 아파트 매매 · 전용면적별 계약 비중','Share of capital-region sales by net floor area')}</p>
        <div class="lv-area-legend"><span>≤ 60㎡</span><span>${C('60㎡ 초과~85㎡ 이하','>60 to 85 m²')}</span><span>&gt; 85㎡</span></div>
        ${sales.map(areaBar).join('')}
        <p class="lv-bridge">${C('거래 세 건 중 한 건은 전용 84㎡대였다. 비중은 <b>32.1%에서 34.1%</b>로 늘었다. 같은 단지, 같은 면적의 집값은 10년 새 얼마나 달라졌을까.', 'About one sale in three was for an 84 m² home, up from <b>32.1% to 34.1%</b>. What did the same floor area cost in the same complex a decade later?')}</p>
        <button type="button" class="lv-next">${C('05　같은 집, 다른 세상 ↓','05　The price of a home ↓')}</button>
      </div>
      <p class="lv-source">${citation(0,C('인구주택총조사 1985·2010','1985 and 2010 census'))}　${citation(1,'2025')}　${citation(5,C('국토부 실거래가','MOLIT sales'))}<span>${C('각 해 1~10월','Jan–Oct each year')}</span></p>
    </div>`
    const stage=root.querySelector('.lv-stage'),pin=stage.firstElementChild
    const canvases=root.querySelectorAll('canvas'),buttons=root.querySelectorAll('.lv-toolbar button')
    root.querySelector('.lv-next').onclick=()=>{
      if(location.hash==='#price')dispatchEvent(new HashChangeEvent('hashchange'))
      else location.hash='price'
    }
    const media=matchMedia('(prefers-reduced-motion: reduce)')
    let raf=0,forced=null,seen=false,last=''
    const reduced=()=>media.matches||document.body.classList.contains('reduced')||!!document.getElementById('reduce')?.checked
    const progress=()=>{const span=stage.clientHeight-pin.clientHeight;return span>0?Math.max(0,Math.min(1,-stage.getBoundingClientRect().top/span)):0}
    function show(){
      raf=0
      if(!seen)return
      const x=Math.max(0,Math.min(1,(progress()-.09)/.65))
      const t=forced??(reduced()?0:x*x*(3-2*x))
      const key=[Math.round(t*112),canvases[0].clientWidth,canvases[0].clientHeight,devicePixelRatio].join()
      if(key===last)return
      last=key
      buttons.forEach((el,j)=>el.setAttribute('aria-pressed',String(j===+(t>=.5))))
      draw(canvases[0],old,t,en);draw(canvases[1],fresh,t,en)
      root.querySelector('.lv-scale i').style.width=3*Math.min(canvases[0].clientWidth/17.15,canvases[0].clientHeight/13.35)+'px'
    }
    const queue=()=>{if(seen&&!raf)raf=requestAnimationFrame(show)}
    const observer=new IntersectionObserver(([entry])=>{seen=entry.isIntersecting;queue()},{rootMargin:'50% 0px'})
    observer.observe(stage)
    const ro=new ResizeObserver(queue);ro.observe(pin)
    window.addEventListener('scroll',queue,{passive:true})
    media.addEventListener('change',queue)
    buttons.forEach((b,i)=>b.onclick=()=>{
      forced=i;show()
    })
    cleanup=()=>{observer.disconnect();ro.disconnect();cancelAnimationFrame(raf);window.removeEventListener('scroll',queue);media.removeEventListener('change',queue)}
  }
})()
