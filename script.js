const JUMPSCARE_DURATION_MS = 2000;
const END_TIMER_SECONDS = 20;

const startOverlay = document.getElementById('start-overlay');
const startBtn = document.getElementById('start-btn');
const videoContainer = document.getElementById('video-container');
const mainVideo = document.getElementById('main-video');
const jumpscareContainer = document.getElementById('jumpscare-container');
const jumpscareAudio = document.getElementById('jumpscare-audio');
const endScreen = document.getElementById('end-screen');
const endTimer = document.getElementById('end-timer');
const endMusic = document.getElementById('end-music');
const restartBtn = document.getElementById('restart-btn');
const finalVideoContainer = document.getElementById('final-video-container');
const finalVideo = document.getElementById('final-video');

let endCountdownId = null;
let jumpscareTimeoutId = null;

function formatTime(totalSeconds) {
  const safeSeconds = Math.max(0, totalSeconds);
  const mins = String(Math.floor(safeSeconds / 60)).padStart(2, '0');
  const secs = String(safeSeconds % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

function stopJumpscareAudio() {
  if (jumpscareTimeoutId !== null) {
    window.clearTimeout(jumpscareTimeoutId);
    jumpscareTimeoutId = null;
  }
  jumpscareAudio.pause();
  jumpscareAudio.currentTime = 0;
}

function stopEndTimer() {
  if (endCountdownId !== null) {
    window.clearInterval(endCountdownId);
    endCountdownId = null;
  }
  endMusic.pause();
  endMusic.currentTime = 0;
}

async function playFinalVideo() {
  showScreen(finalVideoContainer);
  finalVideo.currentTime = 0;

  try {
    await finalVideo.play();
  } catch (err) {
    console.error('Errore riproduzione videofinale.mp4:', err);
  }
}

async function startEndTimer(seconds = END_TIMER_SECONDS) {
  stopEndTimer();
  let remaining = seconds;
  endTimer.textContent = formatTime(remaining);

  endMusic.currentTime = 0;
  endMusic.volume = 0.7;
  try {
    await endMusic.play();
  } catch (err) {
    console.error('Errore riproduzione timer.mp3:', err);
  }

  endCountdownId = window.setInterval(() => {
    remaining -= 1;
    endTimer.textContent = formatTime(remaining);

    if (remaining <= 0) {
      stopEndTimer();
      playFinalVideo();
    }
  }, 1000);
}

function showScreen(target) {
  startOverlay.hidden = target !== startOverlay;
  videoContainer.hidden = target !== videoContainer;
  jumpscareContainer.hidden = target !== jumpscareContainer;
  endScreen.hidden = target !== endScreen;
  finalVideoContainer.hidden = target !== finalVideoContainer;

  if (target === endScreen) {
    startEndTimer(END_TIMER_SECONDS);
  } else {
    stopEndTimer();
  }
}

startBtn.addEventListener('click', async () => {
  stopJumpscareAudio();
  showScreen(videoContainer);
  mainVideo.currentTime = 0;

  try {
    await mainVideo.play();
  } catch (err) {
    console.error('Errore riproduzione video.mp4:', err);
  }
});

mainVideo.addEventListener('ended', async () => {
  stopJumpscareAudio();
  showScreen(jumpscareContainer);

  jumpscareAudio.currentTime = 0;
  jumpscareAudio.volume = 1;
  try {
    await jumpscareAudio.play();
  } catch (err) {
    console.error('Errore riproduzione aduioiniziale.wav:', err);
  }

  jumpscareTimeoutId = window.setTimeout(() => {
    stopJumpscareAudio();
    showScreen(endScreen);
  }, JUMPSCARE_DURATION_MS);
});

restartBtn.addEventListener('click', () => {
  stopJumpscareAudio();
  stopEndTimer();
  mainVideo.pause();
  mainVideo.currentTime = 0;
  finalVideo.pause();
  finalVideo.currentTime = 0;
  showScreen(startOverlay);
});