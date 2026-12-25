/** Public intake submits applications only. */
;(() => {
  const form = document.querySelector('.trial-form')
  const button = form.querySelector('button[type=submit]')
  const original = button.textContent
  const error = form.querySelector('[role=alert]')
  const complete = document.querySelector('.trial-done')
  const title = document.querySelector('#trial-title')
  const dialog = document.querySelector('#trial-dialog')
  function openFromLink() {
    if (location.hash !== '#trial-invite') return
    if (!dialog.open) dialog.showModal()
    history.replaceState(history.state, '', location.pathname + location.search)
  }
  window.addEventListener('hashchange', openFromLink)
  openFromLink()
  const messages = {
    LIMIT:'操作过于频繁，请 10 分钟后再试。',
    INVALID:'请检查填写的信息，确认邮箱格式正确。',
  }
  complete.querySelector('button').onclick = () => dialog.close()
  dialog.addEventListener('close', () => {
    if (complete.hidden) return
    title.textContent = '预约体验'
    complete.hidden = true
    complete.querySelector('strong').textContent = ''
    form.hidden = false
  })
  form.onsubmit = async event => {
    event.preventDefault()
    if (button.disabled) return
    const fields = Object.fromEntries(new FormData(form))
    const data = {...fields,consent:fields.consent==='on',action:'apply'}
    error.textContent=''
    button.disabled=true
    button.textContent='正在提交…'
    try {
      const response = await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify(data),credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(30000)})
      const reply = await response.json()
      if (reply.ok === false && Object.hasOwn(messages,reply.code)) {error.textContent=messages[reply.code];return}
      if (!response.ok || reply.ok!==true || !reply.data?.received) throw Error('Unknown outcome')
      form.reset()
      form.hidden=true
      title.textContent='申请已提交'
      complete.querySelector('strong').textContent=fields.email
      complete.hidden=false
      complete.querySelector('button')?.focus()
    } catch (_error) {
      error.textContent='提交结果未确认。请稍后重试，或通过下方微信联系。'
    } finally {button.disabled=false;button.textContent=original}
  }
})()
