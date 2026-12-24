// Supply one <h1 data-issue="001" data-title-en="…">…</h1> per film.
// Pass the film's normalized playhead to frame() on playback, seek and replay.
window.Brewmentary=function({title,alternate,studio,logo,credit}){
  const work={ko:title.textContent.trim(),en:title.dataset.titleEn}
  const issue=title.dataset.issue.padStart(3,'0')
  const publisher='databrew',series='BREWMENTARY'
  const span=(name,text)=>{
    const node=document.createElement('span')
    node.className='bm-'+name
    node.textContent=text
    return node
  }
  const imprint=()=>{
    const line=span('series',series+' ')
    line.append(span('issue',issue))
    line.lang='en'
    return line
  }
  const word=span('word',publisher),edition=imprint()
  studio.replaceChildren(word,edition)
  logo.replaceChildren(publisher,imprint())
  const production=span('production','A ')
  const publisherLink=document.createElement('a')
  publisherLink.className='bm-word'
  publisherLink.textContent=publisher
  credit.inert=true
  production.append(publisherLink,' ',span('series',series))
  credit.replaceChildren(production,span('format','AI-native Interactive Documentary'))

  function language(lang){
    const secondary=lang==='ko'?'en':'ko'
    title.textContent=work[lang]
    alternate.lang=secondary
    alternate.textContent=secondary==='en'?work.en.toUpperCase():work.ko
    const home=lang==='ko'?'https://databrew.co.kr/':'https://databrew.co.kr/en/'
    const label=lang==='ko'?'databrew 홈 (새 탭)':'databrew home (opens in new tab)'
    for(const link of [logo,publisherLink]){
      link.href=home
      link.target='_blank'
      link.rel='noopener'
      link.title=label
      link.setAttribute('aria-label',label)
    }
    logo.setAttribute('aria-label',label+' · '+(lang==='ko'?'브루멘터리':series)+' '+issue)
    return work[lang]+' · '+publisher
  }

  // Both fades follow the existing film clock. There is no timer to resume.
  const fade=(x,from,to)=>{
    const t=Math.min(1,Math.max(0,(x-from)/(to-from)))
    return t*t*(3-2*t)
  }
  function frame(progress,still){
    const t=still?1:progress
    studio.style.opacity=1-fade(t,.151,.215)
    word.style.opacity=fade(t,.003,.054)
    edition.style.opacity=fade(t,.029,.086)
    logo.style.setProperty('--bm-reveal',fade(t,.198,.246))
  }
  return {language,frame}
}
