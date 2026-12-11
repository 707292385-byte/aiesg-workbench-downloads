(() => {
  const scene = document.querySelector('.workspace-scene')
  const home = scene.querySelector('.workspace-home')
  const windows = [...scene.querySelectorAll('.mini-tool')]
  const cursor = scene.querySelector('.scene-cursor')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  if (motion.matches) return
  scene.classList.add('prepared')
  let timers = []
  function finish() {
    timers.forEach(clearTimeout)
    timers = []
    scene.classList.remove('prepared', 'running', 'merging')
    observer.disconnect()
    motion.removeEventListener('change', finish)
  }
  function focusWindow(index) {
    const window = windows[index]
    windows.forEach(item => item.classList.toggle('front', item === window))
    cursor.style.left = window.offsetLeft + window.offsetWidth * .16 + 'px'
    cursor.style.top = window.offsetTop + 'px'
  }
  const observer = new IntersectionObserver(async ([entry]) => {
    if (!entry.isIntersecting) return
    observer.disconnect()
    try { await home.decode() } catch { finish(); return }
    if (motion.matches || !scene.classList.contains('prepared')) return
    scene.classList.add('running')
    focusWindow(0)
    timers = [1, 2, 3, 4].map((index) => setTimeout(() => focusWindow(index), index * 560))
    timers.push(setTimeout(() => scene.classList.add('merging'), 3040), setTimeout(finish, 4160))
  }, {threshold:.3})
  motion.addEventListener('change', finish)
  observer.observe(scene)
})()
