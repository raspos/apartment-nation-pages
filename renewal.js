// The opening returns here. Only the completed estate has verified building rings.
window.RENEWAL_SOURCES=[
  ['인천연구원 2022 · 연수구 표 3-3','https://www.ii.re.kr/storage/report/BB0000028274.pdf#page=100'],
  ['인천연구원 2022 · 가락시영과 헬리오시티 108~110쪽','https://www.ii.re.kr/storage/report/BB0000028274.pdf#page=128'],
  ['가락시영 기존 용적률 · 경향신문 2006.5.24','https://www.khan.co.kr/article/200605242248321'],
  ['서울시 가락시영 사업개요','https://cleanup.seoul.go.kr/cafe/mastr-cleanup-bsnsSumry/execute.do?cafeId=710100002010L63&div=sumry&stepSeCode=103'],
  ['서울시 정비사업 추진현황 · 2026.6','https://data.seoul.go.kr/dataList/OA-22856/S/1/datasetView.do'],
  ['국토교통부 실거래가','https://rt.molit.go.kr/pt/xls/xls.do'],
  ['OpenStreetMap','https://www.openstreetmap.org/copyright']
]
window.RenewalStory=(function(){
  let observer
  return function(en){
    const target=document.getElementById('renewal')
    const {garak:g,points,area,yeonsu,mok}=window.RENEWAL_DATA
    const L=(ko,eng)=>en?eng:ko
    const num=v=>v.toLocaleString('en-US')
    const money=v=>en?'₩'+(v/100000)+'bn':+(v/10000).toFixed(3)+'억'
    const source=(id,label)=>'<a target="_blank" rel="noopener" href="'+RENEWAL_SOURCES[id][1]+'">'+label+' ↗</a>'
    const net=g.current-g.old
    const birth=L('1982년 서울시는 철거로 살 곳을 잃은 사람들을 위해 송파구에 가락시영아파트 6,600가구를 지었다. 2000년 안전진단을 통과하고 2003년 조합이 설립됐다. 2015년에야 공사가 시작됐다.',
      'In 1982 Seoul built 6,600 homes in Garak for people displaced by demolition. A safety assessment in 2000 cleared the way for rebuilding. An owners’ association formed in 2003. Construction began in 2015.')
    const now=L('안전진단에서 18년이 지난 2018년 12월, 그 자리에 첫 장면의 헬리오시티가 들어섰다. 용적률은 약 80%에서 285.98%로 올랐다. 새로 지은 9,510가구에서 사라진 집을 빼면 <b>2,910가구</b>가 늘었다.',
      'Helio City, the estate in our opening, was completed in December 2018, 18 years after the assessment. The floor area ratio rose from about 80% to 285.98%. Replacing 6,600 homes with 9,510 added <b>2,910</b> to the stock.')
    const links=L([ '인천연구원 표 3-3','인천연구원','경향신문','서울시','정비사업 원표','국토부 실거래가','© OpenStreetMap 기여자'],['Incheon Institute, table 3-3','Incheon Institute','Kyunghyang','Seoul','Project records','MOLIT','© OpenStreetMap contributors'])
    const foot=ids=>ids.map(i=>source(i,links[i])).join('　')
    const regionNote=L('같은 연수구 안에서도 2000년 이전에 지은 아파트의 평균 용적률은 동춘동 140.0%, 선학동 310.6%로 두 배 넘게 벌어졌다. 같은 상한을 적용하면 이미 많이 지은 곳일수록 연면적을 더 늘릴 여지가 작다.',
      'In Yeonsu, Incheon, the mean floor area ratio for older estates in Seonhak was more than twice that of Dongchun. With the same ceiling, a higher starting ratio leaves less room to add floor space.')
    const additional=L('용적률을 얼마나 더 받을 수 있는지, 추가로 지을 집이 얼마나 팔릴지, 공사비는 얼마일지에 따라 주민의 부담은 달라진다. 집을 고쳐 쓰는 선택에 드는 비용도 함께 따져야 한다.',
      'What residents must pay depends on local zoning, construction costs and the market for additional homes. Repairs and renovations also have a cost.')
    const phase=L('서울 목동 3단지와 6단지는 1986년 가을 한 달 간격으로 사용승인을 받았다. 2026년 6월 말 서울시 자료에서 3단지는 추진위원회, 6단지는 건축심의 단계였다.',
      'Two Seoul estates, Mokdong 3 and 6, received approval a month apart in 1986. In June 2026, No. 3 was at the steering committee stage and No. 6 at architectural review.')
    const hist=points.map(([y,n,v,f])=>'<tr><th scope="row">'+y+'</th><td>'+n+'</td><td>'+money(v)+'</td><td>'+f+'</td></tr>').join('')
    target.innerHTML=`
    <article class="rn-garak">
      <div class="rn-copy">
        <p class="kicker">${L('07　 /　 다시 짓는다는 것','07　 /　 REBUILDING')}</p>
        <h2>${L('9,510가구를 지어 <br>2,910가구가 늘었다','9,510 built. <br>2,910 added.')}</h2>
        <p>${birth}</p><p>${now}</p>
        <p class="rn-meta">${foot([1,2,3])}</p>
      </div>
      <figure class="rn-site">
        <canvas role="img" aria-label="${L('헬리오시티 84개 주거동. 높이가 누락된 316동은 외곽선으로 표시했다.','Helio City, 84 residential buildings. Missing height for building 316, shown in outline.')}"></canvas>
        <figcaption>${L('서울 송파구 헬리오시티 · 84개 동 · 가구당 대지 ','Helio City, Seoul · 84 buildings · Land per home ')}${(g.land/g.current).toFixed(1)}㎡</figcaption>
        <div class="rn-units" aria-hidden="true"><i style="width:${100*g.old/g.current}%"></i><i></i></div>
        <div class="rn-key"><span>${L('기존 가구 수','Replaced')}　${num(g.old)}</span><b>${L('순증','Net gain')}　+${num(net)}</b></div>
        <p class="rn-meta">${L('건물 윤곽과 높이 기준 · 316동은 높이 미상 · 조명은 연출','Mapped footprints and heights. Height missing for No. 316. Lighting illustrated.')}　${foot([6])}</p>
        <details>
          <summary>${L('입주 뒤 전용 '+area+'㎡ 실거래 추적','After the rebuild · '+area+' m²')}</summary>
          <p>${L('2021년 21억 2천만 원이던 거래 중앙값은 2023년 18억 9천만 원으로 낮아졌다가 2026년 28억 2천만 원까지 올랐다. 모두 재건축이 끝난 뒤의 계약이다. 이 차이로 재건축 이익을 계산할 수 없다.',
          'The median fell from ₩2.12bn in 2021 to ₩1.89bn in 2023, then rose to ₩2.82bn in 2026. All sales occurred after the rebuild, so they cannot measure the return on reconstruction.')}</p>
          <table><thead><tr><th>${L('1~10월','Jan–Oct')}</th><th>${L('계약 수','Sales')}</th><th>${L('중앙값(원)','Median')}</th><th>${L('층 중앙값','Median floor')}</th></tr></thead>
          <tbody>${hist}</tbody></table>
          <p class="rn-meta">${L('서울 트래커 · 해제 표시 제외. 각 해 84㎡대에서 최소 거래 건수가 가장 많은 동일 전용면적을 골랐다.','Seoul tracker, excluding cancellations. The exact size with the largest minimum annual count among 84–85 m² homes.')}　${foot([5])}</p>
        </details>
      </figure>
    </article>
    <article class="rn-incheon">
      <div class="rn-copy">
        <p class="kicker">${L('07　 /　 같은 나이, 다른 조건','07　 /　 THE STARTING POINT')}</p>
        <h2>${L('같은 구에서도 <br>두 배 넘게 벌어진다','Two very different <br>starting points')}</h2>
        <p>${regionNote}</p><p>${additional}</p>
        <p class="rn-meta">${foot([0])}</p>
      </div>
      <figure class="rn-district">
        <figcaption>${L('인천 연수구 · 동별 노후 단지의 평균 용적률','Yeonsu, Incheon · Mean floor area ratio of older estates')}</figcaption>
        <div class="rn-far">${yeonsu.map(([ko,eng,n,v])=>'<div><span>'+L(ko,eng)+' <small>('+n+')</small></span><i aria-hidden="true" style="width:'+v/325*100+'%"></i><b>'+v.toFixed(1)+'%</b></div>').join('')}</div>
        <p class="rn-meta">${L('괄호는 단지 수 · 인천연구원 2022년 연구. 2000년대 이후 조성되거나 주요 자료가 없는 단지는 제외했다. 실제 적용되는 용적률 상한은 필지별로 다르다.',
          'Site counts in brackets. The 2022 study excluded estates built from 2000 onwards and sites with missing inputs. Zoning limits vary by parcel.')}</p>
        <p class="rn-aside">${phase}</p>
        <p class="rn-meta">${foot([4])}</p>
      </figure>
      <footer><a href="Price-Methods.html#renewal" target="_blank" rel="noopener">${L('연식과 정비사업을 구분한 기준','Age and redevelopment methods')} ↗</a><button type="button">${L('다음 세대의 도시 ↓','The next city ↓')}</button></footer>
    </article>`
    target.querySelector('footer button').onclick=()=>{location.hash='people'}
    const canvas=target.querySelector('canvas'),blocks=FOOTPRINTS.A10025850
    if(observer)observer.disconnect()
    function paint(){
      const w=canvas.clientWidth,h=canvas.clientHeight
      if(!w||!h)return
      const d=Math.min(2.2,Math.max(1.45,window.devicePixelRatio||1),2600/w)
      canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
      const c=canvas.getContext('2d')
      c.scale(d,d)
      const theta=.47,pitch=.65
      const x=[],y=[]
      for(const b of blocks)for(const [e,n] of b.points){
        x.push(e*Math.cos(theta)+n*Math.sin(theta))
        const yy=(e*Math.sin(theta)-n*Math.cos(theta))*Math.sin(pitch)
        y.push(yy,yy-(b.height||0)*Math.cos(pitch))
      }
      const left=Math.min(...x),right=Math.max(...x),top=Math.min(...y),bottom=Math.max(...y)
      const scale=.91*Math.min(w/(right-left),h/(bottom-top))
      Architecture.opening(c,blocks,w,h,{x:w/2-(left+right)/2*scale,y:h/2-(top+bottom)/2*scale,theta,pitch,scale,detail:2},.77)
    }
    observer=new ResizeObserver(paint)
    observer.observe(canvas)
    paint()
  }
})()
