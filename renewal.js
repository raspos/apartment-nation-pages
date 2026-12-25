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
    const birth=L('첫 장면의 헬리오시티 자리엔 가락시영아파트 6,600채가 있었다. 1982년 서울시가 철거로 집을 잃은 사람들을 위해 지은 집이다.',
      'Helio City, the complex in the opening scene, replaced 6,600 apartments in Garak. Seoul built them in 1982 for families who had lost their homes to demolition.')
    const now=L('2000년 재건축 안전진단을 통과한 뒤 착공까지 15년이 걸렸다. 2018년 12월 헬리오시티가 들어서면서 용적률은 약 80%에서 285.98%로 올랐다.',
      'Fifteen years passed between the safety review in 2000 and the start of construction. When Helio City opened in December 2018, the floor area ratio had risen from about 80% to 285.98%.')
    const links=L(['인천연구원 2022 · 표 3-3','인천연구원','경향신문','서울시','정비사업 원표','국토부 실거래가','© OpenStreetMap 기여자'],['Incheon Institute, 2022, table 3-3','Incheon Institute','Kyunghyang','Seoul','Project records','MOLIT','© OpenStreetMap contributors'])
    const foot=ids=>ids.map(i=>source(i,links[i])).join('　')
    const regionNote=L('인천 연수구의 두 동네. 2000년 전에 지은 아파트의 평균 용적률은 선학동이 동춘동의 두 배를 넘는다. 상한이 같다면 선학동에선 집을 더 지을 여지가 작다.',
      'In Yeonsu, Incheon, the average floor area ratio for pre-2000 complexes in Seonhak is more than twice that in Dongchun. The same cap would leave less room to build in Seonhak.')
    const additional=L('집을 더 지어 분양하면 그 수입으로 공사비 일부를 댄다. 몇 채를 더 지어 얼마에 팔 수 있느냐에 따라 주민 분담금도 달라진다.',
      'Selling the extra apartments helps pay for construction. How much owners contribute depends in part on how many extra homes can be built and what they sell for.')
    const phase=L('서울 목동 3단지와 6단지는 1986년 가을 한 달 차이로 사용승인을 받았다. 2026년 6월, 3단지는 재건축 추진위원회 단계에, 6단지는 건축심의 단계에 있었다.',
      'Seoul cleared Mokdong 3 and 6 for occupancy a month apart in autumn 1986. By June 2026, No. 3 had a rebuilding committee and No. 6 had reached architectural review.')
    const hist=points.map(([y,n,v,f])=>'<tr><th scope="row">'+y+'</th><td>'+n+'</td><td>'+money(v)+'</td><td>'+f+'</td></tr>').join('')
    target.innerHTML=`
    <article class="rn-garak">
      <div class="rn-copy">
        <p class="kicker">${L('07　 /　 다시 짓는다는 것','07　 /　 REBUILDING')}</p>
        <h2>${L('9,510채를 짓고 <br>늘어난 집은 2,910채','9,510 built. <br>2,910 added.')}</h2>
        <p>${birth}</p><p>${now}</p>
        <p class="rn-meta">${foot([1,2,3])}<br>${foot([6])}<br>${foot([5])} · ${L('서울 아파트 트래커 · 해제 거래 제외','Seoul Apartment Tracker · Cancellations excluded')}</p>
      </div>
      <figure class="rn-site">
        <canvas role="img" aria-label="${L('헬리오시티 84개 주거동. 높이가 누락된 316동은 외곽선으로 표시했다.','Helio City, 84 residential buildings. Missing height for building 316, shown in outline.')}"></canvas>
        <figcaption>${L('서울 송파구 헬리오시티 · 84개 동 · 가구당 대지 ','Helio City, Seoul · 84 buildings · Land per home ')}${(g.land/g.current).toFixed(1)}㎡</figcaption>
        <div class="rn-units" aria-hidden="true"><i style="width:${100*g.old/g.current}%"></i><i></i></div>
        <div class="rn-key"><span>${L('기존 가구 수','Replaced')}　${num(g.old)}</span><b>${L('순증','Net gain')}　+${num(net)}</b></div>
        <p class="rn-meta">${L('조명은 연출','Illustrative lighting')}</p>
        <details>
          <summary>${L('재건축 뒤 실거래가 · 전용 '+area+'㎡','Sales after rebuilding · '+area+' m²')}</summary>
          <p>${L('거래 중앙값은 2021년 21억 2천만 원에서 2023년 18억 9천만 원으로 떨어졌다가 2026년 28억 2천만 원으로 올랐다.',
          'The median price fell from ₩2.12bn in 2021 to ₩1.89bn in 2023, then rose to ₩2.82bn in 2026.')}</p>
          <table><thead><tr><th>${L('1~10월','Jan–Oct')}</th><th>${L('계약 수','Sales')}</th><th>${L('중앙값(원)','Median')}</th><th>${L('층 중앙값','Median floor')}</th></tr></thead>
          <tbody>${hist}</tbody></table>
        </details>
      </figure>
    </article>
    <article class="rn-incheon">
      <div class="rn-copy">
        <p class="kicker">${L('07　 /　 같은 나이, 다른 조건','07　 /　 THE STARTING POINT')}</p>
        <h2>${L('동춘동 140% <br>선학동 310.6%','Dongchun 140% <br>Seonhak 310.6%')}</h2>
        <p>${regionNote}</p><p>${additional}</p>
        <p class="rn-meta">${foot([0])}</p>
      </div>
      <figure class="rn-district">
        <figcaption>${L('인천 연수구 · 동별 노후 단지의 평균 용적률','Yeonsu, Incheon · Mean floor area ratio of older estates')}</figcaption>
        <div class="rn-far">${yeonsu.map(([ko,eng,n,v])=>'<div><span>'+L(ko,eng)+' <small>('+n+')</small></span><i aria-hidden="true" style="width:'+v/325*100+'%"></i><b>'+v.toFixed(1)+'%</b></div>').join('')}</div>
        <p class="rn-meta">${L('괄호는 단지 수','Site counts in brackets')}</p>
        <p class="rn-aside">${phase}</p>
        <p class="rn-meta">${foot([4])}</p>
      </figure>
      <footer><a href="Price-Methods.html#renewal" target="_blank" rel="noopener">${L('자료와 방법','Sources and methods')} ↗</a><button type="button">${L('서울의 정비구역 ↓','Seoul’s project map ↓')}</button></footer>
    </article>`
    target.querySelector('footer button').onclick=()=>{location.hash='plans'}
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
