// One column per qualifying complex. End prices are contract medians.
window.PriceStory=function(go){
  const namesOfScenes=['money','budget','cohort'],dom=id=>document.getElementById(id)
  const $=id=>dom(id.replace(/^money-(title|lede|extra|source|legend)$/,(_,tag)=>namesOfScenes[part]+'-'+tag).replace(/^next-money$/,()=> 'next-'+namesOfScenes[part])),P=PRICES,E=ECONOMY
  const frames=namesOfScenes.map(k=>dom(k+'-stage')),paths=namesOfScenes.map(k=>dom(k+'-track'))
  const memo=['','',''],destinations=[]
  const city=new Map(CITY.map(r=>[r[0],r])),site=r=>city.get(r[0])
  const fmt=x=>x.toLocaleString('en-US'),clamp=x=>Math.max(0,Math.min(1,x))
  const smooth=x=>clamp(x)**2*(3-2*clamp(x)),diff=(a,b,t)=>a+(b-a)*t
  const med=v=>{const a=v.slice().sort((a,b)=>a-b);return (a[a.length>>1]+a[(a.length-1)>>1])/2}
  const mean=a=>a.reduce((s,x)=>s+x,0)/a.length
  const avg=(v,y)=>mean(Array.from({length:10},(_,i)=>v[y*100+i+1]))
  const ratio=v=>avg(v,2026)/avg(v,2016)
  const infl=ratio(E.cpi),cpi=(infl-1)*100
  const names=['위시티일산자이1단지','성수쌍용']
  let canvas=dom('ridge'),c=canvas.getContext('2d')
  const limits=[3,5,7,10,15,20]
  const panels=P.reps.filter(r=>site(r)[6]).sort((a,b)=>site(b)[7]-site(a)[7])
  const book=new Map(P.reps.map(r=>[r[0],r]))
  const sorted=P.reps.slice().sort((a,b)=>site(a)[1].localeCompare(site(b)[1],'ko'))
  const bundle=P.cohort.slice().sort((a,b)=>a[3]-b[3])
  const bands=LENSES.groups.map(([ko,eng,ids])=>[ko,eng,new Set(ids)])
  // Fit the projected base of every geocoded site, including eastern Gyeonggi.
  const F=Math.sin(-.28),G=Math.cos(-.28)
  const footprint=panels.map(r=>{
    const b=site(r),x=(b[6]-126.99)*88.32,y=(37.49-b[7])*110.99
    return [x*G-y*F,(y*G+x*F)*.56]
  })
  const east=Math.max(...footprint.map(r=>r[0])),west=Math.min(...footprint.map(r=>r[0]))
  const topKm=Math.min(...footprint.map(r=>r[1])),bottomKm=Math.max(...footprint.map(r=>r[1]))
  const peak=book.get('A13511004')
  const maximums=[0,1,2,3,4,5,6].map(k=>Math.max(...panels.map(r=>k<2?Math.max(r[2],r[3]):Math.abs([100*(r[3]/r[2]-1),r[3]-r[2],100*(r[3]/r[2]/infl-1),r[2]/r[1],r[3]/r[1]][k-2]))))
  maximums[5]=maximums[6]=Math.max(maximums[5],maximums[6])
  let en=false,still=false,lite=false,lang='',part=-1,offset=-5,focus='',override=null,scope=null,nearby=[],marked=0,next=''
  const L=(ko,eng)=>en?eng:ko
  const won=x=>en?'₩'+(+((x/100).toFixed(2))).toLocaleString('en-US')+'m':+(x/10000).toFixed(3)+'억'
  const val=(x,k)=>k===2||k===4?(x>0?'+':'')+x.toFixed(1)+'%':k>=5?L(fmt(Math.round(x))+'만원/㎡','₩'+(x/100).toFixed(2)+'m/m²'):won(x)
  const text=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s}
  const title=s=>{if($('money-title').innerHTML!==s)$('money-title').innerHTML=s}
  const select=(id,items,label)=>{
    const field=$(id),old=field.selectedIndex
    field.replaceChildren(...items.map((k,i)=>new Option(k,String(i))))
    field.selectedIndex=Math.max(0,old)
    field.setAttribute('aria-label',label)
  }
  const render=()=>{memo.fill('');frame(en,still,lite)}
  function translate(){
    select('metric',L(['2016년 가격','2026년 가격','명목 상승률','명목 상승액','실질 상승률','2016년 ㎡당 가격','2026년 ㎡당 가격'],
      ['2016 price','2026 price','Nominal change %','Change in won','Real change %','2016 per m²','2026 per m²']),L('높이 기준','Height metric'))
    select('where',L(['수도권','서울','강남구','선택한 단지'],['Capital region','Seoul','Gangnam-gu','Selected site']),L('카메라','Camera'))
    const field=$('building')
    if(!field.options.length)select('building',['',...sorted.map(r=>site(r)[1]+' · '+site(r)[8]+' '+r[1]+'㎡')],'')
    field.options[0].text=L('단지 찾기 · 가나다순','Find a site · Korean')
    field.setAttribute('aria-label',L('단지 찾기','Complex'))
    select('area',[L('모든 면적','All sizes'),'59㎡','84㎡'],L('전용면적','Net area'))
    select('district',LENSES.byPlace.map((r,i)=>r[+en]+(i>=29?L(' 일대',' area'):'')),L('지역','Area'))
    select('cohort-group',[L('401개 단지 전체','All 401 sites'),...bands.map((g,i)=>g[+en]+(i>=5&&i<10?L(' 일대',' area'):'')+' · '+g[2].size)],L('비교 집단','Group'))
    ;[...$('limits').children].forEach((b,i)=>b.textContent=won(limits[i]*10000))
    if(firstBudget){$('area').selectedIndex=2;$('district').selectedIndex=1;firstBudget=false}
    writeArticle()
  }
  let budget=1,firstBudget=true
  limits.forEach((v,i)=>{
    const b=document.createElement('button')
    b.onclick=()=>{budget=i;render()}
    $('limits').append(b)
  })
  $('metric').onchange=e=>{override=e.target.selectedIndex;render()}
  $('where').onchange=e=>{scope=e.target.selectedIndex
    if(scope===3&&!focus)focus='A13372102'
    else if(scope!==3)focus=''
    render()}
  $('building').onchange=e=>{focus=sorted[e.target.selectedIndex-1]?.[0]||'';scope=focus?3:0;render()}
  for(const id of ['district','area','cohort-group'])$(id).onchange=render
  namesOfScenes.forEach((k,i)=>dom('next-'+k).onclick=()=>go(destinations[i]))
  function inspect(r){if(!r)return;focus=r[0];scope=3;render()}
  canvas.onclick=e=>{
    const b=e.currentTarget.getBoundingClientRect(),x=e.clientX-b.x,y=e.clientY-b.y
    let hit=null,d=22
    for(const [u,v,z,r] of nearby){
      const dist=Math.hypot(x-u,Math.max(0,Math.min(v,z)-y,y-Math.max(v,z)))
      if(dist<d){hit=r;d=dist}
    }
    if(hit)inspect(hit)
    else{focus='';scope=0;render()}
  }
  canvas.onkeydown=e=>{
    if(e.key==='Escape'){focus='';scope=0;render()}
    if(['Enter','ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault()
      marked=(marked+(e.key==='ArrowLeft'?-1:1)+sorted.length)%sorted.length
      inspect(sorted[marked])
    }
  }
  const plot=(x,y,r,color)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()}
  function line(x,y,u,v,color,a=1){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=a;c.strokeStyle=color;c.stroke()
  }
  function label(t,x,y,size,col='#e2edf2',align='center',weight=490){
    c.font=weight+' '+size+'px Pretendard,Arial';c.textAlign=align;c.textBaseline='middle';c.fillStyle=col
    c.fillText(t,x,y)
  }
  function priceLand(q,w,h){
    const t=still?+(q>=1):smooth((q-.39)/1.19)
    const k=override??(t<.5?0:1)
    const point=book.get(focus),a=point&&site(point)
    const selection=scope===3&&a
    const missing=selection&&a[6]==null
    const seoul=missing?0:scope===null?(still?+(q>=2.09):smooth((q-1.78)/.61)):+(scope>0)
    const gang=missing?0:scope===null?(still?+(q>=2.74):smooth((q-2.44)/.66)):+(scope>=2)
    const z=selection&&a[6]?7.6:1+seoul*1.24+gang*2.13
    const lon=selection&&a[6]?a[6]:126.99+.022*seoul+.050*gang
    const lat=selection&&a[6]?a[7]:37.49+.054*seoul-.049*gang
    const fitted=Math.min(w*.94/(east-west),h*.445/-topKm,h*.37/bottomKm)
    const scale=diff(fitted,Math.min(w/102,h/84),seoul)*z
    const u=Math.min(w,h),unit=Math.max(.58,u/580),cx=w*.50-(east+west)*.5*fitted*(1-seoul),cy=h*.594
    const proj=(x,y)=>[cx+(x*G-y*F)*scale,cy+(y*G+x*F)*scale*.56]
    c.save()
    c.beginPath();c.rect(0,0,w,h);c.clip()
    for(let i=-12;i<=12;i++){
      const gap=z<2?10:z<4?5:2
      line(...proj(i*gap,-120),...proj(i*gap,120),'#a9c8d119',unit*.72)
      line(...proj(-120,i*gap),...proj(120,i*gap),'#a9c8d119',unit*.72)
    }
    const measure=r=>k<2?(override==null?diff(r[2],r[3],t):r[2+k]):[
      100*(r[3]/r[2]-1),r[3]-r[2],100*(r[3]/r[2]/infl-1),r[2]/r[1],r[3]/r[1]][k-2]
    const maximum=maximums[k]
    const height=h*.395/maximum
    nearby=[]
    const data=[]
    for(const r of panels){
      const f=site(r)
      const [x,y]=proj((f[6]-lon)*88.32,(lat-f[7])*110.99)
      const v=measure(r),top=y-v*height
      if(x<0||x>w||Math.min(top,y)>h||Math.max(top,y)<0)continue
      data.push([x,y,top,r,v])
    }
    data.sort((a,b)=>a[1]-b[1])
    const rad=unit*(1.24+Math.sqrt(z)*.77),between=override==null&&t>0&&t<1
    // Orthographic oblique projection, shadows and two faces. Every height is linear.
    for(const [x,y,top] of data)line(x,y,x+(y-top)*.29,y+(y-top)*.065,'#01081294',rad*1.43)
    for(const [x,y,top,r,v] of data){
      const up=v>=0,sel=focus===r[0],f=Math.min(1,Math.abs(v/maximum))
      const l=rad*(sel?1.8:1),hot=sel?'#fff4c8':!up?'#5ddbef':f>.26?'#ffbd72':f>.11?'#edac78':'#b29078'
      c.globalAlpha=.72+.28*clamp(y/h+.13)
      c.fillStyle=up?(f>.2?'#8e4c2d':'#6c4837'):'#255d73'
      c.fillRect(x-l*.78,y,l*1.54,top-y)
      c.fillStyle=hot;c.fillRect(x-l*.78,y,l*.78,top-y)
      if(l>3.25&&!lite){
        c.fillStyle='#35251f55';c.fillRect(x+l*.45,y,l*.33,top-y)
        c.fillStyle=up?'#ffe2b9':'#87e4ff'
        c.beginPath();c.moveTo(x-l*.79,top);c.lineTo(x,top-l*.36);c.lineTo(x+l*.79,top);c.lineTo(x,top+l*.34);c.fill()
      }else{
        c.fillStyle=up?'#faddb5':'#84f4ff';c.fillRect(x-l*.78,top-l*.22,l*1.55,Math.max(l*.44,1))
      }
      if(f>.27&&up&&!lite){plot(x,top,l*3,'#ff9e4613');plot(x,top,l*1.45,'#ffefc82a')}
      nearby.push([x,y,top,r])
    }
    c.restore()
    const fade=c.createLinearGradient(0,0,0,h)
    fade.addColorStop(0,'#081825fa');fade.addColorStop(.1,'#091b29c9');fade.addColorStop(.245,'#0b1a2900')
    fade.addColorStop(.82,'#07101b00');fade.addColorStop(1,'#07121efa')
    c.fillStyle=fade;c.fillRect(0,0,w,h)
    const stamp=between?'2016 → 2026':k===0||k===5?'2016':k===1||k===6?'2026':'Δ 10Y'
    label(stamp,w*.035,h*.078,Math.max(19,u*(between?.062:.084)),'#ffdaaf','left',360)
    const where=missing?L('수도권','Capital region'):selection?a[1]:gang>.65?L('서울 강남구','Gangnam-gu'):seoul>.5?L('서울','Seoul'):L('수도권','Capital region')
    const small=Math.max(11,u*.023)
    label(where,w*.97,h*.076,Math.min(small*1.17,w*(between?.35:.54)/Math.max(where.length,1)),'#dbedf4','right')
    if(!selection&&k<2&&seoul<.45&&peak&&h>=238){
      const p=site(peak),[x0,y0]=proj((p[6]-lon)*88.32,(lat-p[7])*110.99)
      const x1=w*.818,y1=h*.215,py=y0-measure(peak)*height
      c.save();c.globalAlpha=1-seoul/.45
      line(x0,py,x1-w*.075,y1,'#f4e4cbba',unit*.7)
      line(x1-w*.075,y1,x1+w*.075,y1,'#f4e4cbba',unit*.7)
      plot(x0,py,unit*3,'#ffcb80');plot(x0,py,unit*1.42,'#fff')
      c.shadowColor='#050b12';c.shadowBlur=6
      label(L(p[1],'Apgujeong')+' '+peak[1]+'㎡',x1,y1-small,Math.min(small,w*.026),'#fff2d2')
      label(between?won(peak[2])+' → '+won(peak[3]):won(peak[2+k]),x1,y1+small*1.22,Math.min(small*1.32,w*(between?.024:.034)),'#ffd39c')
      c.restore()
    }
    const step=k===0||k===1?200000:[100,200000,100,2000,2000][k-2]
    const sy=.91*h,sx=w*.038,sh=step*height
    if(sh<h*.46&&sh>11){
      c.save();c.shadowColor='#030b14';c.shadowBlur=5
      for(const lw of [unit*3,unit*.86]){
        const col=lw>unit?'#081929ee':'#d0e4ed'
        line(sx,sy,sx,sy-sh,col,lw)
        for(const y of [sy,sy-sh])line(sx-3*unit,y,sx+3*unit,y,col,lw)
      }
      label([2,4].includes(k)?step+'%':val(step,k),sx+unit*7,sy-sh*.5,small,'#dae9f1','left')
      c.restore()
    }
    if(selection&&a[6]){
      const yy=cy-measure(point)*height
      line(cx,cy,cx,yy,'white',rad*1.45);plot(cx,yy,rad*3,'#ffcc78');plot(cx,yy,rad*1.55,'#fff')
      line(cx,yy,cx+w*.2,yy-h*.08,'#ffeecc',unit)
    }
    $('metric').selectedIndex=k
    $('where').selectedIndex=missing?0:selection?3:gang>.65?2:seoul>.5?1:0
    $('building').selectedIndex=point?sorted.indexOf(point)+1:0
    title(L('같은 집, <br>다른 세상','The same home, <br>a different world'))
    text('money-lede',point?site(point)[1]+' · '+point[1]+'㎡. '+won(point[2])+' → '+won(point[3])+L('원. 두 기간 각각 ',' · ')+point[4]+L('건, ',' / ')+point[5]+L('건의 중앙값이다.',' contracts.'):
      L('2016년과 2026년, 같은 단지 안에서 같은 전용면적의 집값을 견줬다. 5,499곳의 상승률 중앙값은 68.6%다. 서울은 132.6%, 인천은 27.0%였다.',
      'Matching the same floor area within each of 5,499 sites, the median gain was 68.6%. In Seoul it was 132.6%, in Incheon 27.0%.'))
    $('money-extra').textContent=missing?L('위치 미확인 · 수도권 지도를 유지합니다','No coordinates · showing the full region'):point&&between?L('두 관측값 사이의 전환','Transition between observations'):point?$('metric').selectedOptions[0].text+'　'+val(measure(point),k):
     L('한 단지에 한 면적 · 두 해 각각 3건 이상','One size per site · 3+ sales in each period')
    text('money-legend',L('높이 = ','Height = ')+(between?L('2016년 → 2026년 가격 전환','2016 → 2026 price transition'):$('metric').selectedOptions[0].text)+L('　·　건물 층수와 무관',' · not floors')+([2,3,4].includes(k)?L('　하락은 파란색',' · Blue = fall'):''))
    text('money-source',L('국토부 · 두 해 1~10월 계약. 위치 확인 5,391곳. 기둥을 누르면 단지로 이동한다.','MOLIT · Jan–Oct of each year. 5,391 located. Select a column for details.'))
    next=q<1.38?'today':q<2.28?'seoul':q<2.99?'gangnam':'regional'
    text('next-money',({today:'2026',seoul:L('서울','Seoul'),gangnam:L('강남구','Gangnam'),regional:L('1㎡의 값','Price per m²')})[next]+' ↓')
  }
  const proxy=LENSES.towns.map(t=>new RegExp(t[2]))
  function compareBudget(w,h){
    const idx=$('district').selectedIndex,s=$('area').selectedIndex,cap=limits[budget]*10000
    const [ko,eg,n,stats]=LENSES.byPlace[idx]
    const places=CITY.filter(r=>r[6]&&(idx===0||(idx>=29?proxy[idx-29].test(r[8]):r[8].startsWith((idx<=3?'':'서울 ')+ko+' '))))
    const observed=(i)=>stats[2*s+i][0],eligible=i=>stats[2*s+i][budget+1]
    const sub=L(ko,eg)+(idx>=29?L(' 일대',' area'):'')
    title(L(won(cap)+' 원의 지도',won(cap)+' to spend'))
    const s84=idx===1&&s===2&&budget===1
    text('money-lede',s84?L('서울에서 전용 84㎡대가 5억 원 이하에 한 번이라도 팔린 단지는 1,207곳에서 78곳으로 줄었다. 두 해 모두 거래가 확인된 단지로 좁혀도 흐름은 같다.',
      'In Seoul, 1,207 sites had an 84 m² sale at or below ₩500m in 2016. Ten years later just 78 did. The drop persists among sites with sales in both years.'):L(sub+'에서 이 예산으로 한 번이라도 거래된 단지는 '+fmt(eligible(0))+'곳에서 '+fmt(eligible(1))+'곳으로 바뀌었다. 거래가 확인된 단지만 분모로 삼았다.',
      sub+': '+fmt(eligible(0))+' sites recorded a sale within budget in 2016 and '+fmt(eligible(1))+' in 2026. Shares count sites with observed sales only.'))
    ;[...$('limits').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===budget)))
    const size=P.areas.filter(a=>a[0]===s&&a[1]===cap)
    const center=size.map(a=>a[5]===null?'—':a[5].toFixed(2)+'㎡').join(' → ')
    const labelSize=Math.max(11,Math.min(w/39,h/24)),short=Math.min(labelSize,Math.max(10,w/33),h*.054)
    const lon=places.map(p=>p[6]),lat=places.map(p=>p[7])
    const minX=Math.min(...lon),maxX=Math.max(...lon),minY=Math.min(...lat),maxY=Math.max(...lat)
    const x0=(minX+maxX)/2,y0=(minY+maxY)/2
    const s0=Math.min(w*.447/Math.max(.3,(maxX-minX)*88.32),h*.55/Math.max(.35,(maxY-minY)*111))
    const R=Math.min(Math.max(.52,Math.min(w/640,h/438)),3.2)*Math.min(4,Math.max(1,Math.sqrt(6000/places.length)*.77))
    line(w/2,h*.02,w/2,h*.97,'#ebf7ff3b')
    for(let i=0;i<2;i++){
      const x=w*(i?.75:.25),sub=2*s+i
      label(2016+10*i,x,h*.055,labelSize*1.18)
      label(fmt(eligible(i))+L('곳',' sites'),x,h*.14,labelSize*1.76,'#ffd6a2','center',440)
      label(observed(i)?'/ '+fmt(observed(i))+'   ·   '+(eligible(i)/observed(i)*100).toFixed(1)+'%':'—',x,h*.221,short,'#cadbe4')
      for(let pass=0;pass<3;pass++){
        for(const r of places){
          const v=P.mins[r[0]]?.[sub]
          if((v==null?0:v>cap?1:2)!==pass)continue
          const px=x+(r[6]-x0)*88.32*s0,py=h*.555+(y0-r[7])*111*s0
          if(!pass){c.strokeStyle='#bcc4d884';c.lineWidth=Math.max(.5,R*.4);c.beginPath();c.arc(px,py,R*1.39,0,7);c.stroke()}
          if(pass===1)plot(px,py,R*.98,'#5b91b4bf')
          if(pass===2){plot(px,py,R*2.3,'#ff99441c');plot(px,py,R*1.33,'#ffbe77f7')}
        }
      }
      label(L('관측 없음 ','Unobserved ')+fmt(n-observed(i)),x,h*.891,short,'#c1cbd6')
      label(L('전체 '+fmt(n)+'곳 중 ','Of '+fmt(n)+' sites ')+(eligible(i)/n*100).toFixed(1)+'%',x,h*.956,short,'#adc4d7')
    }
    $('money-extra').textContent=idx===0?L('예산 안의 거래 면적 중앙값　','Median area within budget　')+center:
      s84?L('두 해 모두 관측된 1,580곳 중　1,141곳 → 77곳','Same 1,580 sites　1,141 → 77'):
      L('명단 '+fmt(n)+'곳 중 좌표가 있는 '+fmt(places.length)+'곳 표시',fmt(places.length)+' of '+fmt(n)+' sites mapped')
    text('money-legend',L('● 예산 이내　● 초과　○ 관측 없음','● Within budget　● Above　○ Unobserved'))
    $('money-legend').innerHTML='<i></i>'+L('예산 이내','Within budget')+'　<i></i>'+L('초과','Above')+'　○ '+L('관측 없음','Unobserved')
    text('money-source',L('1~10월 · 위 비율은 관측 단지 기준. 미관측에는 승인 전·미거래·미연결 등이 포함된다. 59·84㎡는 1㎡ 폭. 좌표 확인 '+fmt(places.length)+'곳.',
      'Jan–Oct. Top % uses observed sites. Unobserved includes new sites, no trades and missing links. One-m² bands. '+fmt(places.length)+' mapped.'))
    next='wealth';text('next-money',L('누구의 자산인가 ↓','Whose wealth? ↓'))
  }
  function divergence(q,w,h){
    const t=still?+(q>=5.83):smooth((q-5.19)/1.25)
    const g=$('cohort-group').selectedIndex-1
    const rows=g<0?bundle:bundle.filter(r=>bands[g][2].has(r[0]))
    title(L('같은 출발점, <br>다른 도착점','A widening gap'))
    text('money-lede',L('2016년 전용 84㎡대의 거래 중앙값이 4억 5천만~5억 5천만 원이던 401곳. 10년 뒤 중간 절반의 집값만 해도 9억 5,750만~13억 5천만 원으로 벌어졌다.',
      'In 2016, 401 sites had median prices of ₩450–550m for an 84 m² home. In 2026 the middle half alone ranged from ₩957.5m to ₩1.35bn.'))
    const idx=g<0?null:bands[g][2],size=Math.min(w/39,h/24),font=Math.max(11,size)
    const top=h*.18,base=h*.89,left=font*3.46,dx=(w-left-w*.03)/401
    const y=v=>base-(base-top)*v/225000
    for(let j=0;j<=4;j++){
      const v=j*50000
      label(en?+(v/1000/100)+'bn':j*5+'억',left-font*.55,y(v),font*.92,'#adc4d7','right')
      line(left,y(v),w*.98,y(v),'#b3dbed39',.75)
    }
    const value=(r)=>diff(r[2],r[3],t)
    const x=i=>left+(i+.5)*dx
    for(const r of [false,true])bundle.forEach((a,i)=>{
      const active=!idx||idx.has(a[0])
      if(active!==r)return
      const height=y(value(a))
      const col=!active?'#61819869':idx?'#ffc17a':i<100||i>300?'#87b0c6':'#f5b277'
      line(x(i),y(a[2]),x(i),height,col,Math.max(1,dx*.78))
      plot(x(i),height,Math.max(.8,dx*.68),active?'#ffe0ac':'#7892a3')
    })
    label(t===0?'2016':t===1?'2026':'2016 → 2026',left,h*.066,font*1.85,'#ffddaf','left',400)
    if(rows.length>=3&&(t===0||t===1))label(L('중앙값 ','Median ')+won(med(rows.map(r=>r[2+t]))),w*.97,h*.065,font*1.06,'#ffdbb6','right')
    label(L('2026년 가격이 낮은 곳부터 →','Ordered by 2026 median price →'),w*.53,h*.963,font*.95,'#bacbd5')
    ;[...$('cohort-tools').querySelectorAll('button')].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===+(t>=.5))))
    text('money-extra',rows.length<3?L('3개 단지 미만 · 집단 중앙값을 표시하지 않음','Fewer than three sites · median withheld'):
      L(rows.length+'곳 중앙값　','Median · '+rows.length+' sites　')+won(med(rows.map(r=>r[2])))+' → '+won(med(rows.map(r=>r[3])))+L('　증감액 중앙값 ','　Median change ')+won(med(rows.map(r=>r[3]-r[2]))))
    text('money-legend',g<0?L('한 줄은 한 단지 · 주황색은 가운데 50%','One line per site · Orange marks the middle 50%'):
      L('주황색은 선택한 집단 · 표본 수에 유의','Orange marks your selection · small samples vary'))
    text('money-source',g>=10&&g<12?L('수록역 529곳까지 직선거리 · 좌표 없는 7곳 제외. 누락 노선과 개통 시기, 도보 접근성에 유의.','529 listed stations. Seven sites lack coordinates. Coverage is partial. Distance ignores opening dates and walking routes.'):
      L('각 단지에서 같은 전용면적을 비교했다. 신도시는 주변 법정동 묶음이며, 명칭·시공사별 차이는 인과관계를 뜻하지 않는다.',
        'Each site retains its exact area. Towns approximate local neighbourhoods. Brand and builder differences are descriptive.'))
    next=t>.9?'twins':'finishline';text('next-money',next==='twins'?L('두 주소의 기록 ↓','Two addresses ↓'):'2026 ↓')
  }
  function paint(q,i){
    part=i
    canvas=frames[i].querySelector('canvas')
    c=canvas.getContext('2d')
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    frames[i].dataset.scene=['price','budget','cohort'][i]
    const d=lite?1:Math.min(2.5,Math.max(1.45,devicePixelRatio),3000/w)
    const key=[en,part,lite,still,part===1?0:Math.round(q*96),w,h].join()
    if(key===memo[i])return
    memo[i]=key
    if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
      canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
    }
    c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h)
    if(part===0)priceLand(q,w,h)
    if(part===1)compareBudget(w,h)
    if(part===2)divergence(q,w,h)
    destinations[i]=next
    canvas.setAttribute('aria-label',$('money-lede').textContent+' '+$('money-legend').textContent)

  }
  function writeArticle(){
    window.Journal.prices(en)
    const S=L('위시티일산자이1단지','Ilsan Xi 1'),G=L('성수쌍용','Seongsu Ssangyong')
    const a=TWINS[names[0]],b=TWINS[names[1]]
    const x=i=>35+i*47.3,y=p=>326-p/220000*285
    const words=(x,y,text,color='#c5d8df',anchor='start',sz=16)=>'<text x="'+x+'" y="'+y+'" font-size="'+sz+'" fill="'+color+'" text-anchor="'+anchor+'">'+text+'</text>'
    let svg=''
    for(let v=0;v<=200000;v+=50000){
      svg+='<path d="M35 '+y(v)+'H520" stroke="#88a9b84d"/>'+words(27,y(v)+5,v/10000,'#c2d6e0','end',15)
    }
    ;[a,b].forEach((series,idx)=>{
      const col=idx?'#ffbc80':'#92deee'
      series.forEach(([yr,n,p],i)=>{
        if(!p)return
        if(i&&n>=3&&series[i-1][1]>=3)svg+='<path d="M'+x(i-1)+' '+y(series[i-1][2])+' L'+x(i)+' '+y(p)+'" stroke="'+col+'" stroke-width="3" fill="none"/>'
        svg+='<circle cx="'+x(i)+'" cy="'+y(p)+'" r="5" stroke-width="2.2" stroke="'+col+'" fill="'+(n>=3?col:'#0b1b28')+'"><title>'+yr+' · '+won(p)+' · n='+n+'</title></circle>'
        if(!idx&&i%2===0)svg+=words(x(i),353,yr,'#c2d6e0','middle')
        if(i===10)svg+=words(x(i)-2,y(p)-16,won(p),col,'end',21)
      })
    })
    const twinLegend='<span style="color:#ffbc80">'+G+'　</span><span style="color:#92deee">'+S+'</span>'
    $('two-lines').innerHTML='<div>'+twinLegend+'</div><svg class="paired" viewBox="0 0 550 377" aria-hidden="true">'+svg+'</svg><p class="fine">'+L('매년 1~10월 계약 중앙값 · 억 원. 2022년 성수 1건(직거래), 일산 2건은 빈 원으로 표시했다.','Annual Jan–Oct medians in ₩100m. Open circles indicate just one sale in Seongsu and two in Ilsan in 2022.')+'</p><details><summary>'+L('연도별 거래 수와 중앙값','Annual counts and medians')+'</summary><table><thead><tr><th></th><th>'+G+'</th><th>'+S+'</th></tr></thead><tbody>'+a.map(([yr,n,p],i)=>'<tr><td>'+yr+'</td><td>'+won(b[i][2])+' ('+b[i][1]+')</td><td>'+won(p)+' ('+n+')</td></tr>').join('')+'</tbody></table></details>'
    const districts=Object.entries(CHECKS.age84).sort((a,b)=>(b[1][0][1]-b[1][1][1])-(a[1][0][1]-a[1][1][1]))
    const ahead=districts.filter(x=>x[1][0][1]>x[1][1][1]).length
    text('age-compare',L('1996년까지 승인된 단지와 그 뒤 단지의 상승률을 비교했다. 양쪽에 84㎡대 표본이 10곳 이상인 '+districts.length+'개 지역 중 '+ahead+'곳에서 오래된 쪽의 중앙값이 더 높았다. 인천 연수구에서는 반대로 33.2%와 64.7%였다.',
      'We split 84 m² sites by approval through 1996 or later. Older sites gained more in '+ahead+' of '+districts.length+' districts with at least ten sites on each side. In Yeonsu, Incheon, older sites gained 33.2%, newer ones 64.7%.'))
    $('age-split').innerHTML='<p class="fine">'+L('전용 84㎡대 · 단지별 10년 상승률 중앙값','84 m² · median ten-year changes')+'</p><div class="split-head"><b>'+L('1996년까지','Through 1996')+'</b><b>'+L('1997년부터','Since 1997')+'</b></div><div class="split-scroll" tabindex="0">'+districts.map(([name,r])=>'<div><span>'+name+'</span>'+r.map(([n,p])=>'<b>'+p.toFixed(1)+'% <small>('+n+')</small></b>').join('')+'</div>').join('')+'</div><p class="fine">'+L('괄호는 단지 수 · 사용승인 연도 기준. 위아래로 더 볼 수 있다.','Counts in brackets. Scroll for more districts.')+'</p>'
    const A=E.income[2016],B=E.income[2025]
    const mix=P.coverage[1].mean/P.coverage[0].mean*100
    text('race-note',L('해제 표시를 뺀 수도권 거래의 단순 평균은 '+(mix-100).toFixed(1)+'% 올랐다. 2026년에 거래된 집의 구성이 달라졌다. 단지와 면적을 고정한 상승률의 중앙값은 68.6%, 물가를 뺀 실질 상승률은 '+(P.index/infl-100).toFixed(1)+'%다.',
    'The raw mean across all transactions rose '+(mix-100).toFixed(1)+'%. The mix changed. With site and size held fixed, the median gain was 68.6%, or '+(P.index/infl-100).toFixed(1)+'% after inflation.'))
    const Y=LIKEYEAR
    text('pir-note',L('가구소득 통계는 2025년에서 멈춘다. 집값도 거기서 멈춰 보면 어떨까. 같은 집의 가격표를 2016년과 2025년, 2026년 세 번 확인할 수 있는 단지를 다시 골랐다.',
      'Household incomes run through 2025. To compare like periods, we looked again at sites with the same size traded in 2016, 2025 and 2026.'))
    const share=k=>(100*Y.faster[k]/Y[k][0]).toFixed(1)+'%'
    text('outrun-copy',L('2016년부터 2025년까지 전국 가구의 중위 연소득은 '+fmt(A.median)+'만 원에서 '+fmt(B.median)+'만 원으로 '+(100*(B.median/A.median-1)).toFixed(1)+'% 늘었다. 수도권 '+fmt(Y.n)+'곳 중 '+fmt(Y.faster.all)+'곳의 집값이 이보다 빨리 올랐다.',
    'From 2016 to 2025, national median household income rose '+(100*(B.median/A.median-1)).toFixed(1)+'%. In '+fmt(Y.faster.all)+' of '+fmt(Y.n)+' sites, prices rose faster.'))
    text('outrun-note',L('서울은 '+share('seoul')+', 인천은 '+share('incheon')+'였다. 서울 표본의 집값 중앙값은 전국 중위 연소득의 '+Y.illustrative.seoul[0].toFixed(1)+'배에서 '+Y.illustrative.seoul[1].toFixed(1)+'배가 됐다. 같은 소득을 놓고 본 지역 차이다. 각 지역 가구의 실제 구입 부담은 다를 수 있다.',
    'In Seoul, '+share('seoul')+' outpaced income, versus '+share('incheon')+' in Incheon. Median site prices in Seoul went from '+Y.illustrative.seoul[0].toFixed(1)+' to '+Y.illustrative.seoul[1].toFixed(1)+' times national median income. This common benchmark does not measure local affordability.'))
    $('outrun-plot').innerHTML='<p class="fine">'+L('한 칸은 한 단지 · 주황색은 중위소득보다 집값이 빨리 오른 곳','One window per site · Orange outpaced median income')+'</p><div class="windows">'+['seoul','gyeonggi','incheon'].map((k,i)=>{
      const n=Y[k][0],nFast=Y.faster[k],size=Math.ceil(n/30)
      const block=(start,end)=>Array.from({length:end-start},(_,a)=>'M'+((a+start)%30*5)+' '+((size-1-Math.floor((a+start)/30))*4)+'h3.35v2.5h-3.35Z').join('')
      return '<div><strong>'+share(k)+'</strong><svg aria-hidden="true" viewBox="0 0 150 '+size*4+'"><path fill="#ffbf81" d="'+block(0,nFast)+'"/><path fill="#7097ac" d="'+block(nFast,n)+'"/></svg><b>'+L(['서울','경기','인천'],['Seoul','Gyeonggi','Incheon'])[i]+'</b><span>'+fmt(nFast)+' / '+fmt(n)+'</span></div>'
    }).join('')+'</div><p class="fine">'+L('2016·2025년 1~10월 실거래 중앙값과 각 해 전국 중위 가구소득의 증가율 비교. 세 해 각각 같은 면적 거래가 3건 이상인 단지.','Jan–Oct 2016 and 2025 prices vs full-year national income. At least three sales of the same size in each of the three years.')+'</p>'
    const series=[
      [L('수도권 거래 단순 평균','Mean transaction price'),mix],
      [L('동일 단지·면적','Matched prices'),P.index],
      [L('평균 가구소득 ¹','Mean income ¹'),B.mean/A.mean*100],
      [L('중위 가구소득 ¹','Median income ¹'),B.median/A.median*100],
      [L('가구당 근로소득 ¹','Labour income ¹'),B.labor/A.labor*100],
      [L('소비자물가','Consumer prices'),infl*100],
      [L('아파트 전세','Apartment jeonse'),ratio(E.jeonse)*100]
    ]
    $('race-plot').innerHTML='<p class="fine">'+L('2016년 = 100　/　집값은 수도권, 나머지는 전국','2016 = 100 · Housing prices regional, other series national')+'</p>'+series.map(([s,v])=>'<div class="race-bar"><span>'+s+'</span><i style="--bar:'+Math.max(0,v-100)+'%"></i><b>'+v.toFixed(1)+'</b></div>').join('')+'<p class="fine">'+L('¹ 소득은 2025년까지, 나머지는 2016·2026년 1~10월. 집값 두 지표는 표본과 산식이 모두 달라 차이 전부를 구성 효과로 볼 수 없다.','¹ Income ends in 2025. Others compare Jan–Oct 2016 and 2026. Both the sample and the statistic differ across the price measures.')+'</p><p class="rate">'+L('신규 주택담보대출 금리　','New mortgage rate　')+avg(E.mortgage,2016).toFixed(2)+'% → '+avg(E.mortgage,2026).toFixed(2)+'%</p><p class="fine">'+L('예금은행 신규취급액 기준 월 금리의 단순 평균. 금리는 연율로 비교했다.','Simple mean of monthly annualised bank rates on new loans.')+'</p>'
    const wealth=E.wealth
    text('wealth-story',L('전국 가구를 소득 순으로 다섯 줄에 세웠다. 맨 위 20%의 평균 순자산은 맨 아래 20%의 6.18배였다. 2017년부터 2026년까지 그 차이는 7.82배로 커졌다.',
      'Rank households nationwide by income. In 2017, the top fifth held 6.18 times the mean net wealth of the bottom fifth. In 2026 that ratio was 7.82.'))
    $('wealth-plot').innerHTML=[2017,2026].map(y=>'<div class="net"><h3>'+y+' <strong>× '+wealth[y].ratio+'</strong></h3>'+['low','high'].map((k,i)=>'<div><span>'+(i?L('상위 20%','Top 20%'):L('하위 20%','Bottom 20%'))+'</span><i style="--bar:'+wealth[y][k]/wealth[2026].high*100+'%"></i><b>'+won(wealth[y][k])+'</b></div>').join('')+'</div>').join('')+'<p class="fine">'+L('가계금융복지조사 · 소득 5분위별 평균 순자산. 소득은 전년 기준. 배경은 AI 재구성.','Household Finance and Welfare Survey. Quintiles use prior-year income. AI illustration.')+'</p>'
  }
  const positions={price:[0,.18],today:[0,1.65],seoul:[0,2.4],gangnam:[0,3.2],budget:[1,.20],divide:[2,.18],startline:[2,.18],finishline:[2,1.80]}
  function target(k,preview=false){
    if(Object.hasOwn(positions,k)){
      const [i,y]=positions[k]
      if(!i&&!preview){scope=override=null;focus='';memo[0]=''}
      return paths[i].offsetTop+y*frames[i].clientHeight
    }
    const e={twins:'report',regional:'regional-pay',income:'race-page',outrun:'outrun-page',wealth:'wealth-page','old-price':'age-price'}[k]
    if(e)return dom(e).getBoundingClientRect().top+scrollY
    return null
  }
  function frame(english,reduce,low){
    en=english;still=reduce;lite=low
    if(lang!==String(en)){translate();lang=String(en);memo.fill('')}
    const h=frames[0].clientHeight,mid=scrollY+h*.48
    for(let i=0;i<3;i++){
      const box=paths[i].getBoundingClientRect()
      if(box.top>=h||box.bottom<=0)continue
      const q=clamp(-box.top/(box.height-h))*(box.height/h-1)
      if(!i){
        if(Math.abs(q-offset)>.001&&(scope!==null||override!==null)){scope=override=null;focus='';memo[0]=''}
        offset=q
      }
      paint(q+(i===2?4.95:0),i)
    }
    if(mid>=paths[0].offsetTop&&dom('regions').getBoundingClientRect().top>.48*h)return mid>=paths[2].offsetTop?'divide':'price'
    return null
  }
  return {frame,target}
}
