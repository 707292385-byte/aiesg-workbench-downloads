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

const trialDialog = document.querySelector('#trial-dialog')
for (const button of document.querySelectorAll('[data-book-trial]')) {
  button.addEventListener('click', () => trialDialog.showModal())
}
trialDialog.addEventListener('click', event => {
  if (event.target !== trialDialog) return
  const box = trialDialog.getBoundingClientRect()
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) trialDialog.close()
})

const wordmark = document.querySelector('.kinetic-mark')
const glyphs = [...wordmark.querySelectorAll('.mark-frame')]
let markVisible = false
let markTimer
function runWordmark() {
  clearTimeout(markTimer)
  function show(index) {
    wordmark.classList.toggle('expanded', glyphs[index].classList.contains('work-glyph'))
    glyphs.forEach((glyph, i) => glyph.classList.toggle('active', i === index))
    if (markVisible && !document.hidden && !reduced.matches) {
      const duration = index === 0 ? 1300 : index === glyphs.length - 1 ? 2300 : 680
      markTimer = setTimeout(() => show((index + 1) % glyphs.length), duration)
    }
  }
  show(reduced.matches ? glyphs.length - 1 : 0)
}
new IntersectionObserver(([entry]) => {
  markVisible = entry.isIntersecting
  runWordmark()
}).observe(wordmark)
document.addEventListener('visibilitychange', runWordmark)
reduced.addEventListener('change', runWordmark)
