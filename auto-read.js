
/* =====================================
   CUSTOM SETTINGS
===================================== */

// Background MP3 URL
const MUSIC_URL = "https://example.com/music.mp3";

// Music volume (0.0 - 1.0)
const MUSIC_VOLUME = 0.15;

// Speech settings
const SPEECH_RATE = 0.9;
const SPEECH_PITCH = 1;
const SPEECH_VOLUME = 1;


/* =====================================
   ELEMENTS
===================================== */

const playBtn = document.getElementById("playBtn");
const bgMusic = document.getElementById("bgMusic");
const readText = document.getElementById("readText");

const progressLabel =
  document.getElementById("progressLabel");

const progressFill =
  document.getElementById("progressFill");

bgMusic.src = MUSIC_URL;
bgMusic.volume = Math.max(0, Math.min(1, MUSIC_VOLUME));


/* =====================================
   BANGLA NUMBER
===================================== */

function banglaNumber(number) {
  return number.toLocaleString("bn-BD");
}


/* =====================================
   PREPARE TEXT
===================================== */

let sentences = [];

function prepareText() {

  const paragraphs = [...readText.querySelectorAll("p")];

  sentences = [];

  paragraphs.forEach(paragraph => {

    const originalText = paragraph.textContent;

    paragraph.innerHTML = "";

    const parts = originalText.match(
      /[^।?!;]+[।?!;]+|[^।?!;]+$/g
    ) || [];

    parts.forEach(part => {

      const leading = part.match(/^\s*/)?.[0] || "";
      const trailing = part.match(/\s*$/)?.[0] || "";

      const core = part.slice(
        leading.length,
        part.length - trailing.length
      ).trim();

      if (leading) {
        paragraph.appendChild(
          document.createTextNode(leading)
        );
      }

      if (core) {

        const span = document.createElement("span");

        span.className = "sentence";
        span.textContent = core;

        paragraph.appendChild(span);

        sentences.push({
          element: span,
          text: core
        });

      }

      if (trailing) {
        paragraph.appendChild(
          document.createTextNode(trailing)
        );
      }

    });

  });

  updateProgress(0);
}


/* =====================================
   READER VARIABLES
===================================== */

let currentIndex = 0;
let isPlaying = false;
let isPaused = false;
let sessionId = 0;


/* =====================================
   PROGRESS
===================================== */

function updateProgress(index) {

  const total = sentences.length;

  const current = total === 0
    ? 0
    : Math.min(index, total);

  const percentage = total === 0
    ? 0
    : (current / total) * 100;

  progressLabel.textContent =
    "পড়া হচ্ছে " +
    banglaNumber(current) +
    "/" +
    banglaNumber(total);

  progressFill.style.width = percentage + "%";
}


/* =====================================
   HIGHLIGHT
===================================== */

function highlightSentence(index) {

  sentences.forEach(item => {
    item.element.classList.remove("active");
  });

  const current = sentences[index];

  if (!current) return;

  current.element.classList.add("active");

  current.element.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });

  updateProgress(index + 1);
}


/* =====================================
   SPEAK SENTENCE
===================================== */

function speakSentence(index, session) {

  if (!isPlaying || session !== sessionId) return;

  if (index >= sentences.length) {
    finishReading();
    return;
  }

  currentIndex = index;

  const current = sentences[index];

  highlightSentence(index);

  const utterance = new SpeechSynthesisUtterance(
    current.text
  );

  utterance.lang = "bn-BD";
  utterance.rate = SPEECH_RATE;
  utterance.pitch = SPEECH_PITCH;
  utterance.volume = SPEECH_VOLUME;

  utterance.onend = function() {

    if (!isPlaying || session !== sessionId) return;

    speakSentence(index + 1, session);
  };

  utterance.onerror = function(event) {

    if (session !== sessionId) return;

    if (
      event.error === "canceled" ||
      event.error === "interrupted"
    ) return;

    finishReading();
  };

  speechSynthesis.speak(utterance);
}


/* =====================================
   START
===================================== */

async function startReading() {

  if (!("speechSynthesis" in window)) return;

  if (sentences.length === 0) return;

  isPlaying = true;
  isPaused = false;

  const session = ++sessionId;

  playBtn.textContent = "Ⅱ";

  try {
    await bgMusic.play();
  } catch (error) {
    console.log("Music error:", error);
  }

  if (!isPlaying || session !== sessionId) return;

  speechSynthesis.cancel();

  speakSentence(currentIndex, session);
}


/* =====================================
   PAUSE
===================================== */

function pauseReading() {

  isPlaying = false;
  isPaused = true;

  sessionId++;

  speechSynthesis.cancel();
  bgMusic.pause();

  playBtn.textContent = "▶";
}


/* =====================================
   RESUME
===================================== */

async function resumeReading() {

  isPlaying = true;
  isPaused = false;

  const session = ++sessionId;

  playBtn.textContent = "Ⅱ";

  try {
    await bgMusic.play();
  } catch (error) {}

  if (!isPlaying || session !== sessionId) return;

  speakSentence(currentIndex, session);
}


/* =====================================
   FINISH
===================================== */

function finishReading() {

  isPlaying = false;
  isPaused = false;

  sessionId++;

  speechSynthesis.cancel();

  bgMusic.pause();
  bgMusic.currentTime = 0;

  sentences.forEach(item => {
    item.element.classList.remove("active");
  });

  currentIndex = 0;

  playBtn.textContent = "▶";

  updateProgress(sentences.length);
}


/* =====================================
   BUTTON CONTROL
===================================== */

playBtn.addEventListener("click", function() {

  if (isPlaying) {
    pauseReading();
  } else if (isPaused) {
    resumeReading();
  } else {
    startReading();
  }

});


/* =====================================
   INITIALIZE
===================================== */

prepareText();


/* =====================================
   PAGE VISIBILITY
===================================== */

document.addEventListener("visibilitychange", function() {

  if (document.hidden && isPlaying) {
    pauseReading();
  }

});
