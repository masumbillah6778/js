/* =========================
metaASSWORD SETTINGS
========================= */

const APP_PASSWORD = "1234";

/* CUSTOM MP3 SETTINGS */

const WELCOME_AUDIO = "https://example.com/welcome.mp3";
const ERROR_AUDIO = "https://example.com/error.mp3";

function playAudio(url) {
  if (!url || url.includes("example.com")) {
    console.log("নিজের MP3 লিংক যুক্ত করুন");
    return;
  }

  const audio = new Audio(url);

  audio.play().catch(error =>
    console.log("Audio playback failed:",error)
  );
}


/* PASSWORD VERIFICATION */

const loginScreen = document.getElementById("loginScreen");
const mainApp = document.getElementById("mainApp");
const passwordInput = document.getElementById("passwordInput");
const message = document.getElementById("message");
const loginBtn = document.getElementById("loginBtn");

let unlocked = false;

function login() {

  if (unlocked) return;

  const enteredPassword = passwordInput.value;

  if (enteredPassword === APP_PASSWORD) {

    unlocked = true;

    message.textContent = "✓ আপনাকে স্বাগতম!";
    message.className = "success";

    passwordInput.disabled = true;
    loginBtn.disabled = true;

    playAudio(WELCOME_AUDIO);

    setTimeout(() => {
      loginScreen.style.display = "none";
      mainApp.hidden = false;
    },1800);

  } else {

    message.textContent =
      "✖ পাসওয়ার্ড ভুল হয়েছে। সঠিক পাসওয়ার্ড দিন।";

    message.className = "error";

    passwordInput.value = "";
    passwordInput.focus();

    playAudio(ERROR_AUDIO);
  }
}

loginBtn.onclick = login;

passwordInput.addEventListener("keydown",e => {
  if(e.key === "Enter") login();
});


/* =========================
   SYMBOL MAPPING
========================= */

const symbols = {
  A:"@", B:"(", C:"©", D:")",
  E:"{", F:"}", G:"?", H:"+",
  I:"[", J:"]", K:"×", L:"!",
  M:"*", N:"#", O:"~", P:"<",
  Q:">", R:"&", S:"$", T:"-",
  U:"π", V:"'", W:'"', X:"0%",
  Y:"/", Z:"="
};

const reverseSymbols = Object.fromEntries(
  Object.entries(symbols).map(
    ([letter,symbol]) => [symbol,letter]
  )
);


/* =========================
   TRANSLATOR
========================= */

let currentMode = "symbol";

const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");
const inputLabel = document.getElementById("inputLabel");

const toSymbol = document.getElementById("toSymbol");
const toEnglish = document.getElementById("toEnglish");

function encode(text) {
  return [...text].map(char =>
    symbols[char.toUpperCase()] || char
  ).join("");
}

function decode(text) {

  const keys = Object.keys(reverseSymbols)
    .sort((a,b) => b.length-a.length);

  let result = "";
  let i = 0;

  while(i < text.length) {

    let matched = false;

    for(const symbol of keys) {

      if(text.startsWith(symbol,i)) {

        result += reverseSymbols[symbol];
        i += symbol.length;
        matched = true;
        break;
      }
    }

    if(!matched) {
      result += text[i];
      i++;
    }
  }

  return result.replace(/[A-Za-z]+/g,word =>
    word.charAt(0).toUpperCase() +
    word.slice(1).toLowerCase()
  );
}

function translate() {

  outputText.value =
    currentMode === "symbol"
      ? encode(inputText.value)
      : decode(inputText.value);
}

inputText.addEventListener("input",translate);


/* MODE BUTTONS */

toSymbol.onclick = () => {

  currentMode = "symbol";

  toSymbol.classList.add("active");
  toEnglish.classList.remove("active");

  inputLabel.textContent = "ইংরেজি লিখুন";
  inputText.placeholder = "এখানে ইংরেজি লিখুন...";

  translate();
};

toEnglish.onclick = () => {

  currentMode = "english";

  toEnglish.classList.add("active");
  toSymbol.classList.remove("active");

  inputLabel.textContent = "Symbol লিখুন";
  inputText.placeholder = "এখানে Symbol লিখুন...";

  translate();
};


/* =========================
   COPY BUTTON
========================= */

document.getElementById("copyBtn").onclick =
  async () => {

    if(!outputText.value) return;

    try {

      await navigator.clipboard.writeText(
        outputText.value
      );

      alert("কপি হয়েছে!");

    } catch {

      outputText.select();
      document.execCommand("copy");

      alert("কপি হয়েছে!");
    }
  };


/* CLEAR BUTTON */

document.getElementById("clearBtn").onclick = () => {

  inputText.value = "";
  outputText.value = "";

  inputText.focus();
};


/* =========================
   CUSTOM KEYBOARD
========================= */

const keyboard = document.getElementById("keyboard");
const keyboardLock = document.getElementById("keyboardLock");

let keyboardLocked = false;
let shiftActive = false;
let capsLock = false;
let lastShiftTime = 0;

/* Keep track of cursor position */

let cursorStart = 0;
let cursorEnd = 0;

function saveCursor() {

  cursorStart = inputText.selectionStart;
  cursorEnd = inputText.selectionEnd;
}

inputText.addEventListener("click",saveCursor);
inputText.addEventListener("keyup",saveCursor);
inputText.addEventListener("select",saveCursor);

inputText.addEventListener("input",() => {
  saveCursor();
  translate();
});


/* Insert text without opening mobile keyboard */

function insertText(text) {

  if(keyboardLocked) return;

  const oldValue = inputText.value;

  const start = Math.min(cursorStart,oldValue.length);
  const end = Math.min(cursorEnd,oldValue.length);

  inputText.value =
    oldValue.slice(0,start) +
    text +
    oldValue.slice(end);

  cursorStart = start + text.length;
  cursorEnd = cursorStart;

  inputText.setSelectionRange(
    cursorStart,cursorEnd
  );

  translate();
}


/* Backspace */

function backspace() {

  if(keyboardLocked) return;

  const value = inputText.value;

  if(cursorStart === cursorEnd && cursorStart > 0) {
    cursorStart--;
  }

  inputText.value =
    value.slice(0,cursorStart) +
    value.slice(cursorEnd);

  cursorEnd = cursorStart;

  inputText.setSelectionRange(
    cursorStart,cursorEnd
  );

  translate();
}


/* Keyboard lock */

function updateKeyboardLock() {

  keyboardLock.textContent =
    keyboardLocked ? "🔒" : "🗝️";

  keyboardLock.classList.toggle(
    "locked",keyboardLocked
  );

  keyboard.querySelectorAll("button:not(#keyboardLock)")
    .forEach(button => {
      button.disabled = keyboardLocked;
    });
}

keyboardLock.onclick = () => {

  keyboardLocked = !keyboardLocked;

  updateKeyboardLock();
};


/* Shift */

function updateShift() {

  document.getElementById("shiftKey")
    .classList.toggle(
      "active",shiftActive || capsLock
    );

  document.querySelectorAll(".letter")
    .forEach(letter => {

      const key = letter.dataset.key;

      letter.textContent =
        (shiftActive || capsLock)
          ? key.toUpperCase()
          : key.toLowerCase();
    });
}

function toggleShift() {

  const now = Date.now();

  if(now - lastShiftTime < 350) {

    capsLock = !capsLock;
    shiftActive = false;

  } else {

    if(capsLock) {
      capsLock = false;
    } else {
      shiftActive = !shiftActive;
    }
  }

  lastShiftTime = now;

  updateShift();
}


/* Create number buttons */

const numberRow = document.getElementById("numberRow");

const numbers = [
  ["1","১"],["2","২"],["3","৩"],["4","৪"],
  ["5","৫"],["6","৬"],["7","৭"],["8","৮"],
  ["9","৯"],["0","০"]
];

numbers.forEach(([number,bangla]) => {

  const button = document.createElement("button");

  button.type = "button";
  button.className = "number-key";

  button.innerHTML =
    number + "<small>" + bangla + "</small>";

  button.onclick = () => insertText(number);

  numberRow.appendChild(button);
});


/* Create letter buttons */

const row1 = document.getElementById("row1");
const row2 = document.getElementById("row2");
const row3 = document.getElementById("row3");

function createLetterKey(letter) {

  const button = document.createElement("button");

  button.type = "button";
  button.className = "letter-key";

  const symbol = document.createElement("span");
  symbol.className = "symbol";
  symbol.textContent = symbols[letter.toUpperCase()];

  const text = document.createElement("span");
  text.className = "letter";
  text.dataset.key = letter.toLowerCase();
  text.textContent = letter.toLowerCase();

  button.appendChild(symbol);
  button.appendChild(text);

  button.onclick = () => {

    let value;

    if(currentMode === "symbol") {

      value = (shiftActive || capsLock)
        ? letter.toUpperCase()
        : letter.toLowerCase();

    } else {

      value = symbols[letter.toUpperCase()];
    }

    insertText(value);

    if(shiftActive && !capsLock) {
      shiftActive = false;
      updateShift();
    }
  };

  return button;
}


/* QWERTY row */

"qwertyuiop".split("").forEach(letter => {
  row1.appendChild(createLetterKey(letter));
});


/* ASDF row */

"asdfghjkl".split("").forEach(letter => {
  row2.appendChild(createLetterKey(letter));
});


/* Shift button */

const shiftKey = document.createElement("button");

shiftKey.type = "button";
shiftKey.id = "shiftKey";
shiftKey.className = "special-key shift-key";
shiftKey.textContent = "⇧";

shiftKey.onclick = toggleShift;

row3.appendChild(shiftKey);


/* ZXCVBNM row */

"zxcvbnm".split("").forEach(letter => {
  row3.appendChild(createLetterKey(letter));
});


/* Backspace */

const backspaceKey = document.createElement("button");

backspaceKey.type = "button";
backspaceKey.className = "special-key";
backspaceKey.textContent = "⌫";

backspaceKey.onclick = backspace;

row3.appendChild(backspaceKey);


/* Bottom row functions */

document.getElementById("emojiKey").onclick = () => {
  insertText("🙂");
};

document.getElementById("commaKey").onclick = () => {
  insertText(",");
};

document.getElementById("periodKey").onclick = () => {
  insertText(".");
};

document.getElementById("spaceKey").onclick = () => {
  insertText(" ");
};

document.getElementById("enterKey").onclick = () => {
  insertText("\n");
};


/* Physical keyboard continues to work */

inputText.addEventListener("keydown",e => {

  if(e.key === "Tab") {
    return;
  }

  setTimeout(saveCursor,0);
});


/* INITIAL SETTINGS */

updateShift();
updateKeyboardLock();


