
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
let isFinished = false;

let currentUtterance = null;
let sessionId = 0;

/* =====================================
   BANGLA NUMBER
===================================== */

function banglaNumber(number) {
  return String(number).replace(/[0-9]/g, digit =>
    "০১২৩৪৫৬৭৮৯"[digit]
  );
}

/* =====================================
   LOAD TEXT FILES
===================================== */

async function loadReadingText() {

  const linkedFiles = Array.from(
    readText.querySelectorAll("[data-text-url]")
  );

  // কোনো লিংক না থাকলেও সরাসরি লেখা কাজ করবে
  if (linkedFiles.length === 0) {
    prepareText();
    return;
  }

  // প্রতিটি লিংকের লেখা লোড
  for (const element of linkedFiles) {

    const url = element.dataset.textUrl;

    try {

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("HTTP " + response.status);
      }

      const html = await response.text();

      const template = document.createElement("template");
      template.innerHTML = html;

      element.replaceWith(template.content);

    } catch (error) {

      console.error("Text loading error:", url, error);

      // লিংক ব্যর্থ হলে শুধু ওই অংশ বাদ যাবে
      element.remove();

    }

  }

  // সরাসরি লেখা ও লোড হওয়া লেখা একসঙ্গে প্রস্তুত
  prepareText();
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

  updateProgress();
}

/* =====================================
   UPDATE PROGRESS
===================================== */

function updateProgress() {

  const total = sentences.length;

  const current = isFinished
    ? total
    : Math.min(currentIndex + 1, total);

  const percent = total === 0
    ? 0
    : (current / total) * 100;

  progressFill.style.width = percent + "%";

  progressLabel.textContent =
    (isFinished ? "পড়া শেষ " : "পড়া হচ্ছে ") +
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

  const activeSentence = readText.querySelector(
    '.sentence[data-index="' + index + '"]'
  );

  if (activeSentence) {

    activeSentence.classList.add("active");

    activeSentence.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });

  }

  updateProgress();
}

/* =====================================
   SPEAK SENTENCE
===================================== */

function speakSentence(mySession) {

  if (!isPlaying || isPaused) return;
  if (mySession !== sessionId) return;

  if (currentIndex >= sentences.length) {
    finishReading();
    return;
  }

  const text = sentences[currentIndex];

  highlightSentence(currentIndex);

  const utterance = new SpeechSynthesisUtterance(text);

  currentUtterance = utterance;

  utterance.lang = "bn-BD";
  utterance.rate = SPEECH_RATE;
  utterance.pitch = SPEECH_PITCH;
  utterance.volume = SPEECH_VOLUME;

  utterance.onend = function() {

    if (mySession !== sessionId) return;
    if (!isPlaying || isPaused) return;
    if (currentUtterance !== utterance) return;

    currentUtterance = null;

    currentIndex++;

    if (currentIndex < sentences.length) {
      speakSentence(mySession);
    } else {
      finishReading();
    }

  };

  utterance.onerror = function(event) {

    if (mySession !== sessionId) return;

    if (
      event.error === "interrupted" ||
      event.error === "canceled"
    ) {
      return;
    }

    console.log("Speech error:", event.error);

  };

  speechSynthesis.speak(utterance);
}

/* =====================================
   START READING
===================================== */

function startReading() {

  if (!sentences.length) return;

  if (isFinished) {
    currentIndex = 0;
    isFinished = false;
  }

  isPlaying = true;
  isPaused = false;

  playButton.textContent = "Ⅱ";

  music.volume = MUSIC_VOLUME;

  music.play().catch(error => {
    console.log("Music playback:", error);
  });

  const mySession = ++sessionId;

  speechSynthesis.cancel();

  setTimeout(() => {

    if (!isPlaying || isPaused) return;
    if (mySession !== sessionId) return;

    speakSentence(mySession);

  }, 200);
}

/* =====================================
   PAUSE READING
===================================== */

function pauseReading() {

  if (!isPlaying || isPaused) return;

  isPaused = true;
  isPlaying = false;

  sessionId++;

  speechSynthesis.cancel();

  currentUtterance = null;

  music.pause();

  playButton.textContent = "▶";

  updateProgress();
}

/* =====================================
   RESUME READING
===================================== */

function resumeReading() {

  if (!isPaused) return;

  isPaused = false;
  isPlaying = true;

  playButton.textContent = "Ⅱ";

  music.volume = MUSIC_VOLUME;

  music.play().catch(error => {
    console.log("Music playback:", error);
  });

  const mySession = ++sessionId;

  speechSynthesis.cancel();

  setTimeout(() => {

    if (!isPlaying || isPaused) return;
    if (mySession !== sessionId) return;

    speakSentence(mySession);

  }, 200);
}

/* =====================================
   FINISH READING
===================================== */

function finishReading() {

  sessionId++;

  isPlaying = false;
  isPaused = false;
  isFinished = true;

  currentUtterance = null;

  speechSynthesis.cancel();

  music.pause();

  playButton.textContent = "▶";

  document.querySelectorAll(".sentence").forEach(span => {
    span.classList.remove("active");
  });

  updateProgress();
}

/* =====================================
   PLAY / PAUSE BUTTON
===================================== */

playButton.addEventListener("click", function() {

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

music.volume = MUSIC_VOLUME;

loadReadingText();
