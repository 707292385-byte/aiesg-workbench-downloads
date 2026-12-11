(() => {
  const rail = document.querySelector('.project-reel')
  const track = rail.querySelector('ol')
  const cards = [...track.children]
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let visible = false
  let pointerDown = false
  let frame
  let resumeTimer
  let gestureUntil = 0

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
    cancelAnimationFrame(frame)
    if (!visible || pointerDown || document.hidden || reduced.matches ||
        rail.matches(':focus-within') || document.querySelector('dialog[open]') || performance.now() < gestureUntil) return
    let last = performance.now()
    const width = step()
    const span = start()
    let position = rail.scrollLeft
    function advance(now) {
      position += width * Math.min(Math.max(now - last, 0), 80) / 3200
      last = now
      if (position >= span * 2) position -= span
      if (position < span) position += span
      rail.scrollLeft = position
      frame = requestAnimationFrame(advance)
    }
    frame = requestAnimationFrame(advance)
  }
  function deferUntilSettled() {
    cancelAnimationFrame(frame)
    clearTimeout(resumeTimer)
    gestureUntil = performance.now() + 700
    resumeTimer = setTimeout(schedule, 720)
  }
  show(0, false)
  new ResizeObserver(schedule).observe(rail)
  rail.addEventListener('wheel', deferUntilSettled, {passive:true})
  rail.addEventListener('pointerdown', () => { pointerDown = true; schedule() })
  function release() {
    if (!pointerDown) return
    pointerDown = false
    deferUntilSettled()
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
