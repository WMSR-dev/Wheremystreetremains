export function startTimed() {
  const audios = document.querySelectorAll('.frame audio, .frame video');

  for (let i = 0; i < audios.length; i++) {
    const audio = audios[i];
    const frame = audio.closest('.frame');
    const captions = frame.querySelectorAll('.caption.timed');
    const photos = frame.querySelectorAll('.chat-photo.timed');
    const piles = frame.querySelectorAll('.pile');

    audio.addEventListener('timeupdate', function () {
      // how far through the audio we are: 0 at the start, 1 at the end
      const progress = audio.currentTime / audio.duration;

      showCurrent(captions, progress);
      showUpTo(photos, progress);
      showPiles(piles, captions.length, progress);
    });
  }
}

// shows the one item that matches how far through we are, hides the rest
function showCurrent(items, progress) {
  const current = Math.floor(progress * items.length);

  for (let i = 0; i < items.length; i++) {
    if (i === current) {
      items[i].classList.add('showing');
    } else {
      items[i].classList.remove('showing');
    }
  }
}

function showUpTo(items, progress) {
  const current = Math.floor(progress * (items.length + 1)) - 1;
  for (let i = 0; i < items.length; i++){
    if (i <= current) {
      items[i].classList.add('showing');

    } else {
      items[i].classList.remove('showing');
    }
  }
}

function showPiles(piles, captionCount, progress) {
  const current = Math.floor(progress * captionCount);

  for (let i = 0; i < piles.length; i++) {
    const from = Number(piles[i].dataset.caption);

    if (current >= from) {
      piles[i].classList.add('showing');
    } else {
      piles[i].classList.remove('showing');
    }
  }
}
