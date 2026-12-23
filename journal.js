// Editorial links between the chronology, the price sample and the closing cohort.
window.Journal=(()=>{
  const $=id=>document.getElementById(id),n=x=>x.toLocaleString('en-US')
  const {origin,all,prices:areas}=GEOGRAPHY
  const eralabel=(i,en)=>i===5?'2020–26':all[i].year+(en?'s':'년대')
  const [lon,lat]=origin
  const cloud=CITY.filter(r=>r[6]&&+r[2].slice(0,4)>=1980).map(r=>{
    const rad=Math.PI/180,p=lat*rad,f=r[7]*rad,g=(r[6]-lon)*rad
    const d=12742.0176*Math.asin(Math.sqrt(Math.sin((p-f)/2)**2+Math.cos(p)*Math.cos(f)*Math.sin(g/2)**2))
    const t=Math.atan2(Math.sin(g)*Math.cos(f),Math.cos(p)*Math.sin(f)-Math.sin(p)*Math.cos(f)*Math.cos(g))
    return [d*Math.sin(t),d*Math.cos(t),Math.floor((+r[2].slice(0,4)-1970)/10),r[3]||0]
  })
  function compass(root,step,go){
    root.innerHTML='<div class="geo-copy"><p class="kicker"></p><h2></h2><p class="geo-lede"></p><div class="geo-mode"><button></button><button></button></div><p class="geo-distance"></p><p class="geo-caption"></p></div><div class="geo-graphic"><div class="geo-years"></div><div class="geo-map"><canvas role="img"></canvas></div><p></p></div><div class="geo-bottom"><p></p><button></button></div>'
    const find=s=>root.querySelector(s),canvas=find('canvas'),b=[...root.querySelectorAll('.geo-mode button')]
    const years=all.slice(1).map((a,i)=>{
      const button=document.createElement('button')
      button.onclick=()=>step(i)
      find('.geo-years').appendChild(button)
      return button
    })
    let weighted=1,last,key='',selected=1
    b.forEach((btn,i)=>btn.onclick=()=>{weighted=i;draw(...last)})
    find('.geo-bottom button').onclick=()=>go(selected===5?'land':'radius')
    function draw(t,en,still){
      last=[t,en,still]
      const i=Math.min(5,Math.max(1,1+Math.round((t-.124)*5.333)))
      const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(2,window.devicePixelRatio||1)
      const sig=[i,w,h,d,en,weighted].join('/')
      if(!h||!w||key===sig)return
      key=sig;selected=i
      const L=(a,b)=>en?b:a
      const a=all[i],m=a.by[weighted],kind=weighted?L('가구','home'):L('단지','complex')
      find('.kicker').textContent=L('02　 /　 팽창　　수도권','02　 /　 EXPANSION　　CAPITAL REGION')
      find('h2').innerHTML=L('중심은 북쪽으로, <br>집은 더 멀리','The centre moved north. <br>Homes spread farther.')
      find('.geo-lede').textContent=L('2010년대와 2020년 이후에 승인된 집을 비교했다. 가구 수를 반영한 중심은 2.0km 북쪽으로 움직였다. 그런데 서울시청에서 집까지 평균 거리는 27.1km에서 28.3km로 늘었다.',
        'The centre of homes approved since 2020 lies 2.0 km north of the 2010s centre. Yet the mean distance to Seoul City Hall rose from 27.1 to 28.3 km.')
      b.forEach((v,j)=>{v.textContent=L(['단지마다 한 표','가구마다 한 표'][j],['Per complex','Per home'][j]);v.setAttribute('aria-pressed',String(j===weighted))})
      years.forEach((v,j)=>{v.textContent=eralabel(j+1,en);v.setAttribute('aria-pressed',String(i===j+1))})
      find('.geo-distance').innerHTML='<strong>'+m.d.toFixed(1)+' <span>km</span></strong> '+L('시청까지 평균 거리','Mean distance to City Hall')
      find('.geo-caption').textContent=L('시청에서 30km 이상 떨어진 '+kind+' 비율은 '+m.farShare.toFixed(1)+'%. 이 시기 승인 단지 '+n(a.sites)+'곳 중 위치를 확인한 '+n(a.mapped)+'곳을 집계했다.',
      m.farShare.toFixed(1)+'% of '+(weighted?'homes':'complexes')+' were at least 30 km away. Locations matched for '+n(a.mapped)+' of '+n(a.sites)+' sites.')
      find('.geo-bottom p').textContent=L('K-apt 현 명단 · 시기별 승인분만 표시. 2020년 이후는 2026년 12월 11일까지이며 위치 누락이 더 많다.','Current K-apt sites by approval period. The last period ends 11 Dec 2026 and has more missing locations.')
      find('.geo-bottom button').textContent=i===5?L('03　밀도 ↓','03　Density ↓'):L('2020년대로 ↓','Since 2020 ↓')
      find('.geo-graphic p').textContent=L('점은 승인 단지　·　금색 고리는 평균 거리　·　오른쪽은 중심점 이동을 확대','Sites approved in the period · Gold ring shows mean distance · Detail shows centres')
      canvas.setAttribute('aria-label',years[i-1].textContent+' '+m.d.toFixed(1)+' km. '+find('.geo-caption').textContent)
      const W=canvas.clientWidth,H=canvas.clientHeight
      canvas.width=Math.round(d*W);canvas.height=Math.round(d*H)
      const c=canvas.getContext('2d');c.scale(d,d)
      const u=Math.max(10,Math.min(H*.033,W*.021)),cx=W*.33,cy=H*.422,scale=Math.min(W/152,H/114)
      const x=v=>cx+scale*v,y=v=>cy-scale*v
      const mark=(x,y,r,col,sw=0)=>{
        c.beginPath();c.arc(x,y,r,0,2*Math.PI)
        if(sw){c.lineWidth=sw;c.strokeStyle=col;c.stroke()}
        else{c.fillStyle=col;c.fill()}
      }
      const line=(x,y,x1,y1,col,t=.8)=>{c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.strokeStyle=col;c.lineWidth=t;c.stroke()}
      const label=(s,x,y,size=u,col='#bbccd7',align='left')=>{
        c.save();c.fillStyle=col;c.font='500 '+size+'px Pretendard,Arial';c.textAlign=align;c.textBaseline='middle';c.shadowBlur=5;c.shadowColor='#081321';c.fillText(s,x,y);c.restore()
      }
      const warm='#ffc587',cool='#c3edff',soft='#86aabe5e'
      c.save();c.beginPath();c.rect(0,0,W*.66,H);c.clip()
      for(const r of [10,20,30,40,50,60])mark(cx,cy,r*scale,soft,.7)
      for(let j=0;j<12;j++){const a=Math.PI*j/6;line(cx,cy,cx+Math.cos(a)*W,cy+Math.sin(a)*W,'#abc8d41c')}
      for(const [east,north,period,homes] of cloud){
        if(period!==i||weighted&&!homes)continue
        const r=Math.max(.55,scale*.187)*(weighted?Math.sqrt(homes/600):1)
        mark(x(east),y(north),r*2.45,'#8ed3fa14')
        mark(x(east),y(north),r,'#b8deefdd')
      }
      mark(cx,cy,m.d*scale,warm,Math.max(1,u*.095))
      mark(cx,cy,3,'#f4faff');label(L('서울시청','City Hall'),cx,cy-1.1*u,u,'#fff','center')
      label('30 km',cx,y(30)-.65*u,u*.89,undefined,'center')
      const tx=x(m.x),ty=y(m.y)
      mark(tx,ty,u*.67,'#020b16c9');mark(tx,ty,u*.49,warm,1.7);mark(tx,ty,u*.16,warm)
      c.restore()
      const xx=W*.838,yy=H*.16,s=Math.min(W*.022,H*.041)
      line(tx+u,ty,W*.668,H*.49,'#fed7a979',1)
      line(W*.672,H*.08,W*.672,H*.91,'#c8dfeb3f')
      label(L('중심점 확대','Centres'),xx,H*.04,u*1.1,cool,'center')
      line(xx,yy,xx,yy+16*s,soft)
      for(let j=0;j<=15;j+=5){
        line(xx-5.8*s,yy+j*s,xx+4*s,yy+j*s,soft)
        if(!j)label(L('시청','Hall'),xx,yy-u,u*.96,undefined,'center')
      }
      const xy=j=>{const a=all[j].by[weighted];return [xx+a.x*s,yy-a.y*s]}
      for(let j=2;j<=5;j++)line(...xy(j-1),...xy(j),j<=i?'#fac791bb':'#8ab3c294',u*.125)
      for(let j=1;j<=5;j++){
        const [a,b]=xy(j),hot=i===j
        mark(a,b,hot?u*.46:u*.26,hot?warm:cool)
        const right=j===3||j===5
        if(hot||j===1||j===4||j===5)label(all[j].year,a+(right?1:-1)*u*.7,b+(j===4?u*.59:0),u*.94,hot?warm:cool,right?'left':'right')
      }
      line(xx-2.5*s,H*.915,xx+2.5*s,H*.915,cool,1.4)
      label('5 km',xx,H*.915+u,u*.9,undefined,'center')
      label('N ↑',W*.06,H*.07,u*.98,cool)
    }
    return draw
  }
  function prices(en){
    const L=(a,b)=>en?b:a,root=$('regional-prices')
    const money=x=>en?'₩'+n(+(x/100).toFixed(2))+'m':n(Math.round(x))+'만 원'
    $('region-gain').textContent=L('서울에서 단지별 10년 상승액의 중앙값은 5억 4천만 원이었다. 경기에서는 1억 3천만 원, 인천에서는 5,950만 원이었다. 같은 기간 인천의 실질 상승률 중앙값은 1.7%였다.',
      'The median increase over ten years was ₩540m in Seoul, ₩130m in Gyeonggi and ₩59.5m in Incheon. In Incheon the median inflation-adjusted gain was 1.7%.')
    const old=root.querySelector('select')?.selectedIndex||0
    root.innerHTML='<div class="unit-title"><p>'+L('전용 1㎡당 거래 중앙값','Median price per m²')+'</p><select aria-label="'+L('지역별 가격','Regional prices')+'"></select></div><div class="unit-key"><span>2016</span><span>2026</span></div><div class="unit-rows"></div><p class="fine unit-note"></p>'
    const field=root.querySelector('select')
    for(const [i,r] of areas.entries())field.add(new Option((en?r.e:r.k)+(i>=29?L(' 일대',' area'):''),String(i)))
    field.selectedIndex=old
    field.onchange=()=>{
      const i=field.selectedIndex,m=areas[i],rows=[...areas.slice(1,4),i>3?m:areas[0]]
      const ceil=Math.max(...rows.map(r=>Math.max(r.a16,r.a26)))
      root.querySelector('.unit-rows').innerHTML=rows.map(r=>'<div class="unit-row"><div><b>'+(en?r.e:r.k)+(areas.indexOf(r)>=29?L(' 일대',' area'):'')+'</b> <small>'+n(r.n)+L('개 단지',' sites')+'</small><span>+'+r.rate.toFixed(1)+'%</span></div>'+[r.a16,r.a26].map(v=>'<div class="unit-bar"><i style="width:'+v/ceil*100+'%"></i><em>'+money(v)+'</em></div>').join('')+'</div>').join('')
      root.querySelector('.unit-note').textContent=field.selectedOptions[0].text+'　'+L('단지별 증감액 중앙값 ','Median change ')+money(m.gain)+L(' · 실질 상승률 ',' · Real ')+m.real.toFixed(1)+'%. '+L('오른쪽 비율은 집값의 명목 상승률 중앙값. 신도시는 법정동 묶음.','Right-hand percentages are median nominal gains. New towns use neighbourhood boundaries.')
    }
    field.onchange()
  }
  function sources(en,link){
    const list=[[en?'Gangnam development':'국가기록원 강남 개발','https://theme.archives.go.kr/next/koreaOfRecord/riverSouth.do'],[en?'New towns':'국가기록원 신도시 조성','https://theme.archives.go.kr/next/govpo/detail.do?policySeq=317'],[en?'2020 census, table 3':'2020 인구주택총조사 표 3','https://sri.kostat.go.kr/boardDownload.es?bid=203&list_no=391020&seq=17#page=16'],...PEOPLE.sources.map(r=>[r.title,r.url]),...(window.BIRTH_SOURCES||[]),...(window.LIVING_SOURCES||[]),...(window.RENEWAL_SOURCES||[])]
    return '<h3>'+(en?'Archives, homes and urban renewal':'기록물·주거와 정비사업')+'</h3><p>'+[...new Map(list.map(([k,v])=>[v,k]))].map(([url,k])=>link(url,k)).join(' · ')+'</p>'
  }
  return {compass,prices,sources}
})()
