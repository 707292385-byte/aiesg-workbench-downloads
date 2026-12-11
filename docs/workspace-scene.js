(() => {
  const scene = document.querySelector('.workspace-scene')
  const windows = [...scene.querySelectorAll('.mini-tool')]
  const cursor = scene.querySelector('.scene-cursor')
  const home = scene.querySelector('.workspace-home')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let visible = false
  let ready = false
  let timers = []

  function focusWindow(index) {
    const item = windows[index]
    windows.forEach((tool, i) => tool.classList.toggle('front', i === index))
    cursor.style.left = item.offsetLeft + item.offsetWidth * .16 + 'px'
    cursor.style.top = item.offsetTop + 'px'
  }

  function cycle() {
    timers = []
    scene.classList.remove('docked', 'reveal', 'leaving')
    focusWindow(0)
    windows.slice(1).forEach((_, i) => {
      timers.push(setTimeout(() => focusWindow(i + 1), (i + 1) * 620))
    })
    timers.push(
      setTimeout(() => scene.classList.add('docked'), 3200),
      setTimeout(() => scene.classList.add('reveal'), 4060),
      setTimeout(() => scene.classList.add('leaving'), 7560),
      setTimeout(cycle, 8000)
    )
  }

  function sync() {
    timers.forEach(clearTimeout)
    timers = []
    scene.classList.remove('docked', 'reveal', 'leaving')
    if (visible && ready && !document.hidden && !motion.matches) cycle()
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  }).observe(scene)
  home.decode().then(() => { ready = true; sync() }).catch(() => focusWindow(0))
  motion.addEventListener('change', sync)
  document.addEventListener('visibilitychange', sync)
})()
