(()=>{
  'use strict'
  const el=id=>document.getElementById(id),all=q=>Array.from(document.querySelectorAll(q))
  const cover=el('cover'),stage=el('stage'),hero=el('hero'),atlas=el('atlas'),towers=el('towers'),scrub=el('scrub')
  const map=Metro(el('map'),CITY),models=Density()
  const pref=matchMedia('(prefers-reduced-motion: reduce)')
  const small=matchMedia('(max-width:740px),(max-aspect-ratio:94/100)')
  let en=false,reduce=pref.matches,lite=(navigator.deviceMemory||8)<=2||(navigator.hardwareConcurrency||8)<3
  let width,height,dpr,chapter='',lastState='',lastYear=0,job=0,playing=false,lastTime=0,clock=0,scrollJob=0
  let lastHero=-1,sitePose,position=0
  const L=(a,b)=>en?b:a
  const sizes=ComplexSizes(el("sizes"),CITY)
  const cut=Documentary(map,sizes,models)
  const later=LaterChapters(CITY,null,jumpTo,cut)
  const money=PriceStory(jumpTo),population=PeopleStory()
  // A normal-flow archival essay sits between two sticky sequences.
  // Map its measured height back to the edit points of the original film.
  const birth=el('birth'),outlook=el('outlook-track'),centers=el('centers-plate')
  let stretch=0
  const base=q=>q<=8.57?q:q>=10.93?q+stretch:9.57
  const physical=q=>base(q)+(q>15.71?3.8:0)
  const heroY=y=>y<=9.57?Math.min(8.57,y):y<9.93+stretch?9.57:Math.max(10.93,y-stretch)
  const topOf=node=>node.getBoundingClientRect().top+scrollY
  const locate=(key,preview=false)=>{
    switch(key){
      case 'birth':case 'living':return topOf(el(key))
      case 'centers':return (base(15.71)+.47)*height
      case 'radius':return (base(15.71)+3.32)*height
      case 'people':return topOf(outlook)+.36*height
      case 'overlap':return topOf(outlook)+2.81*height
    }
    return money.target(key,preview)??later.target(key)
  }
  const compass=Journal.compass(centers,i=>scrollTo({top:(base(15.71)+.47+i*.7125)*height,behavior:'instant'}),jumpTo)
  function fitTrack(){
    const h=stage.clientHeight
    stretch=Math.max(0,birth.offsetHeight/h-1.36)
    el('track').style.height=(23.95+stretch)*h+'px'
    birth.style.top=9.57*h+'px'
  }
  const film=Opening(cover,queue,L)
  const n=x=>x.toLocaleString('en-US')
  const clamp=p=>Math.min(1,Math.max(0,p))
  const smooth=p=>clamp(p)**2*(3-2*clamp(p))
  const years=Array.from({length:51},(_,i)=>1976+i)
  const records=years.map(year=>{
    const rows=CITY.filter(r=>+r[2].slice(0,4)<=year)
    return {year,count:rows.length,added:rows.filter(r=>+r[2].slice(0,4)===year).length,
      homes:rows.reduce((s,r)=>s+r[3],0),mapped:rows.filter(r=>r[6]!=null).length}
  })
  const maxAdded=Math.max(...records.map(r=>r.added))
  el('histogram').innerHTML=records.map(r=>'<i style="height:'+100*r.added/maxAdded+'%"></i>').join('')
  el('ticks').innerHTML=years.filter(y=>(y-1976)%10===0).map(y=>'<button>'+y+'</button>').join('')
  const bars=all('#histogram i')
  const translations=all('[data-en]').map(e=>[e,e.innerHTML,e.dataset.en])
  function playIcon(){
    el('play').innerHTML='<svg viewBox="0 0 24 24"><path d="'+(playing?'M6 4h4v16H6zM14 4h4v16h-4z':'M7 4v16l13-8z')+'" fill="currentColor"/></svg>'
    el('play').setAttribute('aria-label',playing?L('일시 정지','Pause'):L('연도 재생','Play timeline'))
  }
  function pause(){
    if(!playing)return
    cancelAnimationFrame(job);playing=false;playIcon()
  }
  function seek(value){
    window.scrollTo({top:(base(12.05)+clamp((value-1976)/50)*3.65)*height,behavior:'instant'})
    queue()
  }
  function advance(t){
    if(!playing)return
    clock+=Math.min(100,t-lastTime)*.00245;lastTime=t
    seek(clock)
    if(clock>=2026)pause()
    else job=requestAnimationFrame(advance)
  }
  el('play').onclick=()=>{
    if(playing){pause();return}
    clock=lastYear===2026?1976:lastYear
    lastTime=performance.now();playing=true;playIcon()
    job=requestAnimationFrame(advance)
  }
  for(const type of ['pointerdown','wheel','keydown','touchstart'])addEventListener(type,e=>{
    if(!(e.target instanceof Node)||!el('play').contains(e.target))pause()
  },{passive:true})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  scrub.oninput=()=>{pause();seek(+scrub.value)}
  all('#ticks button').forEach(b=>b.onclick=()=>seek(+b.textContent))
  const jump={home:0,site:4,outline:5.12,scale:6.04,homes:7.18,choice:8.57,time:12.05,compare:19.15,rewind:10.93,land:17.83}
  el('size-go').onclick=()=>jumpTo(position<6.61?'homes':'choice')
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-jump]')
    if(b&&!b.onclick)jumpTo(b.dataset.jump,b)
  })
  function jumpTo(name,b){
    // Year and cohort buttons move within a chart, preserving resume intent.
    if(!guide.chartTarget(b))guide.stop()
    if(name==='home'&&location.hash)history.replaceState(null,'',location.href.split('#')[0])
    pause()
    film.pause()
    const dest=locate(name)
    if(dest!==null){
      scrollTo({top:dest,behavior:reduce||lite||Math.abs((dest-scrollY)/height)>2.35?'instant':'smooth'})
      queue();return
    }
    const p=physical(jump[name])
    if(b&&b.closest('.site-copy')){film.go(p);return}
    scrollTo({top:p*height,behavior:reduce||Math.abs(p-scrollY/height)>2.4?'instant':'smooth'})
  }
  function timeline(y){
    const record=records[y-1976]
    if(!record)return
    el('year').textContent=y
    scrub.value=y
    el('sums').textContent=L(n(record.count)+'개 단지 · '+n(record.homes)+'가구',n(record.count)+' sites · '+n(record.homes)+' homes')
    const text=y<1980?L('1976년까지 사용승인을 받은 24개 단지는 모두 서울에 있다. 이 중 19곳의 위치를 확인했다.','All 24 sites approved by 1976 are in Seoul. 19 have matched coordinates.'):
      y<1990?L('1970년 남서울 개발계획이 발표된 뒤 강남에는 주택과 학교, 도로가 함께 들어섰다. 1980년대에는 개포와 목동, 상계에 대단지가 이어졌다.','The 1970 plan for southern Seoul was followed by homes, schools and roads south of the river. Gaepo, Mokdong and Sanggye grew in the 1980s.'):
      y<2000?L('1989년 분당·일산 등 5개 신도시가 추진됐다. 현 등록 가구 중 서울 밖의 비중은 1980년대 승인분 35.8%에서 1990년대 70.2%로 뛰었다.','Five new towns, including Bundang and Ilsan, were launched in 1989. The share of homes outside Seoul rose from 35.8% of 1980s approvals to 70.2% in the 1990s.'):
      y<2010?L('2000년대 승인 단지는 3,043곳으로 가장 많다. 한 해로 보면 2004년이 415곳으로 가장 많다.','The 2000s account for 3,043 complexes, more than any other calendar decade in this register.'):
      y<2020?L('수도권 인구는 2000년 전국의 46.3%에서 2010년 49.1%로 늘었다. 2010년대 승인 가구는 서울시청에서 평균 27.1km 떨어져 있었다.','The capital region held 46.3% of Korea’s population in 2000 and 49.1% in 2010. Homes approved in the 2010s averaged 27.1 km from Seoul City Hall.'):
      L('2020년에는 전국 인구의 절반 이상이 수도권에 살게 됐다. 그 안에서 새 아파트는 어디로 옮겨갔을까.','By 2020 over half of South Korea’s population lived in the capital region. Where within it were the new homes being built?')
    el('insight').textContent=text
    const extra=map.extra(y)
    el('coverage').textContent=L('K-apt 누적 · 위치 대조 '+n(record.mapped)+'곳 · ○ 별도 준공 기록 '+n(extra)+'건',
      'K-apt · '+n(record.mapped)+' matched. ○ '+n(extra)+' additional records.')
    bars.forEach((b,i)=>b.classList.toggle('elapsed',i<=y-1976))
    el('map').setAttribute('aria-label',L(y+'년까지 승인된 '+n(record.count)+'개 단지 가운데 위치가 대조된 '+n(record.mapped)+'곳과 추가 준공 기록 '+n(extra)+'건. Enter 키로 탐색.',
      n(record.mapped)+' mapped out of '+n(record.count)+' approved by '+y+', plus '+n(extra)+' reference records. Press Enter to explore.'))
  }
  function scene(){
    scrollJob=0
    renderPosition(film.position())
  }
  if(window.captureFilm)window.renderFrame=renderPosition
  function renderPosition(q){
    position=q
    guide.cover(q)
    // The register and retrospective occupy 3.8 viewports before 1976.
    const raw=q
    q=heroY(q)
    const centerProgress=(q-15.71)/3.8
    if(centerProgress>=0)q-=clamp(centerProgress)*3.8
    const storyY=q
    const path=q=q<=7.35?q:q<9.6?7.35:q-2.25
    q=q<=5.2?q:q<=9?5.2:q-3.8
    const p=q-4
    const still=reduce||lite
    const growth=path>=8.55,visible=path<16.9
    const layer=still?+(path>=5.5&&path<8.55):smooth((path-5.19)/.41)*(1-smooth((path-8.38)/.34))
    const scaleVisible=layer>.5
    sizes.paint(layer,still?+(path>=6.61):smooth((path-6.21)/.8),en,scaleVisible,lite)
    cut.front(path,width,height,en,still)
    const early=(storyY-7.35)/2.25,late=clamp((scrollY-topOf(outlook))/height/3.2)
    const showInterlude=(node,x)=>{
      const level=still?+(x>=.1&&x<=.90):smooth(x/.15)*(1-smooth((x-.85)/.15))
      const active=level>.5
      node.style.opacity=level
      node.style.visibility=level>0?'visible':'hidden'
      node.inert=!active
      return active
    }
    const before=showInterlude(el('choice-page'),early)
    const lateVisible=outlook.getBoundingClientRect().top<height&&outlook.getBoundingClientRect().bottom>0
    el('paradox-page').style.opacity=1
    el('paradox-page').style.visibility=lateVisible?'visible':'hidden'
    el('paradox-page').inert=!lateVisible
    if(early>=0&&early<=1||lateVisible)population.draw(early,lateVisible?late:-1,en,still)
    el('sizes').inert=before||!scaleVisible
    const activeCenter=showInterlude(centers,centerProgress)
    if(centerProgress>=0&&centerProgress<=1)compass(centerProgress,en,still)
    const mid=money.frame(en,still,lite)
    const end=path>14?later.frame(en,still,lite):null
    const after=topOf(outlook)-scrollY<height*.48
    const inBirth=raw>=9.07&&raw<=10.43+stretch
    const section=after?'epilogue':mid|| (inBirth?'birth':activeCenter?'centers':el('regions').getBoundingClientRect().top<height*.48?'age':el('living').getBoundingClientRect().top<height*.48?'living':end)
    const k=section|| (scaleVisible?'scale':p<-.425?'home':p<.70?'site':!growth?'outline':path<14.04?'time':'compare')
    el('progress').style.transform='scaleX('+clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+')'
    if(chapter!==k){
      chapter=k
      document.body.classList.toggle('filming',k==='home')
      document.querySelector('header').classList.toggle('solid',k==='compare'||!!section)
      const active=({rise:'compare',centers:'time'})[k]||k
      all('nav button').forEach(b=>b.setAttribute('aria-current',String(b.dataset.jump===active)))
      cover.inert=k!=='home';hero.inert=k!=='site';atlas.inert=k==='home'||k==='site'||k==='compare'||!!section||scaleVisible
      el('out-copy').inert=k!=='outline';el('time-copy').inert=el('timeline').inert=k!=='time'
      atlas.classList.toggle('growth',growth)
      if(k==='time'||k==='site')map.all()
      if(k==='outline')map.reset()
      if(k!=='time')pause()
      if(k==='outline')lastState=''
    }
    if(!visible){atlas.style.opacity=0;return}
    const intro=still?+(p>=-.425):smooth((q-3.17)/.48)
    const measured=still?intro:smooth((q-3.05)/.26)
    cover.style.opacity=1-intro
    cover.style.visibility=intro===1?'hidden':'visible'
    if(intro<1)film.draw(q,reduce)
    const arrival=still?+(p>=.70):smooth((p-.17)/.89)
    const atlasAlpha=still?arrival:smooth((arrival-.2)/.42)
    const siteAlpha=1-smooth((arrival-.40)/.29)
    hero.style.visibility=measured===0||!siteAlpha?'hidden':'visible'
    hero.style.opacity=siteAlpha*measured
    atlas.style.opacity=atlasAlpha*(1-layer)*(1-smooth((path-13.7)/.65))
    const textIn=still?arrival:smooth((arrival-.73)/.27)
    document.querySelector('.rescale').style.opacity=still?0:smooth((arrival-.18)/.14)*(1-smooth((arrival-.65)/.12))
    const b=+growth
    el('map').style.opacity='1'
    el('out-copy').style.opacity=textIn*(1-smooth(b*2))
    el('time-copy').style.opacity=el('timeline').style.opacity=smooth(2*b-1)
    atlas.querySelector('.tools').style.opacity=atlas.querySelector('.legend').style.opacity=textIn
    if(measured>0&&arrival<1){
      const key=still?0:Math.round(Math.min(q,5.12)*900)
      if(lastHero!==key){
        if(arrival>0){
          map.draw({year:2026,growth:false,progress:0,reduce,lite,en,partial:1,from:sitePose,arrival})
          lastState=''
        }
        if(siteAlpha)Survey.draw(towers.getContext('2d'),FOOTPRINTS.A10025850,width,height,arrival>0?map.pose():sitePose,1-atlasAlpha,still?4:q,map.palette(2018)[0])
        lastHero=key
      }
      hero.querySelector('.site-copy').style.opacity=still?1:smooth((p+.34)/.30)*(1-smooth((p-.14)/.24))
      hero.querySelector('.pin').style.opacity=still?1:smooth((p+.62)/.29)*(1-smooth((arrival-.19)/.22))
    }
    if(arrival<1)return
    lastHero=-1
    const progress=clamp((p-2)/3.65)
    const value=progress*50
    const year=growth?1976+Math.round(value):2026
    const partial=value-Math.round(value)+.5
    const key=[growth,year,reduce||lite?0:Math.round(progress*300),lite,reduce,en].join('/')
    if(growth&&(year!==lastYear||lastState===''))timeline(year)
    if(lastState!==key){
      map.draw({year,growth,progress,reduce,lite,en,partial})
      lastState=key
    }
    lastYear=growth?year:0
  }
  function queue(){if(!scrollJob)scrollJob=requestAnimationFrame(scene)}
  function size(){
    document.body.classList.toggle('reduced',reduce||lite)
    fitTrack()
    if(height&&height!==stage.clientHeight&&position>0&&position<physical(19.15)){
      scrollTo({top:Math.round(position*stage.clientHeight),behavior:'instant'})
    }
    width=stage.clientWidth;height=stage.clientHeight;dpr=lite?1:Math.min(2,devicePixelRatio||1)
    towers.width=Math.round(width*dpr);towers.height=Math.round(height*dpr)
    towers.getContext('2d').setTransform(dpr,0,0,dpr,0,0)
    film.size(width,height,dpr,lite,reduce)
    sitePose=Architecture.framing(FOOTPRINTS.A10025850,width,height,small.matches&&width/height<1.15)
    map.size(width,height,dpr,small.matches)
    lastState='';lastHero=-1
    models.resize()
    if(position>physical(19.15))later.restore()
    scene()
  }
  function translate(){
    guide.translate()
    document.documentElement.lang=en?'en':'ko'
    document.title=L('아파트의 나라','The Apartment Nation')+' · databrew'
    translations.forEach(([e,k,eng])=>{e.innerHTML=L(k,eng)})
    el('lang').textContent=L('EN','한글')
    for(const [id,ko,eng] of [['lang','English','한국어'],['source','자료와 방법','Sources and methods'],['plus','지도 확대','Zoom in'],['minus','지도 축소','Zoom out'],['reset','시점 초기화','Reset view'],['scrub','사용승인 연도','Approval year'],['towers','서울 송파구 헬리오시티 주거동 모형. 84개 동 중 한 동은 외곽선만 표시.','Helio City, Seoul. Of 84 buildings, one lacks a height.'],['views','비교 방식','Comparison mode'],['close','닫기','Close']])el(id).setAttribute('aria-label',L(ko,eng))
    el('alt-title').lang=en?'ko':'en'
    const plates=cover.querySelector('.plates')
    if(!plates.dataset.ko)plates.dataset.ko=plates.getAttribute('aria-label')
    plates.setAttribute('aria-label',L(plates.dataset.ko,'A black-and-white AI aerial film generated with AI. The view lifts smoothly from an overhead view of roofs to apartment blocks extending to the mountains.'))
    BirthStory(en);LivingStory(en);RenewalStory(en)
    renderMethod()
    playIcon();models.render(en,!reduce);chapter='';size()
  }
  function renderMethod(){
    const link=(url,name)=>'<a href="'+url+'" target="_blank" rel="noopener">'+name+'</a>'
    const sources=[
      link('https://www.data.go.kr/data/15073271/fileData.do','K-apt'),
      link('https://github.com/APT-Rank/realrankus_241023/tree/237eb628e59587a17ca0a3867e69c66ee600bf69/theme/202612','APT-Rank'),
      link('https://data.seoul.go.kr/dataList/OA-15818/S/1/datasetView.do',L('서울시 공동주택 자료','Seoul open data')),
      link('https://www.openstreetmap.org/copyright','© OpenStreetMap contributors'),
      link('https://www.data.go.kr/data/3073746/fileData.do',L('국토부 공시자료','MOLIT')),
      link('https://ccej.or.kr/posts/Vnt9p3',L('경실련 자료집 17쪽','CCEJ, p. 17')),
      link('https://aptchu.com/apt/11710-6249',L('리센츠','Ricenz')),
      link('https://buildinfo.kr/b/5338a543bc42',L('헬리오시티','Helio City'))
    ]
    const sections=[
      [L('어떤 아파트를 셌나','Who is counted?'),L('2026년 12월 11일 K-apt 명단의 서울·경기·인천 아파트 8,905개와 주상복합 729개를 합쳤다. 원표 6,058,708가구에 databrew 건설삼국지의 단지별 검수 결과를 반영하면 6,060,758가구다. 규모를 확인하지 못한 4곳은 단지 수에만 포함했다. 실제 거주 인구나 전국 총계로 볼 수 없다.',
      'The 11 December 2026 K-apt register covers 8,905 apartment and 729 mixed-use complexes in Seoul, Gyeonggi and Incheon. The original 6,058,708 registered homes become 6,060,758 after databrew corrections. Four complexes lack unit counts. Registered homes do not measure occupancy.'),[0]],
      [L('좌표와 단지 명단','Mapping the catalogue'),L('APT-Rank 수도권 11,029건을 모두 표시했다. 재건축 분류 JGC는 521건이다. 도로명·지번·가구 수·날짜 중 3개 이상이 일치하고 시군구 안에서 양방향으로 유일한 K-apt 단지는 8,362곳(86.8%), 5,135,679가구다. ○ 1,928건은 연결되지 않은 APT·JGC, ＋ 739건은 ABYG·EBYG다. 중복 위치와 준공 예정이 포함돼 이 기록을 기존 가구 수에 더하지 않았다. 공개 지도는 단지 대표점을 약 100m 격자에 맞춰 표시한다. 거리와 중심은 격자에 맞추기 전 좌표로 계산했다.',
      'All 11,029 APT-Rank records are shown, including 521 classified as JGC. Requiring unique matches in both directions, a district check and at least three of road, lot, units and date links 8,362 K-apt sites (86.8%) and 5,135,679 homes. Open circles indicate 1,928 additional APT/JGC entries. Crosses indicate 739 ABYG/EBYG records, including planned projects. Extra records do not increase the household total. Public map points are snapped to a grid of about 100 m. Distance and centre calculations use unrounded coordinates.'),[1,2]],
      [L('한 점에 몇 가구일까','How many homes are in a dot?'),L('가구 수가 확인된 K-apt 명단의 9,630개 단지를 비교했다. 좌표가 없는 단지도 포함한다. 1,000가구 이상인 단지는 1,559곳이며 등록 가구 수는 2,484,759가구다. 단지 비율은 9,630곳, 가구 비율은 6,060,758가구를 분모로 계산했다. 헬리오시티의 동서 폭은 OSM 주거동 외곽선의 동쪽 끝과 서쪽 끝의 좌표 차이다. 보행 거리는 이와 다르다.',
      'Of the 9,630 K-apt complexes with known unit counts, including sites without coordinates, 1,559 have at least 1,000 homes. These account for 2,484,759 of 6,060,758 registered homes. Helio City’s east–west span is the difference between the outermost OSM footprint coordinates.'),[0,3]],
      [L('50년을 읽는 법','Reading the timeline'),L('현재 명단을 사용승인 연도 순으로 누적했다. 최초 화면은 1976년 이전 승인분도 포함한다. 철거·재건축 전 단지와 미등록 단지는 빠질 수 있다. 단지 최고층 두 항목이 양수로 일치하는 9,266곳만 높이 통계에 썼다. 지도에서는 그중 8,093곳을 기둥으로, 269곳은 점으로 표시한다. ○ 표시는 별도 준공연도 기준이며 집계에서 제외했다. ＋ 표시는 시계열에서 제외했다. 기둥 높이는 최고층에 비례해 확대했다. 지표상의 너비는 실제 건물 너비와 무관하다.',
      'The current register is accumulated by year approved, starting with all sites through 1976. Demolished and unregistered complexes may be absent. Two maximum-floor fields agreed for 9,266 sites. Of these, 8,093 are mapped as columns and 269 as flat marks. Circles use separate completion dates and do not count towards totals. Crosses are omitted from the timeline. Height exaggerates floor counts, width is symbolic.'),[0]],
      [L('주거동 178개를 대조한 방법','Checking 178 buildings'),L('세 단지의 주거동 번호와 가구 수를 2026년 1월 공동주택 공시자료로 대조했다. 흑백 비행은 AI로 그린 원화를 바탕으로 Runway에서 생성한 두 영상을 연결했다. 앞 영상에서 지평선이 드러나기 직전의 프레임을 두 번째 영상의 시작점으로 사용했다. 영상 속 단지의 밀도와 건축 양식은 연출이다. 영상에서 따낸 명암의 경계는 연출에만 쓰였다. 주황색은 헬리오시티 단지의 사용승인 연도인 2018년을 나타낸다. 헬리오시티 모형부터 OSM 건물 외곽선과 높이 태그를 썼다. 측정 방식은 확인되지 않았다. 316동은 높이가 없어 윤곽만 표시했다. 평균층은 층수 태그가 있는 주거동의 단순평균이다.',
      'Building numbers and unit totals were checked against public housing records. The opening joins two AI-generated aerial shots made in Runway. The second begins on a frame from the first, just before the horizon enters the view. The building mix and density are imagined. Its photographic contours are illustrative. The orange roofs mark Helio City’s 2018 approval year. The Helio City model uses OSM outlines and heights of unknown measurement quality. Tower 316 is outline only. Mean floors use available OSM tags with equal weight.'),[3,4]],
      [L('화면이 이어지는 방식','The visual transitions'),L('지도에서 창으로 바뀌는 점은 동일한 K-apt 단지코드로 연결했다. 화면에 위치가 없거나 좌표를 확인하지 못한 단지는 완성된 격자에서만 나타난다. 1976년으로 돌아가는 흑백 장면과 각 장의 건축 배경은 AI로 만든 삽화다. 100m 정사각형은 별도의 면적 도식이며 배경 건물에 실제 축척을 적용하지 않았다. 식사동은 실제 대표점에 최고층을 반영한 입체 기호를 놓았다. 건물의 폭, 조명과 창문은 연출이다.',
      'Map marks move to panes only when K-apt identifiers match. Sites without a visible location appear in the completed grid. Architectural backgrounds and the rewind are AI illustrations. The 100 m square is an independent area diagram. Symbols for Siksa-dong use actual representative points and registered maximum floors. Their widths and lighting are illustrative.'),[0,1]],
      [L('열한 층의 차이','Measuring height'),L('현 명단 중 최고층이 확인된 1980년 이후 승인 단지를 10년 단위로 묶었다. 한 단지에 한 표씩 주고 최고층을 정렬한 중앙값이다. 2020년대는 2026년 11월 승인분까지다. 철거된 단지 등이 빠져 당시의 신축 전체를 대표하지 않는다. 입면의 층수만 수치에 비례하고 폭과 창문, 불빛은 연출이다.',
      'Each complex counts once. The median uses verified maximum floor counts, grouped by approval decade from 1980 through November 2026. Demolitions can affect the comparison. Only floor counts are to scale. Façades and lights are illustrative.'),[0]],
      [L('시청에서 얼마나 멀어졌나','Distance from City Hall'),L('서울시청 부근(동경 126.978°, 북위 37.5665°)을 기준으로 각 단지 대표점까지 구면 거리를 구했다. 방향과 거리를 동서·남북 두 축에 옮긴 다음 두 좌표를 각각 평균한 곳이 시기별 중심이다. 각 단지에 같은 무게를 주거나 등록 가구 수만큼 가중했다. 평균거리는 단지별 직선거리의 평균이다. 지도에서 위치가 없는 단지와 별도 준공 기록은 제외했다.',
      'Great-circle distances from a reference point at Seoul City Hall (126.978° E, 37.5665° N). We averaged the east and north components of distance and bearing, with one vote per site or per registered home. The mean distance is computed separately. Only matched sites count.'),[0,1]],
      [L('서른 살이 된 집','Aging in place'),L('각 해 12월 11일에서 선택한 20·30·40년을 뺀 날까지 사용승인을 받은 단지의 가구 수를 6,060,758로 나눴다. 지도에서 위치를 확인한 8,362곳, 수치에는 9,634곳을 썼다. 가구 수 미상 4곳은 단지 수만 센다. 미래의 공급과 멸실, 정비사업은 가정에 넣지 않았다. 에필로그의 야경은 AI로 재구성했다.',
      'We divide homes in complexes approved at least 20, 30 or 40 years before each 11 December by 6,060,758. All 9,634 complexes count, including four without unit totals. The map shows 8,362 matched sites. The exercise assumes no construction, demolition or redevelopment. The closing nightscape is AI-generated.'),[0,1]],
      [L('같은 땅에 놓는 법','Putting sites on equal ground'),L('시범현대는 경실련이 정리한 수치를, 두 송파 단지는 건축물대장 재게시 수치를 사용했다. 대지면적으로 건축면적을 나누면 건폐율, 용적률 산정용 연면적을 나누면 용적률이다. 각각에 100을 곱해 %로 표시한다. 경실련 표의 일부 동 수와 가구 수가 공시자료와 달라 이 항목은 K-apt와 공시자료가 일치하는 값을 썼다. 1만 ㎡당 가구 수는 단지 가구 수에 10,000을 곱하고 대지면적으로 나눈 값이다.',
      'The older case uses CCEJ figures, the two Seoul cases use published building register extracts. Coverage divides footprint area by site area. FAR divides qualifying floor area by site area. Homes per hectare equal registered units × 10,000 / land area in m².'),[5,6,7]]
    ]
    el('methods').innerHTML=sections.map(([heading,copy,ids])=>'<h3>'+heading+'</h3><p>'+copy+'</p><p>'+ids.map(i=>sources[i]).join(' · ')+'</p>').join('')+
    Journal.sources(en,link)+
    '<p>'+L('경계 검증　통계청 SGIS 행정동 경계 · 가공 vuski/admdongkor · 공공누리 1유형','Boundary check · Statistics Korea SGIS, adapted by vuski/admdongkor · KOGL 1')+'</p>'
  }
  el('reduce').checked=reduce;el('lite').checked=lite
  pref.addEventListener('change',()=>{el('reduce').checked=pref.matches;updatePrefs()})
  function updatePrefs(){
    guide.stop()
    reduce=el('reduce').checked;lite=el('lite').checked
    pause();film.pause();models.render(en,!reduce);size()
  }
  el('reduce').onchange=el('lite').onchange=updatePrefs
  all('.source').forEach(b=>b.onclick=()=>{pause();film.pause();el('method').showModal()})
  el('close').onclick=()=>el('method').close()
  el('method').onclick=e=>{if(e.target===el('method')&&!(e.offsetX>0&&e.offsetX<el('method').clientWidth&&e.offsetY>0&&e.offsetY<el('method').scrollHeight))el('method').close()}
  el('lang').onclick=()=>{
    const entries=all('#birth,.chapter-spread,#living,#renewal,#outlook-track,#closing,.money-box,#regions,#comparison,#vertical-sequence')
    const target=entries.find(e=>{const b=e.getBoundingClientRect();return b.top<=height*.42&&b.bottom>height*.42})
    const start=target&&!target.matches('.money-box')?topOf(target):scrollY
    const before=stretch
    en=!en;translate()
    if(target&&!target.matches('.money-box'))scrollBy({top:topOf(target)-start,behavior:'instant'})
    else if(position>9.57)scrollBy({top:(stretch-before)*height,behavior:'instant'})
    queue()
  }
  new ResizeObserver(()=>{fitTrack();queue()}).observe(birth)
  addEventListener('resize',size)
  addEventListener('scroll',queue,{passive:true})
  function atlasLink(){
    guide.stop()
    const scope=({'#mokdong':'mok','#jgc':'jgc','#atlas':'all'})[location.hash]
    if(!scope){
      const key=location.hash.slice(1)
      if(locate(key)!==null){
        film.pause();pause()
        scrollTo({top:locate(key),behavior:'instant'})
        queue()
      }else if(['site','scale','homes','time','compare','rewind','land','choice','outline'].includes(key)){
        film.pause();pause()
        scrollTo({top:physical(jump[key])*stage.clientHeight,behavior:'instant'})
        queue()
      }
      return
    }
    film.pause();pause()
    scrollTo({top:jump.outline*stage.clientHeight,behavior:'instant'})
    map.choose(scope);lastState='';queue()
  }
  addEventListener('hashchange',atlasLink)
  const guide=GuidedReading({
    stage,film,L,pause,queue,still:()=>reduce||lite,
    seek:key=>Object.hasOwn(jump,key)?physical(jump[key])*stage.clientHeight:locate(key,true)
  })
  translate();film.ready();atlasLink();const initialScroll=scrollY;document.fonts.ready.then(()=>{
    fitTrack()
    const id=location.hash.slice(1)
    if(id&&Math.abs(scrollY-initialScroll)<stage.clientHeight*.3)atlasLink()
    lastState='';queue()
  })
})()
