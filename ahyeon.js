// Registration is local to the north end of Ahyeon 3. Coordinates in metres, east and south.
window.AhyeonStory=function(root,jump){
  const canvas=root.querySelector('canvas'),c=canvas.getContext('2d')
  const photo=root.querySelector('.alley-view'),lane=root.querySelector('.alley-lane')
  const text=root.querySelector('.alley-text'),cap=root.querySelector('.alley-caption')
  const tile=new Image()
  const box=root.firstElementChild
  const oldMap=canvas.dataset.tile
  const {homes,blocks,context,roads}=AHYEON
  const clamp=v=>Math.min(1,Math.max(0,v))
  const ramp=(a,b,t)=>{const p=clamp((t-a)/(b-a));return p*p*(3-2*p)}
  const lerp=(a,b,t)=>a+(b-a)*t
  const local=([x,y])=>[x,-y]
  const towers=homes.map(([id,height,levels,ring])=>{
    const points=ring.map(local)
    const sum=points.reduce((v,[x,y],j)=>v+x*points[(j+1)%points.length][1]-y*points[(j+1)%points.length][0],0)
    return {name:id,id:parseInt(id.replace('T','')),height,levels,points:sum<0?points.reverse():points}
  })
  // Manual traces of roof edges and visible lanes, recorded on a north-up
  // preview. The traces are illustrative samples, never used to count buildings.
  const lanes=[
    [208,475,294,474,344,465,415,464,489,451,535,438,596,428,689,422,729,416,785,408],
    [342,463,378,524,421,588,472,661,528,738,591,826,609,857],
    [423,581,465,561,491,550,529,532,560,517,608,499,637,490,672,473,705,454,718,446],
    [314,649,348,626,380,610,418,593,441,580],
    [473,462,494,526,515,582,543,645,567,724,599,827],
    [578,430,596,484,621,531,668,647,711,748,741,830],
    [606,499,628,487,645,525,671,570,688,608,711,653],
    [716,414,742,470,786,543,825,605,864,676,894,741],
    [536,661,625,625,690,598,730,580,793,546],
    [573,742,653,702,688,686,737,658,802,624,823,606],
    [673,472,710,542,738,582,777,635,821,709,850,763],
    [268,552,307,528,356,501],
    [398,419,390,393,387,336,382,269,377,200],
    [710,419,714,383,713,336,709,253,701,148],
    [54,488,129,483,213,475,228,416,239,370]
  ]
  const roofs=[
    [381,507,401,495,440,541,414,557],
    [433,488,477,481,483,505,441,518],[442,559,483,541,493,561,449,580],
    [445,582,492,563,503,587,457,603],[463,607,505,593,511,608,469,626],
    [490,479,530,477,536,502,491,506],[504,506,544,502,551,522,518,534],
    [546,462,575,459,579,493,550,498],[548,523,589,514,600,534,564,549],
    [500,558,527,544,541,572,518,583],[527,543,548,533,559,562,541,572],
    [566,595,599,582,608,615,579,628],[550,558,578,547,585,570,563,581],
    [612,449,645,444,649,464,622,471],[627,489,651,481,664,503,638,515],
    [662,479,681,473,696,503,672,514],[695,438,714,431,728,453,705,463],
    [690,522,729,507,742,528,703,547],[707,575,734,562,748,582,723,596],
    [656,559,688,545,702,577,666,591],[603,641,649,623,664,649,615,668],
    [627,687,669,666,680,683,639,702],[635,704,686,684,696,705,649,727],
    [697,609,744,587,759,613,715,637],[720,635,762,615,775,641,740,660],
    [484,659,513,640,537,671,506,693],[342,553,369,535,385,554,353,575],
    [308,537,329,526,343,560,321,571],[342,492,359,482,378,511,359,525],
    [319,596,352,579,365,601,334,618],[261,489,285,487,290,505,267,510]
  ]
  function trace(raw){
    const result=[]
    for(let i=0;i<raw.length;i+=2){
      const x=raw[i]/3-120,y=raw[i+1]/3-470
      const u=26.24-.525*x-8.353*y,v=18.36+8.353*x-.525*y
      result.push([(-.49756*u+8.42774*v)/det,(-8.42774*u-.49756*v)/det])
    }
    return result
  }
  const det=.49756**2+8.42774**2
  const lines=lanes.map(trace),houses=roofs.map(trace)
  let en=false,step=-1,override=null,holdAt=0,cache='',lastH=0,reduced=false,open
  const L=(a,b)=>en?b:a
  const archive='https://museum.seoul.go.kr/archive/archiveNew/NR_archiveView.do?ctgryId=CTGRY'
  const photos=[archive+'424&fileId=H-TRNS-1978-426&fileSn=300&type=A&upperNodeId=CTGRY426',...[69930,69988].map(id=>archive+'453&fileId=H-TRNS-'+id+'-461&fileSn=300&type=A&upperNodeId=CTGRY461')]
  const osm='https://www.openstreetmap.org/copyright'
  function wording(i){
    const chapters=L([
      ['2005　 /　 서울 아현동','사라지는 골목','신촌로 남쪽 언덕. 아파트 3,885채가 들어설 자리에 단독주택과 다세대주택이 골목을 따라 붙어 있었다.',''],
      ['2010　 /　 아현 일대','골목에 살던 사람들','재개발 전 아현3구역에 살던 4,645가구 중 3,760가구가 세입자였다. 다섯 집에 네 집꼴이다.','건물 1,912동이 있던 이곳에서 2009년 11월 재개발 공사가 시작됐다.'],
      ['2005 → 2014　 /　 아현3구역 북쪽','골목 자리에 난 산책로','작은 지붕들 사이로 골목이 뻗어 있던 자리다. 지금은 마포래미안푸르지오 1단지 여덟 동 사이로 산책로가 지난다.',''],
      ['2014　 /　 마포래미안푸르지오','골목에서 단지로','아현3구역에 아파트 51개 동이 들어섰다. 가장 높은 동은 30층. 공원과 주민 시설도 생겼다.','새집 3,885채 중 661채는 임대주택이었다. 이 동네에 세 들어 살던 사람들 중 몇 가구가 돌아왔을까.']
    ],[
      ['2005　 /　 AHYEON, SEOUL','Vanishing alleys','On a hillside south of Sinchon-ro, houses and small blocks of flats lined narrow alleys. The site would hold 3,885 apartments.',''],
      ['2010　 /　 AHYEON','Who lived here?','Before redevelopment, 3,760 of the 4,645 households in Ahyeon District 3 rented their homes. That was four in five.','Work began in November 2009 on a site that had held 1,912 buildings.'],
      ['2005 → 2014　 /　 NORTH AHYEON 3','Where the alleys ran','Follow the lanes between the rooftops. Today, footpaths wind between eight apartment blocks on this part of the hillside.',''],
      ['2014　 /　 MAPO RAEMIAN PRUGIO','A new neighbourhood','The 51 apartment blocks rise as high as 30 storeys. The neighbourhood gained parks and shared facilities.','Of the 3,885 new homes, 661 were for rent. How many of the tenants who lived here came back?']
    ])
    const [k,h,a,b]=chapters[i]
    text.innerHTML='<p class="kicker">03　 /　 '+k+'</p><h2 id="alley-title">'+h+'</h2><p>'+a+'</p>'+(b?'<p class="su-insight">'+b+'</p>':'')
    if(i===2){
      const label=document.createElement('label')
      label.className='alley-dial'
      label.innerHTML='2005<input type="range" min="0" max="100" value="50" aria-label="'+L('과거 항공사진과 현재 배치 비교','Compare aerial photograph with current site plan')+'">'+L('현재','Today')
      text.append(label)
      label.querySelector('input').oninput=e=>{override=+e.target.value/100;holdAt=-root.getBoundingClientRect().top/lastH;draw(lastH,reduced)}
    }
    // All three photograph links, KOGL and map attribution live together
    // in the alley section of the existing sources dialog.
    cap.innerHTML='<div class="alley-controls">'+L(['항공사진','골목','비교','단지'],['Aerial','Street','Compare','3D']).map((s,j)=>'<button aria-pressed="'+(i===j)+'">'+s+'</button>').join('')+'</div><button class="su-ref" aria-haspopup="dialog">'+L('출처','Sources')+'</button>'
    cap.querySelectorAll('.alley-controls button').forEach((b,j)=>{
      b.onclick=()=>{override=null;scrollTo({top:root.getBoundingClientRect().top+scrollY+lastH*j,behavior:'instant'});draw(lastH,reduced)}
    })
    cap.querySelector('.su-ref').onclick=open
    canvas.setAttribute('aria-label',h+'. '+a)
  }
  function line(a,close){
    c.moveTo(...a[0])
    for(let i=1;i<a.length;i++)c.lineTo(...a[i])
    if(close)c.closePath()
  }
  function historical(scale,traceStrength){
    if(!tile.naturalWidth)return
    c.save()
    c.transform(-.49756/det,-8.42774/det,8.42774/det,-.49756/det,0,0)
    c.drawImage(tile,1083.24,-1400.64)
    c.restore()
    c.fillStyle='rgba(3,13,24,'+(.08+traceStrength*.21)+')'
    c.fillRect(-200,-520,500,410)
    c.save();c.globalAlpha=traceStrength
    c.lineJoin='round';c.lineCap='round'
    c.beginPath();houses.forEach(r=>line(r,true))
    c.fillStyle='#fbe7c12e';c.fill()
    c.lineWidth=1.05/scale;c.strokeStyle='#fff5d7bf';c.stroke()
    c.beginPath();lines.forEach(r=>line(r,false))
    c.lineWidth=4/scale;c.strokeStyle='#31170d8a';c.stroke()
    c.lineWidth=1.9/scale;c.strokeStyle='#ffcf92';c.stroke()
    c.restore()
  }
  function current(w,h,z,mobile,still){
    const {scale,x,y,theta,pitch}=z
    c.save()
    c.translate(x,y);c.scale(scale,scale*Math.sin(pitch));c.rotate(theta)
    c.beginPath();context.forEach(a=>line(a,true));c.fillStyle='#142838';c.fill()
    c.strokeStyle='#264252';c.lineWidth=.55/scale;c.stroke()
    c.beginPath();blocks.forEach(a=>line(a,true))
    c.fillStyle='#214448';c.strokeStyle='#548381';c.lineWidth=1.2/scale;c.fill();c.stroke()
    c.lineJoin='round'
    for(const [kind,,a] of roads){
      const walk=['path','steps','footway','pedestrian'].includes(kind)
      c.beginPath();line(a,false)
      c.lineWidth=walk?.85/scale:kind==='primary'?5:kind==='service'?1.3:2.4
      c.strokeStyle=walk?'#86bfbb9a':'#486272';c.stroke()
    }
    c.restore()
    Architecture.city(c,towers,{scale,x,y,theta,pitch,detail:still||mobile?1:2,plan:pitch>1.56})
  }
  function draw(h,still){
    lastH=h;reduced=still
    const raw=-root.getBoundingClientRect().top/h
    if(raw< -2.1||raw>4.2)return
    if(!tile.src)tile.src=oldMap
    if(raw< -1||raw>4.16)return
    const w=box.clientWidth,mobile=w/h<.94||(w<741&&h>590)
    const i=raw<.57?0:raw<1.68?1:raw<2.59?2:3
    if(i!==step){step=i;override=null;wording(i)}
    // Manual comparisons stay flat, even if playback has begun tilting towards the towers.
    const manual=i===2&&override!==null
    const blend=manual&&!still?ramp(0,Math.min(.25,Math.max(.05,2.59-holdAt)),Math.abs(raw-holdAt)):0
    const q=still?i:manual?lerp(2,raw,blend):Math.max(0,Math.min(3,raw))
    const key=[q.toFixed(4),w,h,en,override,still,tile.naturalWidth].join('/')
    if(cache===key)return
    cache=key
    const end=ramp(2.39,3,q)
    const pan=ramp(.44,.78,q)*(1-ramp(1.47,1.86,q))
    const street=ramp(.44,.78,q)*(1-ramp(1.07,1.45,q))
    photo.style.opacity=pan;lane.style.opacity=street
    canvas.style.opacity=1-pan
    if(pan>=1)return
    const ratio=Math.min(devicePixelRatio||1,2,3200/w)
    const W=Math.round(w*ratio),H=Math.round(h*ratio)
    if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
    c.setTransform(ratio,0,0,ratio,0,0)
    c.clearRect(0,0,w,h)
    const cx=mobile?w*.5:w*.674,cy=mobile?h*(.585+(h<=700?.041:0)):h*.48
    const base=Math.min((mobile?w*1.06:w*.59)/306,h*(mobile?.43:.74)/254)
    const scale=lerp(base,Math.min(w*(mobile?.93:.565)/543,h*(mobile?.515:.79)/435),end)
    const pitch=Math.PI/2-end*.91,theta=-end*.38
    const rx=lerp(38,-4,end),ry=lerp(-286,-14,end)
    const x=cx-scale*(rx*Math.cos(theta)-ry*Math.sin(theta))
    const y=cy-scale*(rx*Math.sin(theta)+ry*Math.cos(theta))*Math.sin(pitch)+end*h*.04
    const autoSplit=.5+.5*ramp(2.06,2.38,q)
    const split=manual?lerp(override,autoSplit,Math.max(blend,ramp(2.22,2.38,q))):autoSplit
    const cut=cx+(split-.5)*300*base
    if(q>1.45){
      current(w,h,{scale,pitch,theta,x,y},mobile,still)
      if(cut<cx+149.99*base&&end===0){
        c.save();c.beginPath();c.rect(cut,0,w-cut,h);c.clip()
        c.translate(x,y);c.scale(base,base)
        historical(base,.91)
        c.restore()
        c.fillStyle='#ffeaca';c.fillRect(cut-.7,cy-119*base,1.4,238*base)
      }
    }else{
      c.save();c.translate(x,y);c.scale(base,base)
      historical(base,still?1:.46+.54*ramp(0,.39,q))
      c.restore()
    }
    // Soft edges mask the film margin and areas outside the local registration.
    const fade=c.createLinearGradient(0,cy-167*base,0,cy+147*base)
    for(const [at,color] of [[0,'#07131d'],[.17,'#07131d00'],[.77,'#07131d00'],[.95,'#07131d']])fade.addColorStop(at,color)
    c.globalAlpha=1-end;c.fillStyle=fade;c.fillRect(0,0,w,h)
    const edge=c.createLinearGradient(cx-180*base,0,cx+180*base,0)
    for(const [at,color] of [[0,'#07131d'],[.14,'#07131d00'],[.86,'#07131d00'],[1,'#07131d']])edge.addColorStop(at,color)
    c.fillStyle=edge;c.fillRect(0,0,w,h);c.globalAlpha=1
    if(i===2){
      const slider=text.querySelector('input')
      if(slider)slider.value=Math.round(100*split)
    }
    if(i!==1){
      const fs=mobile?Math.max(11,w*.027):Math.max(11,w*.0096)
      c.save();c.font='520 '+fs+'px Pretendard, sans-serif';c.fillStyle='#f6eee0'
      c.textAlign='center';c.shadowColor='#00131f';c.shadowBlur=6
      const barY=mobile?h*.825:h*.843
      let label=i===0?L('2005년 11월　골목과 지붕 일부','November 2005　Selected lanes and roofs'):
        i===2?L('현재 배치　│　2005년 항공사진','Today’s plan　│　2005 aerial'):
        L('대지 14.65ha　건폐율 20.93%　용적률 259.8%','14.65 ha　Coverage 20.93%　FAR 259.8%')
      if(i===2&&split<.01)label=L('2005년 항공사진','2005 aerial')
      if(i===2&&split>.99)label=L('현재 배치','Today’s plan')
      c.save()
      if(i===0){
        c.font='400 '+Math.max(10,Math.min(13,fs*.82))+'px Pretendard, sans-serif'
        if(!matchMedia('(prefers-contrast:more)').matches)c.globalAlpha=.62
      }
      c.fillText(label,cx,barY,mobile?w*.91:w*.54)
      c.restore()
      if(i!==3){
        const len=50*base
        c.fillRect(cx-len/2,barY+fs*.76,len,1.3)
        c.fillText('50 m',cx,barY+fs*1.99)
      }
      c.restore()
    }
  }
  tile.onload=()=>{canvas.dataset.archive='ready';cache='';if(lastH)draw(lastH,reduced)}
  tile.onerror=()=>{canvas.dataset.archive='error'}
  function translate(lang,show){en=lang;step=-1;cache='';open=show}
  function sources(link){
    return '<p>'+L('2005년 11월 1일 서울특별시 74차 항공사진(31 01, 1:5,000)에서 골목과 지붕 일부를 판독했다. 아현3구역 북쪽의 도로와 학교 주변 13개 지점에 맞춰 축척과 각도를 보정했다. 별도 대조점 5곳에서 평균제곱근 오차는 약 4m다. 건물 경계나 개별 필지의 소유관계를 판정할 수 없다.','We traced a selection of visible roofs and lanes in Seoul’s 1 November 2005 aerial survey. We registered the northern section with 13 road and school landmarks. Five independent checkpoints had a root-mean-square error of about four metres. This is not a cadastral survey.')+'</p>'+
      '<p>'+L('2010년 골목과 철거지 사진은 아현 일대의 기록이다. 항공사진 속 특정 골목과 같은 자리로 확인되지는 않았다.','The 2010 street and clearance photographs document the surrounding neighbourhood. They do not identify the exact lane in the aerial photograph.')+'</p>'+
      '<p>서울역사박물관 · '+photos.map((url,i)=>link(url,['북아현 항공지도(2005)','북아현에서 바라본 아현동과 염리동','아현 일대의 골목길 풍경 55'][i])).join(' · ')+' · '+link('https://www.kogl.or.kr/info/licenseType1.do','공공누리 제1유형')+'</p>'+
      '<p>'+L('2005년 정비구역 입안 당시 건물은 1,912동(무허가 417동 포함)이었다. 거주 4,645가구는 가옥주 885가구와 세입자 3,760가구다. 2014년 준공한 주택 3,885호는 분양 3,224호와 임대 661호다. 종전 거주 가구와 신축 주택은 단위가 달라 이주 규모나 재정착률은 알 수 없다.','The 2005 proposal counted 1,912 structures, including 417 unlicensed ones. Before clearance there were 885 owner and 3,760 tenant households. The 2014 development comprised 3,224 homes for sale and 661 for rent. Households and new dwellings measure different things. These records cannot establish how many residents returned.')+'</p>'+
      '<p>'+link('https://council.mapo.seoul.kr/record/recordView.do?key=cf23cfe6857a56095015469bad4eedac9410ab9a5f7721c7b33f7f5271c7c937f2e7f02648adcf4f','마포구의회 2005.9.7')+' · '+link('https://opengov.seoul.go.kr/og/com/download.php?dname=%EC%A0%95%EB%B9%84%EC%82%AC%EC%97%85+%EC%B6%94%EC%A7%84+%ED%98%84%ED%99%A9+%2822%EB%85%843%EB%B6%84%EA%B8%B0%2C+22.9.30.%EA%B8%B0%EC%A4%80%29.pdf&dtype=basic&fid=193438&nid=27048922&rid=&uri=%2Fsites%2Fdefault%2Ffiles%2Fpublic_new%2F202210%2F193438.pdf','서울시 정비사업 추진 현황 2022.9 · 824번')+' · '+link('https://www.haeahn.com/ko/project/detail.do?prjctSeq=1011','해안건축')+'</p>'+
      '<p>'+L('서울시 건축물대장 총괄표제부 10151100227334. 대지 146,498.5㎡, 건축면적 30,656.4366㎡, 용적률 산정 연면적 380,606.0073㎡. 주건축물 54동 중 세대가 있는 주거동 51동을 그렸다. OSM에 높이가 있는 44동에만 높이를 적용했다. 나머지 7동은 외곽선으로 표시했다. 입면과 빛은 재구성했다.','The building register records a site area of 146,498.5 m², a footprint of 30,656.4366 m² and 380,606.0073 m² of qualifying floor area. Of 54 main buildings, we show the 51 residential blocks. The model uses OSM heights for 44 and outlines for seven. Facades and lighting are illustrative.')+'</p>'+
      '<p>'+link('https://data.seoul.go.kr/dataList/OA-22423/S/1/datasetView.do','서울시 건축물대장')+' · '+link('https://openapt.seoul.go.kr/commonPortal/programLink.do?aptCode=A12175203&jspNm=%2FopenApt%2FdMenu%2FdangiInfo%2FdangiInfo.open','서울시 공동주택 통합정보마당')+' · '+link(osm,'© OpenStreetMap contributors · ODbL')+'</p>'
  }
  return {draw,translate,sources}
}
