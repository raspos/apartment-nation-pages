// Move the existing citations, preserving translated text, links and live chart updates.
// The reader can open a note without changing the measured heights of the scroll scenes.
window.SourceNotes=(()=>{
  let current
  function close(){
    if(current)current.open=false
    current=null
  }
  function fold(node,...references){
    if(!node||node.closest('.source-fold'))return
    const panel=document.createElement('details')
    panel.className='source-fold'
    const summary=document.createElement('summary')
    const content=document.createElement('div')
    content.className='source-body'
    panel.append(summary,content)
    node.before(panel)
    content.append(...references,node)
    panel.addEventListener('toggle',()=>{
      if(!panel.open){if(panel===current)current=null;return}
      if(panel!==current)close()
      current=panel
      // Keep the note inside the viewport even on narrow portrait screens.
      content.style.removeProperty('--offset')
      panel.classList.remove('below')
      const rect=content.getBoundingClientRect()
      const shift=Math.min(0,innerWidth-rect.right-16)
      content.style.setProperty('--offset',Math.max(shift,16-rect.left)+'px')
      if(rect.top<document.querySelector('header').getBoundingClientRect().bottom)
        panel.classList.add('below')
    })
    return content
  }
  function render(en){
    close()
    // A short attribution stays with the model. Keep the original link,
    // pin and bilingual methodology together in its disclosure.
    const pin=document.querySelector('#hero .pin')
    const location=pin.querySelector(':scope > .location')
    if(location){
      const credit=pin.querySelector('.osm')
      const caption=document.createElement('span')
      caption.className='scene-label'
      pin.prepend(caption)
      const note=fold(pin.querySelector('.meta'),location)
      note.append(credit.cloneNode(true))
      credit.textContent='© OpenStreetMap'
    }
    pin.querySelector('.scene-label').textContent=en?'AI film':'AI 재구성'
    // Static footers survive language changes. Others are rebuilt by their chapter.
    document.querySelectorAll([
      '#timeline .rail-note > .rail-credit','#fifteen .dramatisation > .scene-credit',
      '.size-foot > p','.geo-bottom > p','.pp-source > span',
      '.br-gap .br-foot > span','.br-rise .br-foot > span','.br-record .br-foot > span:last-child',
      '.su-foot > .su-ref','#living .lv-source','.rn-garak .rn-copy > .rn-meta',
      '.later-foot > p', '.bottom-trail > a','.bottom-trail > .price-ref'
    ].join(',')).forEach(node=>fold(node))
    const block=document.querySelector('.rn-incheon')
    fold(block.querySelector('footer > a'),...block.querySelectorAll('.rn-copy > .rn-meta,.rn-district > .rn-meta:last-child'))
    const comparison=document.getElementById('comparison')
    const notes=fold(comparison.querySelector('footer > .source'),comparison.querySelector('.notes'))
      ||comparison.querySelector('footer .source-body')
    notes.querySelector('.su-ref')?.remove()
    notes.append(comparison.querySelector('#seoul-land .su-ref'))
    document.querySelectorAll('.source-fold > summary').forEach(node=>{
      node.textContent=en?'Sources':'출처'
    })
  }
  document.addEventListener('click',e=>{
    if(current&&!current.contains(e.target))close()
  })
  document.addEventListener('keydown',e=>{
    if(current&&e.key==='Escape'){
      current.querySelector('summary').focus({preventScroll:true})
      close()
      e.preventDefault()
    }
  })
  window.addEventListener('resize',close)
  return {render}
})()
