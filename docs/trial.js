/** Both pages submit to the same origin-restricted trial service. Only activation uses a URL fragment. */
;(() => {
  const form = document.querySelector('.trial-form')
  const activate = form.id === 'activate'
  const button = form.querySelector('button[type=submit]')
  const original = button.textContent
  const error = form.querySelector('[role=alert]')
  const complete = document.querySelector('.trial-done')
  const title = document.querySelector(activate ? 'h1' : '#trial-title')
  const dialog = document.querySelector('#trial-dialog')
  const messages = {
    LIMIT:'操作过于频繁，请 10 分钟后再试。',
    INVALID:'请检查填写的信息，确认邮箱格式正确。',
    LINK:'链接已失效或已使用。已激活请直接登录，否则请联系管理员重新邀请。',
    PASSWORD:'请检查密码长度和字符组合，可使用英文符号 ! @ # _ -。',
    CHECK:'激活结果待核对，请先尝试登录，或联系管理员。',
  }
  let claim
  if (activate) {
    window.addEventListener('hashchange', () => { if (location.hash) location.reload() })
    claim = /^#([0-9a-f]{64})\.([0-9a-f]{64})$/.exec(location.hash)
    history.replaceState(null,'',location.pathname)
    if (!claim) { error.textContent = messages.LINK; return }
    button.disabled = false
  } else {
    complete.querySelector('button').onclick = () => dialog.close()
    dialog.addEventListener('close', () => {
      if (complete.hidden) return
      title.textContent = '预约体验'
      complete.hidden = true
      complete.querySelector('strong').textContent = ''
      form.hidden = false
    })
  }
  form.onsubmit = async event => {
    event.preventDefault()
    if (button.disabled) return
    const fields = Object.fromEntries(new FormData(form))
    if (activate && fields.password !== fields.confirm) { error.textContent='两次输入的密码不一致。'; return }
    const data = activate ? {action:'activate', id:claim[1], token:claim[2], password:fields.password}
      : {...fields,consent:fields.consent==='on',action:'apply'}
    error.textContent=''
    button.disabled=true
    button.textContent=activate?'正在激活…':'正在提交…'
    try {
      const response = await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify(data),credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(30000)})
      const reply = await response.json()
      if (reply.ok === false && Object.hasOwn(messages,reply.code)) {error.textContent=messages[reply.code];return}
      if (!response.ok || reply.ok!==true || (activate ? !reply.data?.username : !reply.data?.received)) throw Error('Unknown outcome')
      form.reset()
      form.hidden=true
      title.textContent=activate?'账号已激活':'申请已提交'
      complete.querySelector('strong').textContent=activate?reply.data.username:fields.email
      complete.hidden=false
      complete.querySelector('button')?.focus()
      claim=null
    } catch (_error) {
      error.textContent=activate?'暂时无法确认激活结果，请尝试登录或重新打开邀请邮件。':'提交结果未确认。请稍后重试，或通过下方微信联系。'
    } finally {button.disabled=false;button.textContent=original}
  }
})()
