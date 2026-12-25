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
      case 'birth':case 'living':case 'stock':case 'estates':case 'plans':case 'alley':return topOf(el(key))
      case 'streets':return topOf(el('alley'))+height*2
      case 'blocks':return topOf(el('alley'))+height*3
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
    if(!h)return
    stretch=Math.max(0,birth.offsetHeight/h-1.36)
    el('track').style.height=(23.95+stretch)*h+'px'
    birth.style.top=9.57*h+'px'
  }
  const identity=Brewmentary({
    title:cover.querySelector('h1'),alternate:el('alt-title'),
    studio:cover.querySelector('.bm-studio'),logo:document.querySelector('header .brand'),
    credit:el('closing').querySelector('.bm-credit')
  })
  const film=Opening(cover,queue,L,identity)
  const seoul=SeoulStory(jumpTo)
  const n=x=>x.toLocaleString('en-US')
  const clamp=p=>Math.min(1,Math.max(0,p))
  const smooth=p=>clamp(p)**2*(3-2*clamp(p))
  const years=Array.from({length:51},(_,i)=>1976+i)
  const records=years.map(year=>{
    const rows=CITY.filter(r=>+r[2].slice(0,4)<=year)
    return {year,count:rows.length,added:rows.filter(r=>+r[2].slice(0,4)===year).length,
      homes:rows.reduce((s,r)=>s+r[3],0)}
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
    if(!e.target.closest?.('#score-toggle')&&(!(e.target instanceof Node)||!el('play').contains(e.target)))pause()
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
    pause()
    film.pause()
    if(name==='home'){
      if(location.hash)history.replaceState(null,'',location.href.split('#')[0])
      // A chapter's smooth scroll can still deliver one last offset in Chrome.
      if(scrollY>0)addEventListener('scroll',()=>{
        if(scrollY>0&&scrollY<height)scrollTo({top:0,behavior:'instant'})
      },{once:true})
      scrollTo({top:0,behavior:'instant'})
      queue();return
    }
    if(name==='end')guide.cueEnd()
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
    const text=y<1978?L('한강변 여의도와 이촌동. 분양 광고 속 시범아파트도 여기 있다.','The Sibum apartments from the newspaper ad stand by the Han in Yeouido.'):
      y<1980?L('서울 밖 등록 단지 중 가장 오래된 곳은 수원 파장삼익(1978년)이다.','The oldest listed complex outside Seoul is Pajang Samik in Suwon, built in 1978.'):
      y<1990?L('서울 남쪽 개포동, 서쪽 목동, 북쪽 상계동에 대단지가 들어섰다.','Large complexes rose across Seoul, from Gaepo in the south to Mokdong in the west and Sanggye in the north.'):
      y<2000?L('분당·일산 입주가 시작됐다. 수도권 새 아파트 가구 중 경기·인천의 몫은 1980년대 35.8%에서 1990년대 70.2%로 뛰었다.','Residents moved into Bundang and Ilsan. Gyeonggi and Incheon’s share of new apartments rose from 35.8% in the 1980s to 70.2% in the 1990s.'):
      y<2010?L('지금 남은 수도권 단지 중 3,043곳이 2000년대에 들어섰다. 2004년 한 해에만 415곳이다.','Of the complexes still standing, 3,043 date to the 2000s, including 415 from 2004 alone.'):
      y<2020?L('2010년대에 지은 수도권 아파트는 가구 수로 78.9%가 경기·인천에 있다.','Gyeonggi and Incheon account for 78.9% of the capital region’s apartments built in the 2010s.'):
      L('2020년, 수도권 인구가 전국 인구의 절반을 넘었다.','By 2020, more than half of South Korea’s population lived in the capital region.')
    el('insight').textContent=text
    bars.forEach((b,i)=>b.classList.toggle('elapsed',i<=y-1976))
    el('map').setAttribute('aria-label',L(y+'년까지 사용승인을 받은 수도권 아파트. Enter 키로 단지 탐색.',
      'Capital region apartments approved through '+y+'. Press Enter to explore.'))
  }
  function scene(){
    scrollJob=0
    renderPosition(guide.position())
    guide.closingArrival()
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
    seoul.draw(height,still)
    const end=path>14?later.frame(en,still,lite):null
    const after=topOf(outlook)-scrollY<height*.48
    const inBirth=raw>=9.07&&raw<=10.43+stretch
    const section=after?'epilogue':mid|| (inBirth?(el('stock').getBoundingClientRect().top<height*.48?'stock':'birth'):activeCenter?'centers':el('regions').getBoundingClientRect().top<height*.48?'age':el('living').getBoundingClientRect().top<height*.48?'living':end)
    const k=section|| (scaleVisible?'scale':p<-.425?'home':p<.70?'site':!growth?'outline':path<14.04?'time':'compare')
    el('progress').style.transform='scaleX('+clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+')'
    if(chapter!==k){
      chapter=k
      document.body.classList.toggle('filming',k==='home')
      document.querySelector('header').classList.toggle('solid',k==='compare'||!!section)
    const active=({rise:'compare',centers:'time',stock:'time'})[k]||k
      all('nav button').forEach(b=>b.setAttribute('aria-current',String(b.dataset.jump===active)))
      cover.inert=k!=='home';hero.inert=k!=='site';atlas.inert=k==='home'||k==='site'||k==='compare'||!!section||scaleVisible
      el('out-copy').inert=k!=='outline';el('time-copy').inert=el('timeline').inert=k!=='time'
      atlas.classList.toggle('growth',growth)
      if(k==='time'||k==='site'||k==='outline')map.reset()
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
    if(!stage.clientWidth||!stage.clientHeight)return
    document.body.classList.toggle('reduced',reduce||lite)
    fitTrack()
    if(!film.pinned()&&height&&height!==stage.clientHeight&&position>0&&position<physical(19.15)){
      scrollTo(0,Math.round(position*stage.clientHeight))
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
    document.title=identity.language(document.documentElement.lang)
    translations.forEach(([e,k,eng])=>{e.innerHTML=L(k,eng)})
    el('lang').textContent=L('EN','한글')
    for(const [id,ko,eng] of [['lang','English','한국어'],['source','자료와 방법','Sources and methods'],['plus','지도 확대','Zoom in'],['minus','지도 축소','Zoom out'],['reset','시점 초기화','Reset view'],['scrub','사용승인 연도','Approval year'],['towers','서울 송파구 헬리오시티 주거동 모형. 84개 동 중 한 동은 외곽선만 표시.','Helio City, Seoul. Of 84 buildings, one lacks a height.'],['views','비교 방식','Comparison mode'],['close','닫기','Close']])el(id).setAttribute('aria-label',L(ko,eng))
    const plates=cover.querySelector('.plates')
    if(!plates.dataset.ko)plates.dataset.ko=plates.getAttribute('aria-label')
    plates.setAttribute('aria-label',L(plates.dataset.ko,'An AI-generated aerial film in black and white. The view lifts smoothly from an overhead view of roofs to apartment blocks extending to the mountains.'))
    BirthStory(en);LivingStory(en);RenewalStory(en);seoul.translate(en)
    renderMethod()
    playIcon();models.render(en,!reduce);chapter='';size()
    SourceNotes.render(en)
    fitTrack()
  }
  function renderMethod(){
    const mapped=CITY.filter(r=>r[6]!=null&&r[7]!=null), columns=mapped.filter(r=>r[4]>0).length
    const fmt=n=>n.toLocaleString('en-US'), mapCount=fmt(mapped.length), heightCount=fmt(columns), dotCount=fmt(mapped.length-columns)
    const link=(url,name)=>'<a href="'+url+'" target="_blank" rel="noopener">'+name+'</a>'
    const sources=[
      link('https://www.data.go.kr/data/15073271/fileData.do','K-apt'),
      link('https://github.com/APT-Rank/realrankus_241023/tree/237eb628e59587a17ca0a3867e69c66ee600bf69/theme/202612','APT-Rank'),
      link('https://data.seoul.go.kr/dataList/OA-15818/S/1/datasetView.do',L('서울시 공동주택 자료','Seoul open data')),
      link('https://www.openstreetmap.org/copyright','© OpenStreetMap contributors'),
      link('https://www.data.go.kr/data/3073746/fileData.do',L('국토부 공시자료','MOLIT')),
      link('https://ccej.or.kr/posts/Vnt9p3',L('경실련 자료집 17쪽','CCEJ, p. 17')),
      link('https://aptchu.com/apt/11710-6249',L('리센츠','Ricenz')),
      link('https://buildinfo.kr/b/5338a543bc42',L('헬리오시티','Helio City')),
      link('Price-Methods.html#locations',L('위치 확인 방법과 출처','Map methods and sources'))
    ]
    const sections=[
      [L('어떤 아파트를 셌나','Who is counted?'),L('2026년 12월 11일 K-apt 명단의 서울·경기·인천 아파트 8,905개와 주상복합 729개를 합쳤다. 원표 6,058,708가구에 databrew 건설삼국지의 단지별 검수 결과를 반영하면 6,060,758가구다. 수정한 66곳 중 59곳은 2026년 1월 공시자료와 일치했다. 나머지 7곳은 K-apt 관리비 자료와 일치하지만 공시자료로 확인하지 못했다. 규모를 확인하지 못한 4곳은 단지 수에만 포함했다. 실제 거주 인구나 전국 총계로 볼 수 없다.',
      'The 11 December 2026 K-apt register covers 8,905 apartment and 729 mixed-use complexes in Seoul, Gyeonggi and Incheon. The original 6,058,708 registered homes become 6,060,758 after databrew corrections. January 2026 assessment data corroborate 59 of 66 changes. The other seven agree with K-apt maintenance records but lack independent confirmation. Four complexes lack unit counts. Registered homes do not measure occupancy.'),[0]],
      [L('지도에 표시한 단지','Locations'),L(`K-apt 명단 중 ${mapCount}곳의 위치를 확인했다. 단지코드와 주소, 건물 경계 등을 대조했다. 같은 주소에 여러 단지가 있으면 점이 겹칠 수 있다. 공개 지도는 단지 대표점을 약 100m 격자에 맞춰 표시한다. 거리와 중심은 격자에 맞추기 전 좌표로 계산했다.`,
      `We located ${mapCount} registered complexes using site IDs, addresses and building outlines. Markers at shared addresses may overlap. Public map points are snapped to a grid of about 100 m. Distance and centre calculations use unrounded coordinates.`),[0,1,2,3,8]],
      [L('한 점에 몇 가구일까','How many homes are in a dot?'),L('가구 수가 확인된 K-apt 명단의 9,630개 단지를 비교했다. 1,000가구 이상인 단지는 1,559곳이며 등록 가구 수는 2,484,759가구다. 단지 비율은 9,630곳, 가구 비율은 6,060,758가구를 분모로 계산했다. 헬리오시티의 동서 폭은 OSM 주거동 외곽선의 동쪽 끝과 서쪽 끝의 좌표 차이다. 보행 거리는 이와 다르다.',
      'Of the 9,630 K-apt complexes with known unit counts, 1,559 have at least 1,000 homes. These account for 2,484,759 of 6,060,758 registered homes. Helio City’s east–west span is the difference between the outermost OSM footprint coordinates.'),[0,3]],
      [L('연도별 지도','Timeline map'),L(`2026년 12월 11일 기준 K-apt ${mapCount}개 단지를 사용승인 연도 순으로 누적했다. 지도에는 최고층이 확인된 ${heightCount}곳을 기둥으로, 나머지 ${dotCount}곳을 점으로 그렸다. 1976년은 그해까지 승인된 단지를 포함한다. 철거된 단지와 미등록 단지는 빠질 수 있다.`,
      `Figures count the 9,634 complexes on the 11 December 2026 K-apt register by year of approval. Columns indicate maximum floors at ${heightCount} sites and dots mark the other ${dotCount}. The first year includes earlier approvals. Demolished and unregistered sites may be absent.`),[0]],
      [L('영상과 건물 모형','Film and models'),L('오프닝은 Runway로 만든 AI 영상이다. 헬리오시티부터 OpenStreetMap 주거동 외곽선을 사용했다. 세 단지 178개 동의 번호와 가구 수는 2026년 1월 공동주택 공시자료로 대조했다. 동별 평균층은 층수가 있는 29개 동, 65개 동, 83개 동의 평균이다. 헬리오시티 316동은 층수 기록이 없어 윤곽만 그렸다.',
      'The Runway opening is an AI reconstruction. Models from Helio City onward use OpenStreetMap building outlines. Building numbers and unit counts for 178 blocks were checked against January 2026 records. Floor counts cover 29, 65 and 83 blocks. Helio City building 316 appears in outline only.'),[3,4]],
      [L('대지와 동 간격','Land and spacing'),L('가구당 대지는 단지 면적을 가구 수로 나눈 평균이다. 등기상 대지지분과는 다르다. 동 간격은 각 동에서 가장 가까운 주거동까지 외곽선 사이의 최단거리를 구해 중앙값으로 표시했다. 건물이 덮지 않은 땅에는 녹지와 도로, 지상 주차장이 함께 들어간다.',
      'Land per home is the site area divided by the number of homes. Legal ownership shares may differ. Spacing is the median shortest distance to a neighbouring residential footprint. Unbuilt space includes roads and parking as well as landscaping.'),[0,3]],
      [L('열한 층의 차이','Measuring height'),L('현 명단 중 최고층이 확인된 1980년 이후 승인 단지를 10년 단위로 묶었다. 한 단지에 한 표씩 주고 최고층을 정렬한 중앙값이다. 2020년대는 2026년 11월 승인분까지다. 철거된 단지 등이 빠져 당시의 신축 전체를 대표하지 않는다. 입면의 층수만 수치에 비례하고 폭과 창문, 불빛은 연출이다.',
      'Each complex counts once. The median uses verified maximum floor counts, grouped by approval decade from 1980 through November 2026. Demolitions can affect the comparison. Only floor counts are to scale. Façades and lights are illustrative.'),[0]],
      [L('시청에서 얼마나 멀어졌나','Distance from City Hall'),L('서울시청 부근(동경 126.978°, 북위 37.5665°)을 기준으로 각 단지 대표점까지 구면 거리를 구했다. 방향과 거리를 동서·남북 두 축에 옮긴 다음 두 좌표를 각각 평균한 곳이 시기별 중심이다. 각 단지에 같은 무게를 주거나 등록 가구 수만큼 가중했다. 평균거리는 단지별 직선거리의 평균이다. 위치가 있는 단지만 포함했다.',
      'Great-circle distances from a reference point at Seoul City Hall (126.978° E, 37.5665° N). We averaged the east and north components of distance and bearing, with one vote per site or per registered home. The mean distance is computed separately. Only matched sites count.'),[0,1]],
      [L('서른 살이 된 집','Aging in place'),L(`각 해 12월 11일에서 선택한 20·30·40년을 뺀 날까지 사용승인을 받은 단지의 가구 수를 6,060,758로 나눴다. 지도에서 위치를 확인한 ${mapCount}곳, 수치에는 9,634곳을 썼다. 가구 수 미상 4곳은 단지 수만 센다. 미래의 공급과 멸실, 정비사업은 가정에 넣지 않았다. 보정 전 명단을 쓰면 2036년 12월 11일에 30년 이상인 집의 비율은 50.4%, 보정 후에는 50.5%다. 에필로그의 야경은 AI로 재구성했다.`,
      `We divide homes in complexes approved at least 20, 30 or 40 years before each 11 December by 6,060,758. All 9,634 complexes count, including four without unit totals. The map shows ${mapCount} matched sites. The exercise assumes no construction, demolition or redevelopment. At the December 2036 cut-off the 30+ share is 50.4% before unit corrections and 50.5% after them. The closing nightscape is AI-generated.`),[0,1]],
      [L('같은 땅에 놓는 법','Putting sites on equal ground'),L('시범현대 대지면적은 경실련 연구표를 따랐다. 대장 원본과는 대조하지 못했다. 두 송파 단지는 건축물대장 재게시 수치를 사용했다. 대지면적으로 건축면적을 나누면 건폐율, 용적률 산정용 연면적을 나누면 용적률이다. 각각에 100을 곱해 %로 표시한다. 경실련 표의 일부 동 수와 가구 수가 공시자료와 달라 이 항목은 K-apt와 공시자료가 일치하는 값을 썼다. 1만 ㎡당 가구 수는 단지 가구 수에 10,000을 곱하고 대지면적으로 나눈 값이다.',
      'Sibeom Hyundai’s site area comes from CCEJ. We could not check it against the original register. The two Seoul cases use published building register extracts. Coverage divides footprint area by site area. FAR divides qualifying floor area by site area. Homes per hectare equal registered units × 10,000 / land area in m².'),[5,6,7]]
    ]
    el('methods').innerHTML=sections.map(([heading,copy,ids])=>'<details><summary>'+heading+'</summary><p>'+copy+'</p><p>'+ids.map(i=>sources[i]).join(' · ')+'</p></details>').join('')+
      seoul.sources(link)+
      '<details><summary>'+L('기록과 출처','Archives and sources')+'</summary>'+Journal.sources(en,link)+
    '<p>'+L('행정동 경계 · 통계청 SGIS · vuski/admdongkor · 공공누리 1유형','Boundaries · Statistics Korea SGIS · vuski/admdongkor · KOGL 1')+'</p></details>'
  }
  el('reduce').checked=reduce;el('lite').checked=lite
  pref.addEventListener('change',()=>{el('reduce').checked=pref.matches;updatePrefs()})
  function updatePrefs(){
    guide.pauseAll()
    reduce=el('reduce').checked;lite=el('lite').checked
    pause();film.pause();models.render(en,!reduce);size()
  }
  el('reduce').onchange=el('lite').onchange=updatePrefs
  all('.source').forEach(b=>b.onclick=()=>{guide.pauseAll();pause();film.pause();el('method').showModal()})
  el('close').onclick=()=>el('method').close()
  el('method').onclick=e=>{if(e.target===el('method')&&!(e.offsetX>0&&e.offsetX<el('method').clientWidth&&e.offsetY>0&&e.offsetY<el('method').scrollHeight))el('method').close()}
  el('lang').onclick=()=>{
    const entries=all('.br-chapter,#stock,.chapter-spread,#living,#renewal,#outlook-track,#closing,.money-box,#regions,#comparison,#vertical-sequence,#estates,#alley,#plans')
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
    const id=location.hash.slice(1)
    const key=['atlas','mokdong','jgc'].includes(id)?'outline':id
    const dest=locate(key)??(Object.hasOwn(jump,key)?physical(jump[key])*stage.clientHeight:null)
    if(dest!=null){
      if(key==='end')guide.cueEnd()
      film.pause();pause()
      scrollTo({top:dest,behavior:'instant'})
      queue()
    }
  }
  addEventListener('hashchange',atlasLink)
  const guide=GuidedReading({
    stage,film,L,pause,queue,finale:cut.finale,still:()=>reduce||lite,
    seek:key=>Object.hasOwn(jump,key)?physical(jump[key])*stage.clientHeight:locate(key,true)
  })
  translate();film.ready();atlasLink();const initialScroll=scrollY;document.fonts.ready.then(()=>{
    fitTrack()
    const id=location.hash.slice(1)
    if(id&&Math.abs(scrollY-initialScroll)<stage.clientHeight*.3)atlasLink()
    lastState='';queue()
  })
})()
