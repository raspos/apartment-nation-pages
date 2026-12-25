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
      const m=all[i].by[weighted],prior=all[4].by[weighted],recent=all[5].by[weighted]
      const north=(recent.y-prior.y).toFixed(1),d0=prior.d.toFixed(1),d1=recent.d.toFixed(1)
      find('.kicker').textContent=L('02　 /　 팽창　　수도권','02　 /　 EXPANSION　　CAPITAL REGION')
      find('h2').innerHTML=L('서울시청에서 <br>멀어지는 새집','Farther from <br>Seoul City Hall')
      find('.geo-lede').textContent=L('수도권 새 아파트에서 서울시청까지 평균 거리는 2010년대 '+d0+'km에서 2020년 이후 '+d1+'km로 늘었다. 새 아파트 분포의 중심은 북쪽으로 '+north+'km 옮겨갔다.',
        'Apartments built in the 2010s averaged '+d0+' km from Seoul City Hall. For those built since 2020 the average is '+d1+' km. The centre of the newer group lies '+north+' km farther north.')
      b.forEach((v,j)=>{v.textContent=L(['단지 기준','가구 기준'][j],['Per complex','Per home'][j]);v.setAttribute('aria-pressed',String(j===weighted))})
      years.forEach((v,j)=>{v.textContent=eralabel(j+1,en);v.setAttribute('aria-pressed',String(i===j+1))})
      find('.geo-distance').innerHTML='<strong>'+m.d.toFixed(1)+' <span>km</span></strong> '+L('시청까지 평균 거리','Mean distance to City Hall')
      find('.geo-caption').textContent=L((weighted?'가구':'단지')+'의 '+m.farShare.toFixed(1)+'%가 서울시청에서 30km 이상 떨어져 있다.',
        m.farShare.toFixed(1)+'% of '+(weighted?'homes':'complexes')+' lie at least 30 km from Seoul City Hall.')
      find('.geo-bottom p').textContent=L('K-apt · 사용승인 연도별','K-apt · Year of approval')
      find('.geo-bottom button').textContent=i===5?L('03　밀도 ↓','03　Density ↓'):L('2020년대로 ↓','Since 2020 ↓')
      find('.geo-graphic p').textContent=L('점은 아파트 단지, 금색 원은 평균 거리','Dots show complexes. The gold ring marks the mean distance.')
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
    const seoul=areas.find(r=>r.k==='서울'),incheon=areas.find(r=>r.k==='인천')
    const ratio=year=>(seoul[year]/incheon[year]).toFixed(1)
    $('region-gain').textContent=L('2016년 서울의 전용 1㎡당 거래가 중앙값은 인천의 '+ratio('a16')+'배였다. 2026년엔 그 차이가 '+ratio('a26')+'배로 벌어졌다.',
      'In 2016, the median price per square metre in Seoul was '+ratio('a16')+' times that in Incheon. A decade later, it was '+ratio('a26')+' times as high.')
    const old=root.querySelector('select')?.selectedIndex||0
    root.innerHTML='<div class="unit-title"><p>'+L('전용 1㎡당 거래 중앙값','Median price per m²')+'</p><select aria-label="'+L('지역별 가격','Regional prices')+'"></select></div><div class="unit-key"><span>2016</span><span>2026</span></div><div class="unit-rows"></div><p class="fine unit-note"></p>'
    const field=root.querySelector('select')
    for(const [i,r] of areas.entries())field.add(new Option((en?r.e:r.k)+(i>=29?L(' 일대',' area'):''),String(i)))
    field.selectedIndex=old
    field.onchange=()=>{
      const i=field.selectedIndex,m=areas[i],rows=[...areas.slice(1,4),i>3?m:areas[0]]
      const ceil=Math.max(...rows.map(r=>Math.max(r.a16,r.a26)))
      root.querySelector('.unit-rows').innerHTML=rows.map(r=>'<div class="unit-row"><div><b>'+(en?r.e:r.k)+(areas.indexOf(r)>=29?L(' 일대',' area'):'')+'</b> <small>'+L('명목 상승률','Nominal gain')+'</small><span>+'+r.rate.toFixed(1)+'%</span></div>'+[r.a16,r.a26].map(v=>'<div class="unit-bar"><i style="width:'+v/ceil*100+'%"></i><em>'+money(v)+'</em></div>').join('')+'</div>').join('')
      root.querySelector('.unit-note').textContent=field.selectedOptions[0].text+'　'+L('한 채당 상승액 중앙값 ','Median gain per home ')+money(m.gain)+L(' · 실질 상승률 ',' · Real gain ')+m.real.toFixed(1)+'%'
    }
    field.onchange()
  }
  function sources(en,link){
    const list=[[en?'Gangnam development':'국가기록원 강남 개발','https://theme.archives.go.kr/next/koreaOfRecord/riverSouth.do'],[en?'New towns':'국가기록원 신도시 조성','https://theme.archives.go.kr/next/govpo/detail.do?policySeq=317'],[en?'2020 census, table 3':'2020 인구주택총조사 표 3','https://sri.kostat.go.kr/boardDownload.es?bid=203&list_no=391020&seq=17#page=16'],...PEOPLE.sources.map(r=>[r.title,r.url]),...(window.BIRTH_SOURCES||[]),...(window.LIVING_SOURCES||[]),...(window.RENEWAL_SOURCES||[])]
    return '<h3>'+(en?'Archives, homes and urban renewal':'기록물·주거와 정비사업')+'</h3><p>'+[...new Map(list.map(([k,v])=>[v,k]))].map(([url,k])=>link(url,k)).join(' · ')+'</p>'
  }
  return {compass,prices,sources}
})()
