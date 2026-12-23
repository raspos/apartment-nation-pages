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
  const table=(name,titles,rows)=>'<details><summary>'+name+'</summary><div class="br-overflow" tabindex="0"><table><thead><tr>'+titles.map(v=>'<th scope="col">'+v+'</th>').join('')+'</tr></thead><tbody>'+rows.map(([year,...r])=>'<tr><th scope="row">'+year+'</th>'+r.map(x=>'<td>'+num(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></details>'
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
    '<p>'+L('산업화로 사람들이 서울에 모였다. 1960년 '+fmt(city[0][1]/10000,0)+'만 명이던 서울 인구가 10년 만에 '+fmt(city[1][1]/10000,0)+'만 명이 됐다. 1963년에 서울의 경계가 넓어진 영향도 있다.',
      'As Korea industrialised, people moved to Seoul. The city grew from '+fmt(city[0][1]/1e6,2)+' million residents in 1960 to '+fmt(city[1][1]/1e6,2)+' million in 1970. A boundary expansion in 1963 also contributed.')+'</p>'+
    '<p>'+L('그사이 서울의 가구 수는 <strong>'+num(hh)+'가구</strong>, 주택 수는 <strong>'+num(homes)+'호</strong> 늘었다. 1966년 당시 기준으로 서울의 주택보급률은 '+supply[1]+'%였다. 지금과 달리 1인 가구를 빼고 계산한 수치다.',
      'Over the decade Seoul gained <strong>'+num(hh)+' households</strong> and <strong>'+num(homes)+' dwellings</strong>. By the measure used in 1966, the city had just '+supply[1]+' dwellings for every 100 households counted. The old measure excluded people living alone.')+'</p>'+
    '<p>'+L('1963년 '+link(4,'경향신문 좌담','Kyunghyang Shinmun')+'에서 대한주택공사 이사 장덕용은 좁은 땅에 집을 더 짓는 방법으로 고층 아파트를 제안했다.',
      'In a 1963 '+link(4,'경향신문 좌담','newspaper discussion')+', Korea National Housing Corporation director Jang Deok-yong made the case for high-rises to fit more homes on limited land.')+'</p></div>'+
    '<figure class="br-gap-chart"><figcaption>'+L('서울에서 10년마다 얼마나 늘었나','Net additions every ten years in Seoul')+'</figcaption>'+paired+
    '<div class="br-small">'+L('각 시점의 총량에서 10년 전 수치를 뺐다. 신축과 멸실이 함께 반영된다.','Changes in stock between dates, including gains and losses.')+'</div>'+
    table(L('인구·가구·주택 원수치','Population, households and dwellings'),L(['서울','인구','가구','주택'],['Seoul','People','Households','Dwellings']),city)+'</figure>'+
    '<aside class="br-foot"><span>'+link(0,'서울연구원 표 1','Seoul Institute, table 1')+'　'+link(1,'주택보급률 산정 기준','Historical supply ratio')+'</span>'+
    '<details><summary>'+L('다른 나라의 아파트 거주는','How do other countries compare?')+'</summary><p>'+
    L(flat.year+'년 EU 인구의 '+flat.EU+'%, 스페인과 라트비아 인구의 각 '+flat.Spain+'%가 플랫에 살았다. 유럽 통계는 사람 수, 앞서 본 한국 통계는 일반가구 수를 기준으로 삼는다. 주택 유형의 분류도 달라 순위를 매길 수 없다.',
    'In '+flat.year+', '+flat.EU+'% of people in the EU lived in flats, including '+flat.Spain+'% in both Spain and Latvia. Eurostat counts people while the Korean figure counts private households. Different housing categories also rule out a direct ranking.')+' '+link(10,'유럽통계청','Eurostat')+'</p></details></aside></article>'+
    '<article class="br-record"><div class="br-archive" role="img" aria-label="'+L('1971년 10월 여의도. 한강 제방 뒤로 시범아파트가 한 줄로 늘어서 있다.','Yeouido Sibum apartment blocks line the bank of the Han River in Seoul, October 1971.')+'"></div>'+
    '<div class="br-copy">'+label('선분양','SELLING BEFORE COMPLETION')+
    heading('평면도를 보고 집을 샀다','A home sold on paper')+
    '<p>'+L('1970년 8월 20일. 서울시는 '+link(5,'조선일보에 낸 광고','')+'에 여의도 시범아파트의 평면도를 실었다. 안내서에는 소파가 놓인 거실과 침대가 놓인 안방이 그려져 있었다. 이듬해 10월 29일에야 12층짜리 24개 동의 준공식이 열렸다.',
    'On 20 August 1970, Seoul ran a '+link(5,'','newspaper ad')+' showing floor plans for the Yeouido Sibum apartments. A brochure showed a sofa in the living room and a bed in the main bedroom. The 24 twelve-storey blocks had their opening ceremony on 29 October 1971.')+'</p>'+
    '<p>'+L('선분양으로 민간 건설사는 계약금을 받아 공사를 시작하고 분양계약을 담보로 돈을 빌렸다. 입주를 기다리는 동안 집값이 움직였다. 살 집을 고르는 일과 오를 집을 고르는 일이 겹치기 시작했다.',
    'Private builders could start work with buyers’ deposits and borrow against sales contracts. Prices could move before buyers moved in. Choosing a home also meant betting on its future value.')+'</p></div>'+
    '<aside class="br-foot"><span>'+L('1971. 10. 19　여의도 시범아파트 전경　·　','Yeouido Sibum · 19 October 1971　')+link(6,'서울역사박물관 · 공공누리 1유형','Seoul Museum of History · KOGL 1')+'</span><span>'+link(12,'분양안내서','Brochure')+'　'+link(3,'선분양','Pre-sales')+'　'+link(11,'1963년 마포 항공사진','Mapo from above, 1963')+'</span></aside></article>'+
    '<article class="br-chapter br-rise"><div class="br-copy">'+label('집의 종류','A CHANGING STOCK')+
    heading('늘어난 집의 거의 전부','Almost all the growth')+
    '<p>'+L('1990년부터 2000년까지 서울의 주택은 '+num(all)+'호 늘었다. 그중 아파트가 '+num(apt)+'호다. 주택 순증분의 <strong>'+fmt(apt/all*100)+'%</strong>다. 당시 통계는 여러 가구가 사는 다가구주택도 한 동을 한 채로 셌다.',
    'From 1990 to 2000, Seoul added '+num(all)+' homes on balance. Apartments accounted for '+num(apt)+' of them, or <strong>'+fmt(apt/all*100)+'%</strong> of net growth. The census counted each single-owner multi-household house as just one dwelling.')+'</p>'+
    '<p>'+L('마지막 5년에는 아파트가 '+num(apt5)+'호 늘고 나머지 주택은 합쳐서 '+num(apt5-total5)+'호 줄었다. 2000년, 아파트가 서울 주택의 절반을 넘었다.',
    'In the final five years, apartments increased by '+num(apt5)+' while other homes fell by '+num(apt5-total5)+'. By 2000 apartments made up over half of Seoul’s housing.')+'</p>'+
    '<p>'+L('도시는 이미 서울 밖으로 뻗고 있었다. 1988년 정부가 주택 200만 호 건설을 내건 뒤 분당·일산 등 1기 신도시 다섯 곳에 1989~1996년 '+fmt(newTowns[2]/10000,1)+'만 호를 공급했다.',
    'The city was already spilling beyond its borders. In 1988 the government set out to build two million homes. From 1989 to 1996 the five new towns around Seoul, including Bundang and Ilsan, supplied '+num(newTowns[2])+' homes.')+'</p></div>'+
    '<figure class="br-stock"><figcaption>'+L('서울의 주택 재고 · 만 호','Seoul housing stock · thousands')+'</figcaption><div class="br-legend"><span>'+L('아파트','Apartments')+'</span><span>'+L('그 밖의 주택','Other housing')+'</span></div>'+graph()+
    '<div class="br-small">'+L('전국 인구 중 수도권에 사는 비율은 1970년 '+capital[0][1]+'%에서 1990년 '+capital[2][1]+'%, 2000년 '+capital[3][1]+'%가 됐다.',
    'The capital region’s share of Korea’s population went from '+capital[0][1]+'% in 1970 to '+capital[2][1]+'% in 1990 and '+capital[3][1]+'% in 2000.')+'</div>'+
    table(L('유형별 주택 수','Dwelling counts by type'),L(['서울','전체','아파트','기타 합계'],['Seoul','All','Apartments','Other']),mix.map(([y,h,a])=>[y,h,a,h-a]))+
    '</figure><aside class="br-foot"><span>'+[link(2,'주택총조사','Housing census'),link(7,'수도권 인구','Population'),link(8,'공급 대책','Housing'),link(9,'1기 신도시','New towns')].join('　')+'</span><a class="br-next" href="#time">'+L('02　팽창 ↓','02　Expansion ↓')+'</a></aside></article>'
}
