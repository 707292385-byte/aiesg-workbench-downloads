/** Invitations sent before the move can still be redeemed on the Tencent-hosted page. */
const link = document.querySelector('main a')
const copy = document.querySelector('main button')
const match = /^#[a-f0-9]{64}\.([a-f0-9]{64})$/.exec(location.hash)
history.replaceState(null, '', location.pathname)
if (match) {
  const token = match[1]
  link.hash = token
  if (navigator.clipboard) {
    copy.hidden = false
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(token)
        location.replace(link.href)
      } catch (_error) {
        document.querySelector('#help').textContent = '请复制邮件里的完整激活链接，前往腾讯云后粘贴到激活码输入框。'
        copy.hidden = true
      }
    }
  }
}
