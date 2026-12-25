// Census inserts. Movement reveals observed values. No in-between years are estimated.
window.PeopleStory=function(){
  'use strict'
  const {national,history,regions,provinces}=window.PEOPLE
  const past=national.find(d=>d.year===2020),now=national.find(d=>d.year===2025)
  const fmt=x=>x.toLocaleString('en-US')
  const pct=x=>x.toFixed(1)+'%'
  const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
  const total=(a,k)=>a.reduce((s,d)=>s+d[k],0)
  const groups=[regions.filter(d=>d.popEnd<d.popStart),regions.filter(d=>d.popEnd>=d.popStart)]
  const share=rows=>total(rows,'old2036')/total(rows,'units')
  const names=['choice-page','paradox-page','paradox-page']
  let english=false
  const L=(ko,en)=>english?en:ko
  function plate(index){
    const root=document.getElementById(names[index]),box=document.createElement('div')
    box.className='pp-frame'
    box.innerHTML='<div class="pp-text"><p class="kicker"></p><h2></h2><p class="pp-body"></p><p class="pp-after"></p></div><div class="pp-art"><canvas role="img"></canvas></div><div class="pp-source"><span></span><button></button></div>'
    box.querySelector('button').dataset.jump=['birth','overlap','end'][index]
    root.appendChild(box)
    const canvas=box.querySelector('canvas')
    return {box,canvas,copy:box.querySelectorAll('.kicker,h2,.pp-body,.pp-after,.pp-source span,.pp-source button')}
  }
  const frames=[plate(0),plate(1),plate(2)]
  let province=0
  const picker=document.createElement('div')
  picker.className='pp-switch'
  const regional=frames[1]
  regional.canvas.parentNode.appendChild(picker)
  const labels=[['전국','서울','경기','인천'],['Korea','Seoul','Gyeonggi','Incheon']]
  for(let j=0;j<4;j++){
    const button=document.createElement('button')
    picker.appendChild(button)
    button.onclick=()=>{
      province=j
      regional.language=null
      drawFrame(1,1,1,true)
    }
  }
  function write(index){
    const n=now.pop-past.pop,m=now.households-past.households,a=now.apartments-past.apartments,o=now.one-past.one
    const [d0,d1]=groups.map(g=>pct(100*share(g)))
    const copy=[
      [L('프롤로그　 /　 전국','PROLOGUE　 /　 KOREA'),
       L('절반이 넘는 가구가 <br>아파트에 산다','Most households <br>live in apartments'),
       L('연합뉴스가 인용한 통계청 자료에 따르면 1970년 아파트에 산 가구는 전국의 0.7%였다. 2020년엔 51.5%, 2025년엔 일반가구의 <b>'+now.aptHouseholdPct+'%</b>로 늘었다.','In 1970, 0.7% of Korean households lived in apartments, according to census figures cited by Yonhap. By 2020 the share was 51.5%. In 2025 it reached <b>'+now.aptHouseholdPct+'%</b> of private households.'),
       L('그해 전국 주택의 <b>'+now.aptHomePct+'%</b>가 아파트였다. 집이 모자라던 시절, 서울은 왜 아파트를 택했을까.','That year, apartments made up <b>'+now.aptHomePct+'%</b> of all homes in the country. Why did Seoul turn to apartments to ease its housing shortage?'),
       L('인구주택총조사 · 통계개발원 · 연합뉴스 · 국가기록원','Census · Statistics Research Institute · Yonhap · National Archives'),
       L('01　탄생 ↓','01　The birth ↓')],
      [L('에필로그　 /　 가구와 주택','EPILOGUE　 /　 HOUSEHOLDS'),
       L('사람은 줄고 <br>가구는 늘었다','Fewer people, <br>more households'),
       L('집이 얼마나 더 필요할지는 인구만 봐서는 알 수 없다. 2020년부터 5년간 전국 인구는 <b>'+fmt(-n)+'명</b> 줄고 가구 수는 <b>'+fmt(m)+'가구</b> 늘었다.','How many homes does a country need? From 2020 to 2025, South Korea lost <b>'+fmt(-n)+' residents</b> and gained <b>'+fmt(m)+' households</b>. One-person households alone grew by '+fmt(o)+'.'),
       L('혼자 사는 가구만 '+fmt(o)+'가구 늘었다. 아파트는 '+fmt(a)+'채 늘었다.','Over those five years Korea gained '+fmt(a)+' apartments.'),
       L('인구주택총조사','Population and Housing Census'),
       L('인구와 노화 ↓','Aging ↓')],
      [L('에필로그　 /　 수도권','EPILOGUE　 /　 CAPITAL REGION'),
       L('인구가 줄어든 <br>37곳의 2036년','Older homes in <br>shrinking areas'),
       L('수도권 65곳 중 37곳에서 2020~2025년 인구가 줄었다. 지금 단지가 그대로 남으면 2036년 이곳 아파트의 <b>'+d0+'</b>가 준공 30년 이상이다. 인구가 늘어난 28곳은 <b>'+d1+'</b>다.','From 2020 to 2025 the population fell in 37 of 65 areas around Seoul. If today’s apartments stay in place, <b>'+d0+'</b> in those areas will be at least 30 years old in 2036, compared with <b>'+d1+'</b> in growing areas.'),
       L('인천 부평구에선 인구가 늘었어도 이 비율이 69.1%에 이른다. 한꺼번에 지은 집들을 어떻게 고쳐 쓰고 다시 지을까.','Even in Bupyeong, Incheon, where the population grew, the figure is 69.1%. How will we repair or replace so many homes built at once?'),
       L('인구주택총조사 · K-apt','Census · K-apt'),
       L('다음 세대의 도시 ↓','The next city ↓')]
    ][index]
    if(index===1){
      ;[...picker.children].forEach((b,j)=>{
        b.textContent=labels[+english][j]
        b.setAttribute('aria-pressed',String(province===j))
      })
      if(province){
        const row=provinces[province-1]
        const change=k=>pct(100*Math.abs(row[k][1]/row[k][0]-1))
        const up=row.pop[1]>row.pop[0]
        copy[1]=L(['서울, 인구는 줄고 가구는 늘었다','경기, 인구보다 빨리 늘어난 가구','인천, 아파트가 늘었다'][province-1],['Fewer people, more households in Seoul','Households grew faster in Gyeonggi','More apartments in Incheon'][province-1])
        copy[2]=L('2020~2025년 '+row.name+' 인구는 '+change('pop')+(up?' 늘었다.':' 줄었다.')+' 가구 수는 <b>'+change('households')+'</b> 늘었다. 혼자 사는 가구만 '+fmt(row.one[1]-row.one[0])+'가구 늘었다.',
          'From 2020 to 2025 the population '+(up?'grew ':'fell ')+change('pop')+'. Households grew <b>'+change('households')+'</b>, including '+fmt(row.one[1]-row.one[0])+' more people living alone.')
        copy[3]=L('이 기간 주택은 '+change('homes')+', 아파트는 <b>'+change('apartments')+'</b> 늘었다.',
          'The number of homes rose '+change('homes')+'. Apartments grew by <b>'+change('apartments')+'</b>.')
      }
    }
    const frame=frames[index]
    frame.copy.forEach((x,i)=>x.innerHTML=copy[i])
    frame.canvas.setAttribute('aria-label',index===0?
      L('아파트 거주 비율. ','Apartment household share. ')+history.map(r=>r.year+' '+r.aptHouseholdPct+'%').join(', '):
      copy.slice(2,4).join(' ').replace(/<\/?b>/g,''))
  }
  function drawFrame(index,opacity,t,still){
    const frame=frames[index],{box,canvas}=frame
    box.style.opacity=opacity
    box.style.visibility=opacity<=0?'hidden':'visible'
    if(opacity<=0)return
    if(frame.language!==english){write(index);frame.language=english}
    const w=canvas.clientWidth,h=canvas.clientHeight
    const d=Math.min(2,Math.max(1.5,window.devicePixelRatio||1),2600/w)
    const key=[english,w,h,d,province,Math.round(t*120)].join()
    if(!w||!h||frame.key===key)return
    frame.key=key
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
    const c=canvas.getContext('2d')
    c.scale(d,d)
    const ink='#ffcc91',paper='#f4f3ec',silver='#c8d7e1',base='#88adbf'
    const size=Math.max(10,Math.min(h*.042,w*.027))
    function text(label,x,y,color=paper,font=size,align='left',weight=480){
      c.font=weight+' '+font+'px Pretendard, sans-serif'
      c.fillStyle=color;c.textAlign=align;c.textBaseline='middle'
      c.fillText(label,x,y)
    }
    function line(x,y,a,b,color='#a9c7d441',thickness=1){
      c.strokeStyle=color;c.lineWidth=thickness;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
    }
    const title=L(['아파트에 사는 일반가구 비율','2020~2025년 증감률','2036년 30년 이상 된 아파트 비율'][index],
      ['Households living in apartments','Change from 2020 to 2025','Share of homes aged 30+ in 2036'][index])
    text(title,0,size*.86,silver,size*1.1)
    line(0,size*2,w,size*2)
    if(index===0){
      // The window columns are laid out chronologically, with equal widths for the census waves.
      const step=w/history.length,bottom=h-size*1.85,top=size*4.1
      const y=v=>bottom-v/60*(bottom-top)
      for(const level of [15,30,45,60])line(0,y(level),w,y(level))
      history.forEach((datum,i)=>{
        const x=step*(i+.5),left=x-step*.36,bw=step*.72
        const y1=y(datum.aptHouseholdPct),height=bottom-y1
        const f=still?1:ease((t-i*.05)/.55)
        const hot=i===history.length-1
        c.save()
        c.beginPath();c.rect(left,bottom-height*f,bw,height*f);c.clip()
        c.fillStyle=hot?'#8e6748':'#283e50';c.fillRect(left,y1,bw,height)
        const n=4,dx=bw/n,dy=Math.max(2.7,(bottom-top)/54)
        for(let u=0;u<n;u++)for(let j=0;j<=height/dy;j++){
          const v=(i*61+j*13+u*17)%11
          c.fillStyle=hot?['#ffc480','#fae0b7','#e39b51'][v%3]:['#8da9b6','#9fbdc9','#54728a','#c8d6d7'][v%4]
          c.fillRect(left+dx*(u+.07),y1+j*dy,dx*.86,dy*.76)
        }
        c.restore()
        line(left,bottom-height*f,left+bw,bottom-height*f,hot?ink:paper,Math.max(1,size*.083))
        const compact=w<520
        if(!compact||i%2===0||hot){
          c.globalAlpha=f;text(datum.aptHouseholdPct+'%',x,y1-size*.97,hot?ink:paper,Math.min(size*1.06,step*.335),'center',560);c.globalAlpha=1
        }
        text(datum.year,x,h-size*.6,hot?ink:silver,Math.min(size,step*.33),'center')
      })
      line(0,bottom,w,bottom,base)
    }else if(index===1){
      const rows=[['pop','인구','People'],['households','가구','Households'],['one','1인 가구','Living alone'],['apartments','아파트','Apartments']]
      const cell=(h-size*2.8)/4
      rows.forEach(([key,ko,en],i)=>{
        const pair=province===0?[past[key],now[key]]:provinces[province-1][key]
        const diff=100*(pair[1]/pair[0]-1),hot=i===2
        const y=size*2.6+(i+.34)*cell
        const f=still?1:ease((t-i*.11)/.67)
        text(L(ko,en),0,y,paper,size*1.15)
        text((diff<0?'−':'+')+Math.abs(diff).toFixed(2)+'%',w-2,y,hot?ink:paper,Math.min(size*2.08,cell*.4),'right',350)
        const axis=w*.102,bar=y+cell*.365,len=diff/35*w*.886
        line(0,bar,w,bar,'#c8e2f225',size*.34)
        line(axis,bar-size*.51,axis,bar+size*.51,paper)
        line(axis,bar,axis+len*f,bar,hot?ink:base,size*.34)
      })
    }else{
      const cell=(h-size*3.2)/2
      groups.forEach((group,i)=>{
        const y=size*2.65+cell*i
        const name=i?L('인구 증가','Population grew'):L('인구 감소','Population fell')
        const rate=share(group),hot=i===0?ink:'#aad3e9'
        text(name+'  '+group.length+L('곳',' areas'),0,y+cell*.18,paper,size*1.08)
        text(pct(rate*100),w-2,y+cell*.18,hot,Math.min(size*2.5,cell*.43),'right',360)
        const points=[...group].sort((a,b)=>a.old2036/a.units-b.old2036/b.units)
        const pitch=w/37
        const lower=y+cell*.89
        for(const [j,p] of points.entries()){
          const x=j*pitch
          const top=lower-cell*.40
          const fill=p.old2036/p.units
          c.fillStyle='#a0bed638';c.fillRect(x,top,pitch*.76,lower-top)
          c.fillStyle=hot
          const f=still?1:ease((t-j*.009)/.67)
          const hbar=(lower-top)*f*fill
          c.fillRect(x,lower-hbar,pitch*.76,hbar)
        }
      })
      text(L('막대 하나당 한 지역 · 가구 수 기준','One bar per area · share of homes'),0,h-size*.56,silver,size*.96)
    }
  }
  return {draw(choice,paradox,en,still){
    english=en
    if(choice>=0&&choice<=1)drawFrame(0,1,still?1:Math.min(1,choice/.5),still)
    if(paradox>=0&&paradox<=1){
      const f=still?+(paradox>=.5):ease((paradox-.46)/.08)
      // Wipe between spreads so the two articles never occupy the same pixels.
      frames[1].box.inert=f>=.5
      frames[2].box.inert=f<.5
      frames[1].box.style.clipPath='inset(0 0 '+f*100+'% 0)'
      frames[2].box.style.clipPath='inset('+(1-f)*100+'% 0 0 0)'
      drawFrame(1,+(f<1),still?1:Math.min(1,paradox/.28),still)
      drawFrame(2,+(f>0),still?1:Math.min(1,Math.max(0,(paradox-.5)/.25)),still)
    }
  }}
}
