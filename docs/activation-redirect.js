/** Invitations sent before the move can still be redeemed on the Tencent-hosted page. */
const link = document.querySelector('main a')
const match = /^#[a-f0-9]{64}\.([a-f0-9]{64})$/.exec(location.hash)
history.replaceState(null, '', location.pathname)
if (match) {
  link.hash = match[1]
  link.hidden = false
  document.querySelector('#help').hidden = true
  location.replace(link.href)
}
