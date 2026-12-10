const reportDialog = document.querySelector('#report-viewer')
const reportFrame = reportDialog.querySelector('iframe')
const storyDialog = document.querySelector('#story-viewer')
const expandedMovie = storyDialog.querySelector('video')
const stories = [...document.querySelectorAll('[data-story]')]
const visibleStories = new Set()
let selectedMovie

function syncStories() {
  const reading = document.hidden || reduced.matches || storyDialog.open || reportDialog.open || viewer.open
  for (const story of stories) {
    const video = story.querySelector('video')
    if (!reading && visibleStories.has(story)) {
      video.play().catch(() => { /* The static frame still opens the demonstration. */ })
    } else {
      video.pause()
      if (reduced.matches && video.currentTime > 0) video.load()
    }
  }
}
for (const story of stories) {
  story.querySelector('.demo-screen').addEventListener('click', () => {
    if (story.dataset.story === 'research') {
      reportFrame.src = 'media/lenovo-esg.html'
      reportDialog.showModal()
      return
    }
    storyDialog.dataset.layout = story.dataset.story === 'client' ? 'wide' : 'portrait'
    selectedMovie = story.querySelector('video')
    storyDialog.querySelector('strong').textContent = story.querySelector('h3').textContent
    expandedMovie.src = selectedMovie.currentSrc || selectedMovie.querySelector('source').src
    expandedMovie.currentTime = selectedMovie.currentTime
    storyDialog.showModal()
    expandedMovie.play().catch(() => { /* Playback is available through the native controls. */ })
  })
}
for (const dialog of [reportDialog, storyDialog]) {
  dialog.querySelector('button').addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close() })
}
reportDialog.addEventListener('close', () => reportFrame.removeAttribute('src'))
storyDialog.addEventListener('close', () => {
  expandedMovie.pause()
  if (selectedMovie && expandedMovie.readyState > 0 && !reduced.matches) {
    selectedMovie.currentTime = expandedMovie.currentTime
  }
  selectedMovie = undefined
  expandedMovie.removeAttribute('src')
  expandedMovie.load()
})
const watchStories = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) visibleStories.add(entry.target)
    else visibleStories.delete(entry.target)
  }
  syncStories()
}, {threshold:0.12})
stories.forEach(story => watchStories.observe(story))
document.addEventListener('visibilitychange', syncStories)
reduced.addEventListener('change', syncStories)
for (const dialog of [reportDialog, storyDialog, viewer]) {
  new MutationObserver(syncStories).observe(dialog, {attributes:true,attributeFilter:['open']})
}
