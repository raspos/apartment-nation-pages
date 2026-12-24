// Match the databrew hub's per-tab session count. Only the published edition
// can increment this work's total. Never send the page URL or a visitor ID.
;(() => {
  const box = document.getElementById('visits')
  if (!box || location.origin !== 'https://aptnation.databrew.co.kr' || window.top !== window) return
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1' ||
      /bot|spider|crawler|preview|prerender/i.test(navigator.userAgent)) return

  const key = 'databrew_pv_aptnation'
  const flag = 'pv_' + key
  async function show() {
    if (document.hidden) {
      document.addEventListener('visibilitychange', show, {once: true})
      return
    }
    let hit = false
    try {
      if (/(?:^|;\s*)databrew_analytics_(admin=1|consent=denied)(?:;|$)/.test(document.cookie)) return
      if (!navigator.webdriver && !sessionStorage.getItem(flag)) {
        sessionStorage.setItem(flag, '1')
        hit = true
      }
    } catch { /* Read only if session storage is unavailable. */ }
    const timeout = new AbortController()
    const id = setTimeout(() => timeout.abort(), 6000)
    try {
      const action = hit ? 'hit/' : 'get/'
      const response = await fetch('https://countapi.mileshilliard.com/api/v1/' + action + key, {
        credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', signal: timeout.signal
      })
      if (!response.ok) return
      const {value} = await response.json()
      if (!(typeof value === 'string' && /^\d+$/.test(value)) && typeof value !== 'number') return
      if (!Number.isSafeInteger(Number(value)) || Number(value) < 0) return
      box.querySelector('[data-total]').textContent = Number(value).toLocaleString('en-US')
      box.hidden = false
    } catch { /* An unavailable count stays out of the film. */ }
    finally { clearTimeout(id) }
  }
  if (document.readyState === 'complete') show()
  else addEventListener('load', show, {once: true})
})()
