// The enclosing column's width is proportional to its total weight. Each
// window occupies its own fraction of that column, so area is conserved.
window.ComplexSizes=function(root,registry){
  const find=s=>root.querySelector(s)
  const canvas=find('canvas'),c=canvas.getContext('2d')
  const story=find('#size-story'),title=find('h2'),go=find('#size-go')
  const note=find('#size-note'),rule=find('.size-rule'),number=find('.size-rule strong')
  const tabs=[...root.querySelectorAll('.size-steps button')]
  const all=registry.filter(r=>Number.isFinite(r[3])&&r[3]>0).sort((a,b)=>b[3]-a[3])
  const groups=[all.filter(r=>r[3]>=1000),all.filter(r=>r[3]<1000)]
  const sum=rows=>rows.reduce((s,r)=>s+r[3],0)
  const total=sum(all),large=sum(groups[0])
  const siteShare=groups[0].length/all.length,unitShare=large/total
  const fmt=v=>v.toLocaleString('en-US')
  const pct=v=>(v*100).toFixed(1)+'%'
  const palettes=[['#fff4d3','#ffb355','#ffd29a','#e7843b'],['#588399','#384e68','#263b52','#93b8c5']]
  let state='',frame='',tiles=[],visible=true
  function layout(w,h){
    const cols=Math.max(48,Math.min(140,Math.round(Math.sqrt(all.length*w/h*.80))))
    tiles=[]
    let count=0,homes=0
    groups.forEach((group,k)=>{
      const n=k?cols-Math.round(cols*siteShare):Math.round(cols*siteShare)
      for(let col=0;col<n;col++){
        const a=Math.floor(col*group.length/n),b=Math.floor((col+1)*group.length/n)
        const column=group.slice(a,b),units=sum(column)
        const x0=count/all.length*w,x1=homes/total*w
        const w0=column.length/all.length*w,w1=units/total*w
        let base=0
        // Neutral variation is for legibility. Colour family encodes size.
        for(let i=0;i<column.length;i++){
          const r=column[i]
          const y0=i/column.length*h,y1=base/units*h
          const h0=h/column.length,h1=h*r[3]/units
          tiles.push([x0,y0,w0,h0,x1,y1,w1,h1,palettes[k][(i*11+col*17+i*col%7)%4],r[0]])
          base+=r[3]
        }
        count+=column.length;homes+=units
      }
    })
    if(count!==all.length||homes!==total)throw Error('Incomplete complex register')
  }
  function paint(alpha,t,en,active,lite){
    root.inert=!active
    if(!alpha){
      if(visible){root.style.visibility='hidden';root.style.opacity='0';visible=false}
      return
    }
    visible=true
    root.style.visibility='visible';root.style.opacity=alpha
    const homes=t>=.5
    const key=[en,homes].join()
    if(key!==state){
      state=key
      const L=(ko,eng)=>en?eng:ko
      title.innerHTML=homes?L('열 가구 중 <br>네 가구','Four homes <br>in ten'):L('한 점에 <br>천 가구 이상','A thousand <br>homes or more')
      story.textContent=homes?L('각 칸을 가구 수에 맞춰 다시 그렸다. 수도권 '+fmt(total)+'가구 중 '+fmt(large)+'가구가 1,000가구 이상 대단지에 모여 있다.',
        'Give each complex space in proportion to its size. These same sites account for '+fmt(large)+' of '+fmt(total)+' registered homes.'):
        L('수도권 '+fmt(all.length)+'개 단지를 한 칸씩 놓았다. 이 중 '+fmt(groups[0].length)+'곳은 헬리오시티처럼 한 단지에 1,000가구 이상이 모여 있다.',
        'One window for each of '+fmt(all.length)+' complexes in the capital region. Like Helio City, '+fmt(groups[0].length)+' of them contain at least 1,000 homes.')
      note.textContent=homes?L('칸의 넓이는 단지의 가구 수에 비례','Window area is proportional to homes in each complex'):
        L('한 칸은 한 단지 · 가구 수가 많은 순서','One window per complex, largest first')
      number.textContent=pct(homes?unitShare:siteShare)
      canvas.setAttribute('aria-label',L('1,000가구 이상 대단지 비중 ','Complexes with 1,000 or more homes account for ')+
        pct(siteShare)+L(' · 등록 가구 기준 ',' of sites and ')+pct(unitShare)+L('',' of registered homes'))
      tabs.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===+homes)))
      root.querySelector('.size-steps').setAttribute('aria-label',L('비교 기준','Compare by'))
      go.textContent=(homes?L('어떤 집을 골랐나','Which homes?'):L('가구 수로 펼쳐 보기','Size by homes'))+'　↓'
    }
    const box=canvas.getBoundingClientRect()
    const ratio=lite?1:Math.max(1.5,Math.min(2,window.devicePixelRatio||1))
    const w=Math.round(box.width*ratio),h=Math.round(box.height*ratio)
    if(!w||!h)return
    if(w!==canvas.width||h!==canvas.height||!tiles.length){
      canvas.width=w;canvas.height=h;layout(w,h);frame=''
    }
    const f=t===0?-1:t===1?151:Math.round(t*150)
    if(f===frame)return
    frame=f
    const span=siteShare+(unitShare-siteShare)*t
    rule.style.width=span*100+'%'
    number.style.opacity=1-Math.sin(Math.PI*t)**4
    c.clearRect(0,0,w,h)
    const u=1-t
    for(const r of tiles){
      const x=r[0]*u+r[4]*t,y=r[1]*u+r[5]*t
      const dx=r[2]*u+r[6]*t,dy=r[3]*u+r[7]*t
      c.fillStyle=r[8]
      c.fillRect(x+dx*.105,y+dy*.13,dx*.79,dy*.74)
    }
  }
  return {paint,tiles:()=>tiles}
}
