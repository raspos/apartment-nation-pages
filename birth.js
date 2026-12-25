// The first lens is a city. The national figures before it and the metropolitan map
// after it use different geographies. Keep the labels attached to every graphic.
window.BirthStory=function(english=false){
  const root=document.getElementById('birth')
  if(!root||root.dataset.lang===String(english))return
  root.dataset.lang=String(english)
  const {city,mix,capital,supply,flat,newTowns}=window.BIRTH_DATA
  const L=(k,e)=>english?e:k
  const num=n=>n.toLocaleString('en-US')
  const link=(idx,k,e)=>'<a href="'+window.BIRTH_SOURCES[idx][1]+'" target="_blank" rel="noopener noreferrer">'+L(k,e)+' ↗</a>'
  const total=(v,den)=>100*v/den
  const change=(rows,i,j=0)=>rows[i].slice(1).map((n,k)=>n-rows[j][k+1])
  const [people,hh,homes]=change(city,1)
  const [all,apt]=change(mix,4,2)
  const [total5,apt5]=change(mix,4,3)
  const heading=(ko,en)=>'<h2>'+L(ko,en)+'</h2>'
  const label=(ko,en)=>'<p class="br-kicker">01　 /　 '+L(ko,en)+'</p>'
  const fmt=(n,d=1)=>n.toFixed(d)
  const table=(name,titles,rows,note)=>'<details><summary>'+name+'</summary><p>'+note+'</p><div class="br-overflow" tabindex="0"><table><thead><tr>'+titles.map(v=>'<th scope="col">'+v+'</th>').join('')+'</tr></thead><tbody>'+rows.map(([year,...r])=>'<tr><th scope="row">'+year+'</th>'+r.map(x=>'<td>'+num(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></details>'
  const paired=city.slice(1).map(([year],i)=>{
    const [,households,dwellings]=change(city,i+1,i)
    return '<div class="br-decade"><div class="br-year">'+(year-10)+'–'+year+'</div>'+[households,dwellings].map((v,j)=>'<div class="br-run"><span>'+L(j?'주택':'가구',j?'Dwellings':'Households')+'</span><i style="--n:'+total(v,1000000)+'%"></i><b>+'+num(v)+'</b></div>').join('')+'</div>'
  }).join('')
  const alt=L('서울의 주택 재고. 1995년부터 2000년 사이 아파트는 늘고 나머지 주택은 줄었다.','Seoul housing stock. Apartments increased while other dwellings declined from 1995 to 2000.')
  const graph=()=>{
    const x=i=>62+124*i,y=v=>364-v/1100000*302
    let s='<svg viewBox="0 0 610 417" role="img" aria-label="'+alt+'">'
    for(let j=0;j<=4;j++){
      const pos=y(j*250000)
      s+='<path d="M62 '+pos+'H560" stroke="#b9d6e033"/><text x="50" y="'+(pos+6)+'" text-anchor="end">'+(english?j*250:j*25)+'</text>'
    }
    for(const [i,[year]] of mix.entries())s+='<text x="'+x(i)+'" y="395" text-anchor="middle">'+year+'</text>'
    s+='<rect x="'+x(3)+'" width="124" y="60" height="304" fill="#d2a66d14"/><path d="M'+x(3)+' 60V364" stroke="#c9e1ea66" stroke-dasharray="3 7"/>'
    for(const group of [1,0]){
      const color=group?'#9dc5d7':'#ffbf7b',value=r=>group?r[1]-r[2]:r[2]
      const path=mix.map((r,i)=>(i?'L':'M')+x(i)+' '+y(value(r))).join('')
      s+='<path d="'+path+'" stroke="'+color+'" stroke-width="3.6" stroke-linejoin="round" fill="none"/>'
      mix.forEach((r,i)=>{s+='<circle cx="'+x(i)+'" cy="'+y(value(r))+'" r="5.6" fill="'+color+'" stroke="#0c1b27" stroke-width="2"><title>'+r[0]+' · '+num(value(r))+'</title></circle>'})
      const valueText=n=>english?fmt(n/1000):fmt(n/10000)
      const start=value(mix[0]),end=value(mix[4]),oy=group?32:-21
      s+='<g fill="'+color+'" font-size="23" font-weight="570"><text x="'+x(0)+'" y="'+(y(start)-19)+'">'+valueText(start)+'</text><text x="'+(x(4)+18)+'" y="'+(y(end)+oy)+'" text-anchor="end">'+valueText(end)+'</text></g>'
    }
    return s+'</svg>'
  }
  root.innerHTML=
    '<article class="br-chapter br-gap"><div class="br-copy">'+
    label('탄생','THE BIRTH')+
    heading('두 가구가 늘 때<br> 집은 한 채 늘었다','Two more households<br> for every new home')+
    '<p>'+L('1970년 서울 인구는 '+fmt(city[1][1]/10000,0)+'만 명. 10년 전 '+fmt(city[0][1]/10000,0)+'만 명의 두 배가 넘었다. 산업화로 사람들이 몰렸고 1963년엔 서울의 경계도 넓어졌다.',
      'By 1970, Seoul had '+fmt(city[1][1]/1e6,2)+' million people, more than twice the '+fmt(city[0][1]/1e6,2)+' million of a decade earlier. Industry drew people to the capital. In 1963 the city also expanded its boundaries.')+'</p>'+
    '<p>'+L('그사이 가구는 <strong>'+num(hh)+'가구</strong>, 집은 <strong>'+num(homes)+'채</strong> 늘었다. 1966년 서울의 주택보급률은 당시 기준으로 '+supply[1]+'%였다.',
      'Over that decade Seoul gained <strong>'+num(hh)+' households</strong> and <strong>'+num(homes)+' homes</strong>. In 1966 the city had '+supply[1]+' homes per 100 households by the measure of the day.')+'</p>'+
    '<p>'+L('도시계획 연구에서 인용한 1963년 '+link(4,'경향신문 좌담','Kyunghyang Shinmun')+'에서 장덕용 대한주택공사 이사는 고층 아파트를 제안했다. 좁은 땅에 더 많은 집을 짓자는 구상이었다.',
      'In a 1963 '+link(4,'경향신문 좌담','newspaper discussion')+' cited in a planning study, Jang Deok-yong, a director of the Korea National Housing Corporation, proposed high-rise apartments to fit more homes on scarce land.')+'</p></div>'+
    '<figure class="br-gap-chart"><figcaption>'+L('서울의 가구와 주택 증가분','Net growth in Seoul')+'</figcaption>'+paired+
    table(L('연도별 인구·가구·주택 수','Seoul census figures'),L(['서울','인구','가구','주택'],['Seoul','People','Households','Dwellings']),city,L('1966년 주택보급률은 1인 가구를 제외한 수치다.','The 1966 housing supply ratio excluded people living alone.'))+'</figure>'+
    '<aside class="br-foot"><span>'+link(0,'서울연구원 표 1','Seoul Institute, table 1')+'　'+link(1,'주택보급률 산정 기준','Historical supply ratio')+'</span>'+
    '<details><summary>'+L('유럽의 아파트 거주율','How do other countries compare?')+'</summary><p>'+
    L(flat.year+'년 EU 인구의 '+flat.EU+'%가 플랫에 살았다. 스페인과 라트비아는 각각 '+flat.Spain+'%였다. 유럽은 사람을, 한국은 일반가구를 센다. 주택 분류 기준도 다르다.',
    'In '+flat.year+', '+flat.EU+'% of people in the EU lived in flats, including '+flat.Spain+'% in both Spain and Latvia. Eurostat counts people while the Korean figure counts private households. Different housing categories also rule out a direct ranking.')+' '+link(10,'유럽통계청','Eurostat')+'</p></details></aside></article>'+
    '<article class="br-record"><div class="br-archive" role="img" aria-label="'+L('1971년 10월 여의도. 한강 제방 뒤로 시범아파트가 한 줄로 늘어서 있다.','Yeouido Sibum apartment blocks line the bank of the Han River in Seoul, October 1971.')+'"></div>'+
    '<div class="br-copy">'+label('선분양','SELLING BEFORE COMPLETION')+
    heading('평면도를 보고 집을 샀다','Buying from a floor plan')+
    '<p>'+L('서울기록원에 따르면 1970년 8월 20일 서울시는 '+link(5,'조선일보 광고','')+'에 여의도 시범아파트 평면도를 실었다. 분양안내서 속 거실엔 벌써 소파가 놓여 있었다. 12층짜리 24개 동의 준공식은 이듬해 10월 29일이었다.',
    'According to the Seoul Metropolitan Archives, on 20 August 1970 Seoul published floor plans for the Yeouido Sibum apartments in a '+link(5,'','newspaper ad')+'. The sales brochure already showed a sofa in the living room. The opening ceremony for the 24 twelve-storey blocks came on 29 October 1971.')+'</p>'+
    '<p>'+L('집을 다 짓기 전에 팔아 공사비를 마련했다. 민간 건설사는 계약금으로 공사를 시작하고 분양계약을 담보로 돈을 빌렸다. 입주 전부터 집값이 오르내렸다.',
    'Selling homes in advance helped finance construction. Private builders used buyers’ deposits to start work and borrowed against sales contracts. Prices could change before anyone moved in.')+'</p></div>'+
    '<aside class="br-foot"><span>'+L('1971　여의도 시범아파트','Yeouido Sibum · 1971')+'</span><span>'+
    L('1971. 10. 19　여의도 시범아파트 전경','Yeouido Sibum · 19 October 1971')+'<br>'+
    link(6,'서울역사박물관','Seoul Museum of History')+' · <a href="https://www.kogl.or.kr/info/licenseType1.do" target="_blank" rel="noopener noreferrer">'+L('공공누리 제1유형','KOGL Type 1')+' ↗</a><br>'+
    link(12,'분양안내서','Brochure')+'　'+link(3,'선분양','Pre-sales')+'　'+link(11,'1963년 마포 항공사진','Mapo from above, 1963')+'</span></aside></article>'+
    '<article class="br-chapter br-rise"><div class="br-copy">'+label('집의 종류','A CHANGING STOCK')+
    heading('늘어난 집의 <br>'+fmt(apt/all*100)+'%가 아파트','Apartments made up<br>'+fmt(apt/all*100)+'% of net growth')+
    '<p>'+L('1988년 정부는 집 200만 채를 짓겠다고 발표했다. 이듬해부터 1996년까지 서울 밖 분당·일산 등 1기 신도시 다섯 곳에 '+fmt(newTowns[2]/10000,1)+'만 채를 공급했다.',
    'In 1988 the government set out to build two million homes. From 1989 to 1996 five new towns outside Seoul, including Bundang and Ilsan, added '+num(newTowns[2])+' homes.')+'</p>'+
    '<p>'+L('서울 안에선 1990년부터 10년간 주택이 <strong>'+num(all)+'채</strong> 늘었다. 그중 <strong>'+num(apt)+'채</strong>가 아파트였다.',
    'In Seoul itself, the housing stock grew by <strong>'+num(all)+' homes</strong> between 1990 and 2000. Apartments accounted for <strong>'+num(apt)+'</strong> of that increase.')+'</p>'+
    '<p>'+L('1995~2000년엔 아파트가 '+num(apt5)+'채 늘고 다른 주택은 '+num(apt5-total5)+'채 줄었다. 2000년엔 아파트가 서울 주택의 절반을 넘었다.',
    'From 1995 to 2000, Seoul gained '+num(apt5)+' apartments and lost '+num(apt5-total5)+' other homes. By 2000 more than half the city’s homes were apartments.')+'</p></div>'+
    '<figure class="br-stock"><figcaption>'+L('서울의 주택 재고 · 만 호','Seoul housing stock · thousands')+'</figcaption><div class="br-legend"><span>'+L('아파트','Apartments')+'</span><span>'+L('그 밖의 주택','Other housing')+'</span></div>'+graph()+
    '<div class="br-small">'+L('수도권에 사는 인구 비중은 1970년 '+capital[0][1]+'%에서 2000년 '+capital[3][1]+'%로 늘었다.',
    'The capital region’s share of Korea’s population rose from '+capital[0][1]+'% in 1970 to '+capital[3][1]+'% in 2000.')+'</div>'+
    table(L('유형별 주택 수','Dwelling counts by type'),L(['서울','전체','아파트','기타 합계'],['Seoul','All','Apartments','Other']),mix.map(([y,h,a])=>[y,h,a,h-a]),L('당시 다가구주택은 한 동을 한 채로 셌다.','The census counted each single-owner multi-household house as one dwelling.'))+
    '</figure><aside class="br-foot"><span>'+[link(2,'주택총조사','Housing census'),link(7,'수도권 인구','Population'),link(8,'공급 대책','Housing'),link(9,'1기 신도시','New towns')].join('　')+'</span><a class="br-next" href="#stock">'+L('02　팽창 ↓','02　Expansion ↓')+'</a></aside></article>'
}
