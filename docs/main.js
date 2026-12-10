const viewer = document.querySelector('#viewer')
const viewerImage = viewer.querySelector('img')
const canvas = viewer.querySelector('.viewer-scroll')
const sizeButton = document.querySelector('#image-size')
for (const button of document.querySelectorAll('[data-zoom]')) {
  button.addEventListener('click', () => {
    const figure = button.closest('figure')
    const image = button.querySelector('img') || figure.querySelector('img')
    viewerImage.src = button.dataset.full || image.currentSrc || image.src
    viewerImage.alt = image.alt
    document.querySelector('#viewer-title').textContent = image.alt
    canvas.classList.remove('original')
    sizeButton.textContent = '查看原尺寸'
    viewer.showModal()
    canvas.scrollTo(0, 0)
  })
}
sizeButton.addEventListener('click', () => {
  const original = canvas.classList.toggle('original')
  sizeButton.textContent = original ? '适应窗口' : '查看原尺寸'
})
document.querySelector('#close-viewer').addEventListener('click', () => viewer.close())
viewer.addEventListener('click', event => {if (event.target === viewer) viewer.close()})

const reduced = matchMedia('(prefers-reduced-motion: reduce)')

const wall = document.querySelector('.wall')
for(const belt of wall.querySelectorAll('.belt')) {
  const first = belt.firstElementChild
  function fillLane() {
    const width = first.getBoundingClientRect().width
    if (!width || reduced.matches) return
    const groups = Math.ceil(wall.clientWidth / width) + 1
    while (belt.children.length < groups) {
      const copy = first.cloneNode(true)
      copy.setAttribute('aria-hidden','true')
      copy.inert = true
      belt.append(copy)
    }
    belt.style.setProperty('--travel', -width + 'px')
  }
  new ResizeObserver(fillLane).observe(wall)
  new ResizeObserver(fillLane).observe(first)
  fillLane()
}
wall.classList.add('moving')
new IntersectionObserver(([entry]) => wall.classList.toggle('out', !entry.isIntersecting)).observe(wall)

const flowMap = document.querySelector('.flow-map')
const phases = [...flowMap.querySelectorAll('.phase')]
const steps = [...flowMap.querySelectorAll('.ai-route li')]
let tick = 0
let timer
let mapVisible = false
function highlight() {
  const phase = Math.floor(tick / steps.length)
  flowMap.style.setProperty('--signal-x', (10 + tick % steps.length * 20) + '%')
  phases.forEach((item,i) => item.classList.toggle('current', !reduced.matches && i === phase))
  steps.forEach((item,i) => item.classList.toggle('current', !reduced.matches && i === tick % steps.length))
}
function syncMap() {
  clearInterval(timer)
  highlight()
  if (!mapVisible || document.hidden || viewer.open || reduced.matches) return
  timer = setInterval(() => {
    tick = (tick + 1) % (steps.length * phases.length)
    highlight()
  }, 1050)
}
new IntersectionObserver(([entry]) => {mapVisible = entry.isIntersecting; syncMap()}).observe(flowMap)

reduced.addEventListener('change', syncMap)
document.addEventListener('visibilitychange', syncMap)
new MutationObserver(syncMap).observe(viewer,{attributes:true,attributeFilter:['open']})

const trialDialog = document.querySelector('#trial-dialog')
for (const button of document.querySelectorAll('[data-book-trial]')) {
  button.addEventListener('click', () => trialDialog.showModal())
}
trialDialog.addEventListener('click', event => {
  if (event.target !== trialDialog) return
  const box = trialDialog.getBoundingClientRect()
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) trialDialog.close()
})
