document.body.innerHTML = `
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Comic+Neue:wght@400;700&display=swap');

    * { box-sizing: border-box; }
    body { margin: 0; height: 100vh; height: 100dvh; display: flex; flex-direction: column; background: #111; }
    #layout { flex: 1; min-height: 0; display: flex; }
    #stage { flex: 1; min-width: 0; min-height: 0; position: relative; cursor: pointer; }
    #stage > img, #stage > video { position: absolute; width: 100%; height: 100%; object-fit: contain; }
    #paper-area {
      flex: 0 0 55%;
      min-width: 0;
      min-height: 0;
      display: grid;
      place-items: center;
      container-type: size;
      perspective: 1400px;
      overflow: hidden;
    }
    #paper-area[hidden] { display: none; }
    #book {
      position: relative;
      display: grid;
      grid-template-columns: 1fr 1fr;
      width: min(84cqw, 115cqh);
      aspect-ratio: 1.48;
      transform: rotate(9deg);
      filter: drop-shadow(7px 12px 10px #000b);
      transform-style: preserve-3d;
      perspective: 1800px;
    }
    .book-page {
      position: relative;
      min-width: 0;
      overflow: hidden;
      background-color: #e9d5aa;
      background-image:
        radial-gradient(ellipse at 12% 20%, #fff5d633, transparent 50%),
        radial-gradient(ellipse at 88% 82%, #8b654322, transparent 48%),
        repeating-linear-gradient(to bottom, transparent 0 5.8%, #75694c44 5.95%, transparent 6.1%);
      color: #28221b;
    }
    #left-page {
      border: 1px solid #4b3a26;
      border-right: 0;
      border-radius: 14px 2px 2px 12px;
      box-shadow: inset -18px 0 24px -17px #21180f, inset 0 0 22px #fff2;
    }
    #right-page {
      border: 1px solid #4b3a26;
      border-left: 0;
      border-radius: 2px 14px 12px 2px;
      box-shadow: inset 18px 0 24px -17px #21180f, inset 0 0 22px #fff2;
      transform-origin: left center;
      transform-style: preserve-3d;
      transition: transform 650ms cubic-bezier(.2,.65,.25,1);
    }
    #book.opening #right-page { transform: rotateY(-105deg); }
    #left-page::after, #right-page::after {
      content: "";
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: linear-gradient(135deg, #fff4 0%, transparent 28%, transparent 76%, #78552a22 100%);
    }
    #spine {
      position: absolute;
      z-index: 3;
      left: calc(50% - 12px);
      top: 0;
      width: 24px;
      height: 100%;
      background:
        radial-gradient(ellipse at center, transparent 38%, #241a11 41% 51%, #a79068 54% 60%, transparent 63%)
        center 7px / 24px 28px repeat-y;
      filter: drop-shadow(1px 1px 1px #fff6);
      pointer-events: none;
    }
    .page-copy {
      position: absolute;
      inset: 8% 8% 8% 12%;
      overflow-y: auto;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      font: 700 clamp(13px, 2.5cqw, 25px)/1.55 "Comic Neue", cursive;
      scrollbar-width: thin;
    }
    #left-page .page-copy { inset-inline: 10% 13%; }
    #right-page .page-copy { inset-inline: 13% 10%; }
    #turning-page {
      display: none;
      position: absolute;
      z-index: 4;
      top: 0;
      left: 50%;
      width: 50%;
      height: 100%;
      transform-origin: left center;
      transform-style: preserve-3d;
      border-radius: 2px 14px 12px 2px;
      pointer-events: none;
    }
    #turning-page.turn {
      transform: rotateY(-180deg);
      transition: transform 1050ms cubic-bezier(.38,.02,.2,1);
    }
    .turn-face {
      position: absolute;
      inset: 0;
      overflow: hidden;
      border: 1px solid #4b3a26;
      border-radius: inherit;
      background-color: #e9d5aa;
      background-image:
        radial-gradient(ellipse at 12% 20%, #fff5d633, transparent 50%),
        radial-gradient(ellipse at 88% 82%, #8b654322, transparent 48%),
        repeating-linear-gradient(to bottom, transparent 0 5.8%, #75694c44 5.95%, transparent 6.1%);
      backface-visibility: hidden;
      -webkit-backface-visibility: hidden;
    }
    #turn-front {
      border-left: 0;
      transform: rotateY(0);
      box-shadow: inset 13px 0 18px -16px #21180f;
    }
    #turn-back {
      border-right: 0;
      transform: rotateY(180deg);
      box-shadow: inset -16px 0 20px -16px #21180f;
    }
    #turning-page .page-copy { inset-inline: 13% 10%; }
    #turn-front::after, #turn-back::after {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(90deg, #34241455, transparent 25%, #fff5 75%, #7c603533);
      pointer-events: none;
    }
    nav { display: flex; justify-content: center; flex-wrap: wrap; gap: 12px; padding: 12px; }
    button { font-size: 16px; padding: 8px 18px; cursor: pointer; }
    button:disabled { opacity: 0.4; cursor: default; }
    #message { color: white; text-align: center; font-family: sans-serif; }

    @media (max-width: 650px) {
      #layout { flex-direction: column; }
      #paper-area { flex: 0 0 52%; width: 100%; }
      #book { width: min(90cqw, 165cqh); }
      .page-copy { font-size: clamp(12px, 3.5cqw, 20px); }
    }
    @media (prefers-reduced-motion: reduce) {
      #turning-page.turn { transition-duration: 1ms; }
    }
  </style>

  <div id="layout">
    <div id="stage" aria-label="Click to advance"></div>
    <div id="paper-area" hidden>
      <div id="book">
        <section class="book-page" id="left-page"><div class="page-copy" id="left-copy"></div></section>
        <section class="book-page" id="right-page"><div class="page-copy" id="right-copy"></div></section>
        <div id="spine" aria-hidden="true"></div>
        <div id="turning-page" aria-hidden="true">
          <div class="turn-face" id="turn-front"><div class="page-copy" id="turn-copy"></div></div>
          <div class="turn-face" id="turn-back"></div>
        </div>
      </div>
    </div>
  </div>
  <div id="message" role="status"></div>
  <nav>
    <button id="back">◀ Back</button>
    <button id="scriptButton" aria-controls="paper-area" aria-expanded="false" disabled>Unfold the Story</button>
    <button id="next">Next ▶</button>
  </nav>
`;

const stage = document.getElementById('stage');
const paperArea = document.getElementById('paper-area');
const leftCopy = document.getElementById('left-copy');
const rightCopy = document.getElementById('right-copy');
const turnCopy = document.getElementById('turn-copy');
const turningPage = document.getElementById('turning-page');
const back = document.getElementById('back');
const next = document.getElementById('next');
const scriptButton = document.getElementById('scriptButton');
const message = document.getElementById('message');
const scriptTexts = typeof scripts === 'undefined' ? {} : scripts;

let current = 0;
let timer;
let activeVideo;
let turnTimer;

function make(tag, file) {
  const element = document.createElement(tag);
  element.src = `${folder}/${file}`;
  return element;
}

function setScript(file, previousText = '') {
  const text = scriptTexts[file] || '';
  scriptButton.disabled = !text;
  if (!text) {
    closeBook();
    rightCopy.textContent = '';
    return;
  }
  if (!paperArea.hidden && previousText && previousText !== text) {
    turnPage(previousText, text);
  } else {
    rightCopy.textContent = text;
    rightCopy.scrollTop = 0;
  }
}

function turnPage(previousText, newText) {
  clearTimeout(turnTimer);
  turningPage.ontransitionend = null;
  rightCopy.textContent = newText;
  rightCopy.scrollTop = 0;
  turnCopy.textContent = previousText;
  turnCopy.scrollTop = 0;
  turningPage.style.display = 'block';
  turningPage.classList.remove('turn');
  void turningPage.offsetWidth;
  requestAnimationFrame(() => turningPage.classList.add('turn'));
  const finishTurn = () => {
    if (turningPage.style.display === 'none') return;
    clearTimeout(turnTimer);
    turningPage.classList.remove('turn');
    turningPage.style.display = 'none';
    turningPage.ontransitionend = null;
  };
  turningPage.ontransitionend = finishTurn;
  turnTimer = setTimeout(finishTurn, 1000);
}

function closeBook() {
  paperArea.hidden = true;
  scriptButton.textContent = 'Unfold the Story';
  scriptButton.setAttribute('aria-expanded', 'false');
  turningPage.classList.remove('turn');
  turningPage.style.display = 'none';
  document.getElementById('book').classList.remove('opening');
}

function openBook() {
  paperArea.hidden = false;
  const book = document.getElementById('book');
  book.classList.add('opening');
  requestAnimationFrame(() => {
    requestAnimationFrame(() => book.classList.remove('opening'));
  });
  setTimeout(() => book.classList.remove('opening'), 800);
  scriptButton.textContent = 'Close the Dialogue';
  scriptButton.setAttribute('aria-expanded', 'true');
}

function show(index) {
  if (index < 0 || index >= pages.length) return;
  clearTimeout(timer);
  const bookWasOpen = !paperArea.hidden;
  const previousText = rightCopy.textContent;
  if (activeVideo) {
    activeVideo.pause();
    activeVideo = null;
  }

  current = index;
  scriptButton.textContent = paperArea.hidden ? 'Unfold the Story' : 'Close the Dialogue';
  message.textContent = '';
  back.disabled = index === 0;
  next.disabled = index === pages.length - 1;

  const page = pages[index];
  if (typeof page === 'string') {
    stage.replaceChildren(make('img', page));
    setScript(page, bookWasOpen ? previousText : '');
    return;
  }

  const first = make('img', page[0]);
  const video = make('video', page[1]);
  const last = make('img', page[2]);
  activeVideo = video;
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  video.style.visibility = 'hidden';
  last.style.visibility = 'hidden';
  stage.replaceChildren(first, video, last);

  function finish() {
    if (activeVideo !== video) return;
    last.style.visibility = 'visible';
    first.style.visibility = 'hidden';
    video.style.visibility = 'hidden';
    setScript(page[2], bookWasOpen ? previousText : '');
  }
  video.onplaying = () => {
    if (activeVideo !== video) return;
    video.style.visibility = 'visible';
    first.style.visibility = 'hidden';
  };
  video.onended = finish;
  timer = setTimeout(() => {
    video.play().catch(() => {
      if (activeVideo !== video) return;
      message.textContent = `Unable to play ${page[1]}. Showing the closing image.`;
      finish();
    });
  }, 3000);
}

stage.onclick = () => show(current + 1);
next.onclick = () => show(current + 1);
back.onclick = () => show(current - 1);

scriptButton.onclick = () => {
  if (!paperArea.hidden) {
    closeBook();
    return;
  }
  if (scriptButton.disabled) return;
  openBook();
  rightCopy.scrollTop = 0;
};

show(0);
