const filters = document.querySelectorAll('.filter');
const pins = document.querySelectorAll('.pin');
filters.forEach(button => button.addEventListener('click', () => {
  filters.forEach(item => item.classList.remove('active'));
  button.classList.add('active');
  const category = button.dataset.filter;
  pins.forEach(pin => pin.classList.toggle('hide', category !== 'all' && pin.dataset.category !== category));
}));

const modal = document.getElementById('modal');
const modalImage = document.getElementById('modal-image');
const modalTitle = document.getElementById('modal-title');
const modalNote = document.getElementById('modal-note');
pins.forEach(pin => pin.addEventListener('click', () => {
  modalImage.src = pin.dataset.image;
  modalTitle.textContent = pin.dataset.title;
  modalNote.textContent = pin.dataset.note;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}));
function closeModal(){
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}
document.querySelector('.modal-close').addEventListener('click', closeModal);
modal.addEventListener('click', event => { if(event.target === modal) closeModal(); });
document.addEventListener('keydown', event => { if(event.key === 'Escape') closeModal(); });

// Mobile menu: opens from the glass-style top button and closes after navigation.
const menuToggle = document.getElementById('menu-toggle');
const mainNav = document.getElementById('main-nav');
function setMenu(open){
  menuToggle.setAttribute('aria-expanded', String(open));
  mainNav.classList.toggle('open', open);
}
menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('click', event => {
  if (!mainNav.contains(event.target) && !menuToggle.contains(event.target)) setMenu(false);
});

// Mobile dock active state follows the selected section.
document.querySelectorAll('.dock-link').forEach(link => link.addEventListener('click', () => {
  document.querySelectorAll('.dock-link').forEach(item => item.classList.remove('selected'));
  link.classList.add('selected');
}));

// Soft reveal on scroll.
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if(entry.isIntersecting){
      entry.target.classList.add('seen');
      observer.unobserve(entry.target);
    }
  });
}, {threshold: 0.12});
document.querySelectorAll('.pin, .note-card').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(18px)';
  el.style.transition = 'opacity .7s ease, transform .7s ease';
  observer.observe(el);
});
const revealStyle = document.createElement('style');
revealStyle.textContent = '.seen{opacity:1!important;transform:translateY(0)!important}';
document.head.appendChild(revealStyle);


// Music player prototype: all controls work as interface controls, but no audio is loaded yet.
const playBtn = document.getElementById('play-btn');
const playSymbol = document.getElementById('play-symbol');
const playerMessage = document.getElementById('player-message');
const playerStatus = document.getElementById('player-status');
const progressTrack = document.getElementById('progress-track');
const progressFill = document.getElementById('progress-fill');
const progressKnob = document.getElementById('progress-knob');
const currentTime = document.getElementById('current-time');
const volumeControl = document.getElementById('volume-control');
const volumeValue = document.getElementById('volume-value');
const shuffleBtn = document.getElementById('shuffle-btn');
const repeatBtn = document.getElementById('repeat-btn');
const lyricsToggle = document.getElementById('lyrics-toggle');
const lyricsFull = document.getElementById('lyrics-full');
let playerPlaying = false;
let progress = 0;
let shuffleOn = false;
let repeatOn = false;

function formatTime(seconds){
  const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
  const secs = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${mins}:${secs}`;
}
function updateProgress(value){
  progress = Math.max(0, Math.min(100, value));
  progressFill.style.width = `${progress}%`;
  progressKnob.style.left = `${progress}%`;
  progressTrack.setAttribute('aria-valuenow', String(Math.round(progress)));
  // A visual-only demo timeline; no real audio duration is implied.
  currentTime.textContent = formatTime(progress * 2.15);
}
function setPlaying(next){
  playerPlaying = next;
  playSymbol.textContent = next ? 'Ⅱ' : '▶';
  playBtn.setAttribute('aria-label', next ? 'Пауза' : 'Воспроизвести');
  playBtn.classList.toggle('is-playing', next);
  playerStatus.textContent = next ? 'DEMO MODE' : 'ПЛЕЙЛИСТ ПОКА ПУСТ';
  playerMessage.textContent = next
    ? 'Демо-режим: интерфейс активен, аудиофайл пока не добавлен.'
    : 'Воспроизведение остановлено. Когда добавим аудио, кнопка будет запускать трек.';
  document.getElementById('album-art').classList.toggle('playing', next);
}
playBtn.addEventListener('click', () => setPlaying(!playerPlaying));
document.getElementById('track-dynasty').addEventListener('click', () => {
  updateProgress(0);
  setPlaying(false);
  document.getElementById('track-title').textContent = 'Династия';
  playerMessage.textContent = 'Выбран трек «Династия». Аудио пока не загружено — можно открыть текст ниже.';
  document.getElementById('track-dynasty').classList.add('active-track');
});
document.getElementById('prev-btn').addEventListener('click', () => {
  updateProgress(0);
  setPlaying(false);
  playerMessage.textContent = 'Это первый трек плейлиста — предыдущих пока нет.';
});
document.getElementById('next-btn').addEventListener('click', () => {
  updateProgress(0);
  setPlaying(false);
  playerMessage.textContent = 'Пока это единственный трек. Новые песни появятся здесь позже.';
});
shuffleBtn.addEventListener('click', () => {
  shuffleOn = !shuffleOn;
  shuffleBtn.classList.toggle('on', shuffleOn);
  playerMessage.textContent = shuffleOn ? 'Перемешивание включено — применится, когда появятся другие треки.' : 'Перемешивание выключено.';
});
repeatBtn.addEventListener('click', () => {
  repeatOn = !repeatOn;
  repeatBtn.classList.toggle('on', repeatOn);
  playerMessage.textContent = repeatOn ? 'Повтор включён — настройка сохранится для будущего воспроизведения.' : 'Повтор выключен.';
});
function seekFromPointer(event){
  const rect = progressTrack.getBoundingClientRect();
  updateProgress(((event.clientX - rect.left) / rect.width) * 100);
  playerMessage.textContent = 'Позиция демо-шкалы изменена. Аудио пока не загружено.';
}
progressTrack.addEventListener('click', seekFromPointer);
progressTrack.addEventListener('keydown', event => {
  if(event.key === 'ArrowRight'){ event.preventDefault(); updateProgress(progress + 5); }
  if(event.key === 'ArrowLeft'){ event.preventDefault(); updateProgress(progress - 5); }
});
volumeControl.addEventListener('input', () => {
  volumeValue.textContent = `${volumeControl.value}%`;
  playerMessage.textContent = `Уровень громкости интерфейса: ${volumeControl.value}%. Звук появится после добавления аудио.`;
});
lyricsToggle.addEventListener('click', () => {
  const opening = lyricsFull.hidden;
  lyricsFull.hidden = !opening;
  lyricsToggle.setAttribute('aria-expanded', String(opening));
  lyricsToggle.innerHTML = opening ? 'скрыть текст <span>−</span>' : 'открыть текст <span>＋</span>';
});
