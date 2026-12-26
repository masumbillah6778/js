/* =====================================
   SETTINGS
===================================== */

const MUSIC_VOLUME = 0.15;

const SPEECH_RATE = 0.9;
const SPEECH_PITCH = 1;
const SPEECH_VOLUME = 1;

/* =====================================
   ELEMENTS
===================================== */

const readText = document.getElementById("readText");
const playButton = document.getElementById("playButton");
const music = document.getElementById("bgMusic");

const progressFill = document.getElementById("progressFill");
const progressLabel = document.getElementById("progressLabel");

/* =====================================
   VARIABLES
===================================== */

let sentences = [];
let currentIndex = 0;

let isPlaying = false;
let isPaused = false;
let currentUtterance = null;

/* =====================================
   BANGLA NUMBER
===================================== */

function banglaNumber(number) {
  return String(number).replace(/[0-9]/g, digit =>
    "০১২৩৪৫৬৭৮৯"[digit]
  );
}

/* =====================================
   PREPARE TEXT
===================================== */

function prepareText() {

  const originalText = readText.textContent.trim();

  const parts = originalText.match(
    /[^।?!;]+[।?!;]+|[^।?!;]+$/g
  ) || [];

  sentences = parts.map(item => item.trim()).filter(Boolean);

  readText.innerHTML = "";

  sentences.forEach((sentence, index) => {

    const span = document.createElement("span");

    span.className = "sentence";
    span.textContent = sentence;

    span.dataset.index = index;

    readText.appendChild(span);

    if (index < sentences.length - 1) {
      readText.appendChild(document.createTextNode(" "));
    }

  });

  updateProgress(0);
}

/* =====================================
   UPDATE PROGRESS
===================================== */

function updateProgress(index) {

  const total = sentences.length;

  const current = total === 0 ? 0 : Math.min(index + 1, total);

  const percent = total === 0 ? 0 : (current / total) * 100;

  progressFill.style.width = percent + "%";

  progressLabel.textContent =
    "পড়া হচ্ছে " +
    banglaNumber(current) +
    "/" +
    banglaNumber(total);
}

/* =====================================
   HIGHLIGHT SENTENCE
===================================== */

function highlightSentence(index) {

  document.querySelectorAll(".sentence").forEach(span => {
    span.classList.remove("active");
  });

  const activeSentence = document.querySelector(
    '.sentence[data-index="' + index + '"]'
  );

  if (activeSentence) {

    activeSentence.classList.add("active");

    activeSentence.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });

  }

  updateProgress(index);
}

/* =====================================
   SPEAK SENTENCE
===================================== */

function speakSentence() {

  if (!isPlaying || isPaused) return;

  if (currentIndex >= sentences.length) {
    finishReading();
    return;
  }

  const text = sentences[currentIndex];

  highlightSentence(currentIndex);

  currentUtterance = new SpeechSynthesisUtterance(text);

  currentUtterance.lang = "bn-BD";
  currentUtterance.rate = SPEECH_RATE;
  currentUtterance.pitch = SPEECH_PITCH;
  currentUtterance.volume = SPEECH_VOLUME;

  currentUtterance.onend = function() {

    if (!isPlaying || isPaused) return;

    currentIndex++;

    if (currentIndex < sentences.length) {
      speakSentence();
    } else {
      finishReading();
    }

  };

  currentUtterance.onerror = function(event) {

    if (event.error === "interrupted" ||
        event.error === "canceled") {
      return;
    }

    console.log("Speech error:", event.error);

  };

  speechSynthesis.speak(currentUtterance);
}

/* =====================================
   START READING
===================================== */

function startReading() {

  if (!sentences.length) return;

  speechSynthesis.cancel();

  currentIndex = 0;

  isPlaying = true;
  isPaused = false;

  playButton.textContent = "Ⅱ";

  music.volume = MUSIC_VOLUME;

  music.play().catch(error => {
    console.log("Music playback:", error);
  });

  speakSentence();
}

/* =====================================
   PAUSE READING
===================================== */

function pauseReading() {

  if (!isPlaying || isPaused) return;

  speechSynthesis.pause();

  music.pause();

  isPaused = true;

  playButton.textContent = "▶";
}

/* =====================================
   RESUME READING
===================================== */

function resumeReading() {

  if (!isPlaying || !isPaused) return;

  speechSynthesis.resume();

  music.play().catch(error => {
    console.log("Music playback:", error);
  });

  isPaused = false;

  playButton.textContent = "Ⅱ";
}

/* =====================================
   FINISH READING
===================================== */

function finishReading() {

  isPlaying = false;
  isPaused = false;

  speechSynthesis.cancel();

  music.pause();

  playButton.textContent = "▶";

  document.querySelectorAll(".sentence").forEach(span => {
    span.classList.remove("active");
  });

  progressFill.style.width = "100%";

  progressLabel.textContent =
    "পড়া শেষ " +
    banglaNumber(sentences.length) +
    "/" +
    banglaNumber(sentences.length);

}

/* =====================================
   PLAY / PAUSE BUTTON
===================================== */

playButton.addEventListener("click", function() {

  if (!isPlaying) {

    startReading();

  } else if (isPaused) {

    resumeReading();

  } else {

    pauseReading();

  }

});

/* =====================================
   INITIALIZE
===================================== */

music.volume = MUSIC_VOLUME;

prepareText();
