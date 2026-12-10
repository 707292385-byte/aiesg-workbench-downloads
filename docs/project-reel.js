(() => {
  const rail = document.querySelector('.project-reel')
  const track = rail.querySelector('ol')
  const cards = [...track.children]
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let visible = false
  let pointerDown = false
  let timer
  let settled

  // Keep a complete sequence on either side for swipes across the last card.
  function copy(card) {
    const duplicate = card.cloneNode(true)
    duplicate.setAttribute('aria-hidden', 'true')
    const button = duplicate.querySelector('button')
    button.tabIndex = -1
    button.addEventListener('click', () => card.querySelector('button').click())
    return duplicate
  }
  cards.forEach((card, index) => { card.dataset.frame = index })
  track.prepend(...cards.map(copy))
  track.append(...cards.map(copy))

  const first = track.firstElementChild
  const step = () => cards[1].offsetLeft - cards[0].offsetLeft
  const start = () => cards[0].offsetLeft - first.offsetLeft
  const restingIndex = () => Math.round((rail.scrollLeft - start()) / step())
  function show(index, animate) {
    rail.scrollTo({left:start() + index * step(), behavior:animate && !reduced.matches ? 'smooth' : 'instant'})
  }
  function schedule() {
    clearTimeout(timer)
    if (visible && !pointerDown && !document.hidden && !reduced.matches &&
        !rail.matches(':focus-within') && !document.querySelector('dialog[open]')) {
      timer = setTimeout(() => show(restingIndex() + 1, true), 3200)
    }
  }
  function onRest() {
    if (pointerDown) return
    const index = restingIndex()
    if (index < 0 || index >= cards.length) show((index % cards.length + cards.length) % cards.length, false)
    schedule()
  }
  show(0, false)
  rail.addEventListener('scroll', () => {
    clearTimeout(timer)
    clearTimeout(settled)
    settled = setTimeout(onRest, 180)
  }, {passive:true})
  rail.addEventListener('pointerdown', () => { pointerDown = true; schedule() })
  function release() {
    if (!pointerDown) return
    pointerDown = false
    schedule()
  }
  window.addEventListener('pointerup', release)
  window.addEventListener('pointercancel', release)
  rail.addEventListener('focusin', schedule)
  rail.addEventListener('focusout', () => queueMicrotask(schedule))
  rail.addEventListener('keydown', event => {
    if (event.target !== rail || !['ArrowRight','ArrowLeft','Home','End'].includes(event.key)) return
    event.preventDefault()
    if (event.key === 'Home') show(0, true)
    else if (event.key === 'End') show(cards.length - 1, true)
    else show(restingIndex() + (event.key === 'ArrowRight' ? 1 : -1), true)
  })
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    schedule()
  }, {threshold:0.2}).observe(rail)
  reduced.addEventListener('change', schedule)
  document.addEventListener('visibilitychange', schedule)
  document.querySelectorAll('dialog').forEach(dialog =>
    new MutationObserver(schedule).observe(dialog,{attributes:true,attributeFilter:['open']}))
})()
