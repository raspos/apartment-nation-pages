// Normal-flow inserts share the documentary's chapter navigation and media clock.
window.SeoulStory=function(jumpTo){
  const $=id=>document.getElementById(id)
  const stock=SEOUL_STOCK,plans=SEOUL_PLANS,geo=SEOUL_BOUNDS
  const alley=AhyeonStory($('alley'),jumpTo)
  const n=v=>v==null?'—':v.toLocaleString('en-US'),pct=(a,b)=>(100*a/b).toFixed(1)+'%'
  let en=false,metric=1000,district='',group='all',selected=plans.sites.find(s=>s.name==='봉천14')||plans.sites[0]
  const L=(a,b)=>en?b:a
  const key=(no,k,e)=>'<p class="kicker">'+no+'　 /　 '+L(k,e)+'</p>'
  const trail=(id,k,e)=>'<button class="trail" data-jump="'+id+'">'+L(k,e)+' ↓</button>'
  const finish=(src,go)=>'<div class="su-foot"><button type="button" class="su-ref">'+src+' ↗</button>'+go+'</div>'
  const fmt=(x,y)=>[+((x-126.764)*1170+18).toFixed(2),+((37.718-y)*1474+5).toFixed(2)]
  const outlines=Object.entries(geo).map(([ko,[center,rings]])=>({
    ko,center:fmt(...center),d:rings.map(r=>'M'+r.map(p=>fmt(...p).join(',')).join('L')+'Z').join('')
  }))
  const svg=(children,label)=>'<svg viewBox="0 0 585 462" class="su-map" role="img" aria-label="'+label+'">'+children+'</svg>'
  function atlas(districtFill,over=''){
    const shapes=outlines.map(({ko,d})=>'<path d="'+d+'" fill="'+districtFill(ko)+'" data-gu="'+ko+'"/>').join('')
    return shapes+over
  }
  function method(id){
    $('source').click()
    const detail=$('su-method-'+id)
    if(detail){detail.open=true;detail.scrollIntoView({block:'nearest'})}
  }
  const districts=stock.districts
  const latest=rows=>rows[rows.length-1]
  const share=row=>row.apt/row.total
  const seoul=CITY.filter(r=>r[8].startsWith('서울 ')&&r[3]>0)
  const decades=[1970,1980,1990,2000,2010,2020].map(year=>{
    const homes=seoul.filter(r=>Math.floor(+r[2].slice(0,4)/10)*10===year).map(r=>r[3]).sort((a,b)=>a-b)
    const sum=xs=>xs.reduce((v,h)=>v+h,0)
    const large=homes.filter(h=>h>=3000)
    return {year,count:homes.length,thousand:homes.filter(h=>h>=1000).length,large:large.length,
      total:sum(homes),units:sum(large),median:(homes[Math.floor(homes.length/2)]+homes[Math.floor((homes.length-1)/2)])/2}
  })
  function housing(){
    let section=$('stock')
    if(!section){
      section=document.createElement('section')
      section.id='stock';section.className='su-spread'
      $('birth').append(section)
    }
    const start=stock.history[0],last=latest(stock.history)
    const a=stock.census[0],b=latest(stock.census)
    const sorted=districts.slice().sort((a,b)=>share(latest(b.rows))-share(latest(a.rows)))
    const high=sorted[0]
    if(!district)district='도봉구'
    const name=d=>en?d.en:d.ko
    const p=r=>pct(r.apt,r.total)
    const span=high.rows[0].year+'–'+latest(high.rows).year
    const color=row=>{const t=Math.max(0,Math.min(1,(share(row)-.15)/.7))
      return 'rgb('+[31+210*t,66+126*t,88+52*t].map(Math.round).join(',')+')'}
    const byGu=Object.fromEntries(districts.map(d=>[d.ko,d]))
    section.innerHTML=`<div class="su-copy">${key('02','팽창　 /　 서울','EXPANSION　 /　 SEOUL')}
      <h2>${L('아파트가 늘고도 <br>비중이 줄어든 네 곳','More apartments, <br>a smaller share')}</h2>
      <p>${L('서울 전체로 보면 아파트 비중은 '+start.year+'년 '+p(start)+', '+last.year+'년 '+p(last)+', '+b.year+'년 '+p(b)+'로 커졌다.','Across Seoul, apartments accounted for '+p(start)+' of homes in '+start.year+', '+p(last)+' in '+last.year+' and '+p(b)+' in '+b.year+'.')}</p>
      <p>${L(a.year+'~'+b.year+'년 서울 25개 구 모두 아파트와 다세대주택이 늘고 단독주택은 줄었다.','Between '+a.year+' and '+b.year+', all 25 districts gained apartments and homes in small, low-rise blocks. All 25 lost detached houses.')}</p>
      <p class="su-insight">${L('도봉·금천·강서·구로에선 아파트 비중이 낮아졌다. 도봉구에서 아파트가 2,010채 늘 때 다세대주택은 6,797채 늘었다.','The apartment share fell in Dobong, Geumcheon, Gangseo and Guro. Dobong gained 2,010 apartments and 6,797 homes in low-rise blocks.')}</p></div>
      <div class="su-graphic"><div class="su-head"><span>${L('아파트 비중','Apartments')} (%)</span><div class="su-switch"><button data-year="first">2015</button><button data-year="last">2025</button></div>
      <select aria-label="${L('서울 자치구','Seoul district')}">${sorted.map(d=>'<option value="'+d.ko+'">'+name(d)+'</option>').join('')}</select></div>
      ${svg(atlas(()=> '#20323f')+outlines.map(({ko,center:[x,y]})=>{
        if(!byGu[ko])return ''
        return '<text data-gu="'+ko+'" x="'+x+'" y="'+y+'" dy=".32em"></text>'
      }).join(''),L('서울 자치구별 아파트 비중, 퍼센트','Apartment share by district, percent'))}
      <div class="su-result" aria-live="polite"></div></div>
      ${finish(L('서울시 · 주택 유형별 통계','Seoul housing statistics'),trail('time','50년 동안 자라난 도시','Fifty years of growth'))}`
    const pick=section.querySelector('select')
    function paint(period){
      section.querySelectorAll('[data-year]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.year===period)))
      section.querySelectorAll('[data-gu]').forEach(shape=>{
        const d=byGu[shape.dataset.gu],row=period==='first'?d.rows[0]:latest(d.rows)
        if(shape.tagName==='path')shape.setAttribute('fill',color(row))
        else{
          shape.setAttribute('fill',share(row)>.49?'#091723':'#eef8ff')
          shape.textContent=(100*share(row)).toFixed(0)
        }
      })
    }
    section.querySelectorAll('[data-year]').forEach(b=>b.onclick=()=>paint(b.dataset.year))
    paint('last')
    function select(ko){
      const d=byGu[ko]
      if(!d)return
      district=pick.value=ko
      const first=d.rows[0],last=latest(d.rows)
      section.querySelectorAll('path[data-gu]').forEach(e=>e.classList.toggle('selected',e.dataset.gu===ko))
      section.querySelector('.su-result').innerHTML='<span>'+name(d)+'　'+span+'</span><strong>'+p(first)+' → '+p(last)+'</strong>'
    }
    pick.onchange=()=>select(pick.value)
    section.querySelector('svg').onclick=e=>select(e.target.dataset.gu)
    section.querySelector('.su-ref').onclick=()=>method('stock')
    select(district)
  }
  function estates(){
    const section=$('estates'),recent=latest(decades)
    const coverage=PARCELS.coverage.toFixed(1)+'%'
    $('seoul-land').innerHTML='<p>'+L('서울 아파트 건축물대장 '+n(PARCELS.n)+'건에서 건물이 덮은 땅은 전체 대지의 <strong>'+coverage+'</strong>였다. 남은 땅을 도로와 주차장, 놀이터와 녹지가 나눠 쓴다.',
      'Buildings cover <strong>'+coverage+'</strong> of the land in a sample of '+n(PARCELS.n)+' Seoul apartment records. Roads, parking, playgrounds and gardens share the rest.')+'</p><button class="su-ref">'+L('서울시 건축물대장과 대지면적','Seoul building records and land area')+' ↗</button>'

    $('seoul-land').querySelector('button').onclick=()=>method('land')
    section.innerHTML=`<div class="su-copy">${key('03','밀도　 /　 서울','DENSITY　 /　 SEOUL')}
    <h2>${L('다시 늘어난 대단지 비중','A return to <br>larger complexes')}</h2>
    <p>${L('서울에 남은 1980년대 아파트 단지 중 1,000가구 이상은 23.4%다. 2000년대에 지은 단지에선 8.3%, 2020년 이후 지은 단지에선 22.3%다.','Of Seoul’s surviving complexes from the 1980s, 23.4% have at least 1,000 homes. The share fell to 8.3% for those built in the 2000s and rose to 22.3% for those built since 2020.')}</p>
    <p class="su-insight">${L('2020년 이후 지은 '+n(recent.count)+'곳 중 3,000가구 이상은 '+recent.large+'곳. 이 아홉 단지에 같은 시기 서울 아파트 가구의 '+pct(recent.units,recent.total)+'가 모여 있다.','Just '+recent.large+' of the '+recent.count+' complexes built since 2020 have at least 3,000 homes. Those nine alone account for '+pct(recent.units,recent.total)+' of Seoul’s apartments from this period.')}</p>
    </div><div class="su-graphic"><div class="su-switch">${[1000,3000].map(v=>'<button data-threshold="'+v+'">'+n(v)+L('가구 이상','+ homes')+'</button>').join('')}</div>
    <div class="su-bars" aria-live="polite"></div>
    <div class="su-small">${L('서울 · 사용승인 시기별 단지 수와 비중','Seoul · Complexes by approval period')}</div></div>
    ${finish(L('K-apt · 2026년 12월','K-apt · Dec 2026'),trail('alley','사라지는 골목','Vanishing alleys'))}`
    function bars(){
      const count=d=>metric===1000?d.thousand:d.large
      const max=Math.max(...decades.map(d=>count(d)/d.count))
      section.querySelectorAll('[data-threshold]').forEach(b=>{
        b.setAttribute('aria-pressed',String(+b.dataset.threshold===metric))
        b.onclick=()=>{metric=+b.dataset.threshold;bars()}
      })
      section.querySelector('.su-bars').innerHTML=decades.map(d=>
        '<div><span>'+(d.year===2020?'2020–26':d.year+L('년대','s'))+'</span><div><i style="width:'+100*count(d)/d.count/max+'%"></i></div><small>'+count(d)+' / '+n(d.count)+'</small><b>'+pct(count(d),d.count)+'</b></div>').join('')
    }
    section.querySelector('.su-ref').onclick=()=>method('estates')
    bars()
  }
  function future(){
    const section=$('plans'),labels={all:L('전체','All'),candidate:L('후보지','Candidates'),early:L('인가 전','Pre-approval'),approved:L('인가 이후','Approved')}
    const colors={candidate:'#92a7b3',early:'#89dce6',approved:'#ffbb78'}
    const {approved}=plans.summary
    const breaks=plans.sites.filter(s=>s.group==='approved'&&s.kind==='재개발')
    const stages=Object.keys(labels)
    section.innerHTML=`<div class="su-copy">${key('07','노화　 /　 서울','AGING　 /　 SEOUL')}
      <h2>${L('다시 짓는 서울','Rebuilding Seoul')}</h2>
      <p>${L('가락동에선 아파트를 헐었다. 아현동에선 골목을 따라 늘어선 집들을 헐었다. 두 곳에 들어선 건 모두 아파트였다.','In Garak, apartment blocks came down. In Ahyeon, it was houses along narrow lanes. Both sites became apartment complexes.')}</p>
      <p>${L('사업시행인가를 받은 '+approved.count+'곳 중 재개발은 '+breaks.length+'곳, 재건축은 '+(approved.count-breaks.length)+'곳이다. 기존 주택을 대체할 물량까지 합쳐 '+n(approved.units)+'가구를 짓는 계획이다.','The '+approved.count+' approved projects include '+breaks.length+' redevelopment and '+(approved.count-breaks.length)+' reconstruction sites. They would contain '+n(approved.units)+' homes, including replacements.')}</p>
      <p class="su-insight">${L('집을 늘리면서 이웃을 만나던 골목과 가게도 남길 수 있을까.','Can Seoul add homes and keep the lanes and shops where neighbours meet?')}</p>
      </div><div class="su-graphic">
      <div class="su-switch">${stages.map(k=>'<button data-plan="'+k+'">'+(k==='all'?'':'<i style="background:'+colors[k]+'"></i>')+labels[k]+' '+(k==='all'?plans.sites.length:plans.summary[k].count)+'</button>').join('')}</div>
      ${svg(atlas(()=> '#183243'),L('서울의 정비사업 추진 단계','Housing renewal projects in Seoul'))}
      <div class="su-head"><select aria-label="${L('정비사업 구역','Project')}"></select><span class="su-phase"></span></div>
      <div class="su-small" aria-live="polite"></div></div>
      ${finish(L('서울플랜+ · 2026년 10월','Seoul Plan+ · Oct 2026'),trail('people','다음 세대의 도시','The next city'))}`
    const map=section.querySelector('svg'),field=section.querySelector('select')
    const buttons=section.querySelectorAll('[data-plan]')
    const status=section.querySelector('.su-phase'),note=section.querySelector('.su-small')
    const ns='http://www.w3.org/2000/svg'
    function choose(s){
      selected=s;field.value=String(plans.sites.indexOf(s))
      const id=field.value
      const selectedDot=map.querySelector('[data-site="'+id+'"]')
      map.querySelector('.su-ring')?.remove()
      if(selectedDot){
        const ring=document.createElementNS(ns,'circle')
        ring.setAttribute('cx',selectedDot.getAttribute('cx'));ring.setAttribute('cy',selectedDot.getAttribute('cy'))
        ring.setAttribute('class','su-ring');ring.setAttribute('r',10);map.append(ring)
      }
      status.textContent=en?s.stageEn:s.stage
      status.style.color=colors[s.group]
      const kind=L(s.kind,s.kind==='재개발'?'Redevelopment':'Reconstruction')
      note.textContent=kind+' · '+(s.units?L('계획 '+n(s.units)+'가구 · 기존 주택 대체분 포함',n(s.units)+' planned homes including replacements'):L('계획 가구 수 미공개','Planned unit count unavailable'))
    }
    function plot(k){
      group=k;buttons.forEach(b=>b.setAttribute('aria-pressed',String(k===b.dataset.plan)))
      map.querySelectorAll('circle').forEach(c=>c.remove())
      const subset=plans.sites.filter(s=>k==='all'||s.group===k)
      const chosen=subset.includes(selected)?selected:subset[0]
      field.replaceChildren()
      for(const s of subset){
        const i=plans.sites.indexOf(s),[x,y]=fmt(s.lon,s.lat)
        const dot=document.createElementNS(ns,'circle')
        dot.setAttribute('cx',x);dot.setAttribute('cy',y);dot.setAttribute('r',k==='all'?3.8:5)
        dot.setAttribute('fill',colors[s.group]);dot.dataset.site=i;map.append(dot)
        field.add(new Option(s.district+' · '+s.name,String(i)))
      }
      choose(chosen)
    }
    field.onchange=()=>choose(plans.sites[+field.value])
    map.onclick=e=>{
      const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(map.getScreenCTM().inverse())
      let distance=16,near
      for(const dot of map.querySelectorAll('[data-site]')){
        const d=Math.hypot(dot.cx.baseVal.value-p.x,dot.cy.baseVal.value-p.y)
        if(d<distance){near=dot;distance=d}
      }
      if(near)choose(plans.sites[near.dataset.site])
    }
    buttons.forEach(b=>b.onclick=()=>plot(b.dataset.plan))
    section.querySelector('.su-ref').onclick=()=>method('plans')
    plot(group)
  }
  function sources(link){
    const table=(head,rows)=>'<div class="su-scroll" tabindex="0"><table><thead><tr>'+head.map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((x,i)=>i?'<td>'+x+'</td>':'<th scope="row">'+x+'</th>').join('')+'</tr>').join('')+'</tbody></table></div>'
    const group=(id,title,body)=>'<details id="su-method-'+id+'"><summary>'+title+'</summary>'+body+'</details>'
    const counts=(rows,dagagu=false)=>{
      const types=['detached',...(dagagu?['dagagu']:[]),'apt','row','multi','other']
      const label=L(['단독','다가구','아파트','연립','다세대','기타'],['Detached','Multi-household','Apartment','Row','Low-rise','Other'])
      if(!dagagu)label.splice(1,1)
      return table([L('연도','Year'),L('전체','Total'),...label],rows.map(r=>[r.year,n(r.total),...types.map(k=>r[k]==null?'—':n(r[k])+'<br>'+pct(r[k],r.total))]))
    }
    const boundaries=link('https://sgis.kostat.go.kr','통계청 SGIS · 공공누리 제1유형')+' · '+link('https://github.com/vuski/admdongkor','vuski/admdongkor')+' · '+link('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')+' · '+L('2026.10 경계 단순화','Boundaries simplified, Oct 2026')
    return group('stock',L('서울의 주택 유형과 자치구','Seoul’s housing stock by type and district'),
      '<p>'+L('주택총조사 · 호, 구성비. 단독에 다가구를 포함해 한 동을 한 채로 센다. 2015년 등록센서스로 조사 방식이 바뀌었다.','Housing census · dwellings and shares. Multi-household houses count as one dwelling each. Register-based enumeration began in 2015.')+'</p>'+
      counts(stock.history)+counts(stock.census)+
      '<p>'+L('주택보급률 통계 · 다가구를 독립된 거처별로 세며 단독에서 분리했다. 위 표와 분모가 다르다.','Housing supply statistics count separate dwellings within multi-household houses. These totals differ from the census.')+'</p>'+counts(stock.city,true)+
      '<p>'+L('구별 아파트 수와 비중 · 주택총조사','Apartment counts and shares · housing census')+'</p>'+
      table([L('자치구','District'),...districts[0].rows.map(r=>r.year)],districts.map(d=>[L(d.ko,d.en),...d.rows.map(r=>n(r.apt)+'<br>'+pct(r.apt,r.total))]))+
      '<p>'+stock.sources.map(s=>link(s.url,L(s.ko,s.en)||s.name)).join(' · ')+'</p><p>'+boundaries+'</p>')+
      group('estates',L('서울의 단지 규모와 땅','Complex size and land in Seoul'),
      '<p>'+L('2026년 12월 11일 K-apt에 남은 서울 아파트와 주상복합 중 가구 수를 아는 단지를 사용승인 시기로 나눴다. 단지별 규모는 현재 등록 가구 수다. 이미 사라진 단지는 집계에 없다.','Seoul apartments and mixed-use complexes still registered with K-apt on 11 December 2026 with known unit counts. Cohorts use approval year and current size. Demolished estates are absent.')+'</p>'+
      table(L(['승인 연대','단지','가구 수 중앙값','1천 가구 이상','3천 가구 이상'],['Decade','Sites','Median homes','1,000+','3,000+']),decades.map(d=>[d.year,n(d.count),n(d.median),d.thousand+' · '+pct(d.thousand,d.count),d.large+' · '+pct(d.large,d.count)]))+
      '<p>'+L('3천 가구 이상 단지의 가구 비중은 2020년 이후 승인된 '+n(latest(decades).total)+'가구 중 '+n(latest(decades).units)+'가구다.','Since 2020, '+n(latest(decades).units)+' of '+n(latest(decades).total)+' homes are in complexes of at least 3,000 homes.')+'</p>')+
      group('land',L('아파트가 차지하는 땅','Apartment land in Seoul'),landNote(link))+
      group('alley',L('아현3구역의 전과 후','Before and after in Ahyeon'),alley.sources(link))+
      group('plans',L('서울의 정비사업 지도','Seoul’s renewal map'),
      '<p>'+L('서울플랜+ 구역도(2026.9.10)와 사업 현황(10.13)을 연결했다. 신속통합기획 후보와 기획 완료는 후보지, 구역지정부터 건축심의까지는 인가 전, 사업시행인가·관리처분계획인가·착공은 인가 이후로 나눴다. 공개 시점의 분류이며 사업 완료를 보장하지 않는다.','Seoul Plan+ project boundaries from 10 September 2026 and records from 13 October. Candidates include fast-track planning sites. Approved includes implementation approval, disposition approval and construction. Stages refer to this release. Completion is uncertain.')+'</p>'+
      '<p>'+L('지도에 표시한 사업시행인가 이후 구역의 계획 공급 세대수를 더했다. 기존 집을 대체하는 물량도 포함한다. 인가 전이나 후보지를 합산하지 않았다.','We sum planned homes at or beyond implementation approval. The total includes replacements and excludes earlier proposals.')+'</p>'+
      '<p>'+plans.sources.map(s=>link(s.url,s.name)).join(' · ')+'</p><p>'+boundaries+'</p>')
  }
  function landNote(link){
    const {n:count,land,footprint,zoning,coverage,sources}=PARCELS
    const km=a=>(a/1e6).toFixed(2)+'㎢'
    return '<p>'+L('서울 25개 구의 아파트 용도 총괄표제부 1,571건 중 주소·면적·건폐율을 대조할 수 있는 '+n(count)+'건을 골랐다. 대표 지번이 겹치는 대장은 제외했다. 건축면적 합계 '+km(footprint)+'를 대지면적 합계 '+km(land)+'로 나누면 '+coverage.toFixed(1)+'%다.',
      'Of 1,571 apartment records, '+n(count)+' had verifiable addresses and consistent area and coverage data. Repeated primary lot numbers were excluded. Combined footprints of '+km(footprint)+' divided by '+km(land)+' of sites give '+coverage.toFixed(1)+'%.')+'</p>'+
      '<p>'+L('표본의 대지를 합치면 서울 도시지역 전체('+km(zoning.total)+')의 '+pct(land,zoning.total)+', 주거지역('+km(zoning.residential)+')의 '+pct(land,zoning.residential)+'에 맞먹는 넓이다. 단지별 필지 경계가 없어 주거지역 안에서 아파트가 차지하는 실제 비율은 알 수 없다.',
      'The sample covers an area equivalent to '+pct(land,zoning.total)+' of Seoul’s entire urban zone ('+km(zoning.total)+') or '+pct(land,zoning.residential)+' of its residential zones ('+km(zoning.residential)+'). Without parcel boundaries the actual share inside residential zones is unknown.')+'</p>'+
      '<p>'+sources.map(s=>link(s.url,s.name)+' · '+s.date).join('<br>')+'</p>'
  }
  function translate(english){
    en=english;housing();estates();future();alley.translate(en,()=>method('alley'))
  }
  return {translate,sources,draw:alley.draw}
}
