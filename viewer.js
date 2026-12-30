document.body.innerHTML = `
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Comic+Neue:wght@400;700&display=swap');

    * { box-sizing: border-box; }
    body { margin: 0; height: 100vh; height: 100dvh; display: flex; flex-direction: column; background: #111; }
    #layout { flex: 1; min-height: 0; display: flex; }
    #stage { flex: 1; min-width: 0; min-height: 0; position: relative; cursor: pointer; }
    #stage > img, #stage > video { position: absolute; width: 100%; height: 100%; object-fit: contain; }

    #paper-area {
      flex: 0 0 42%;
      min-width: 0;
      min-height: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      container-type: size;
    }
    #paper-area[hidden] { display: none; }

    /* Sized so the tilted notebook always fits its area */
    #notebook {
      position: relative;
      width: min(60cqw, 55cqh);
      height: min(70cqw, 70cqh);
      transform: rotate(25deg);
      background: #f7ebce;
      border: 3px solid #29211e;
      border-radius: 3px 8px 8px 3px;
      box-shadow: 7px 8px 0 #000, 10px 12px 18px #0009;
    }

    /* Binding and punch holes */
    #notebook::before {
      content: "";
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: 32px;
      border-right: 2px solid #bc7770;
      background: radial-gradient(circle, #29211e 4px, transparent 5px) center 10px / 22px 35px repeat-y;
    }

    #paper {
      height: 100%;
      overflow-y: auto;
      padding: 32px 18px 16px 46px;
      color: #24201c;
      font: 700 20px/32px "Comic Neue", cursive;
      white-space: pre-wrap;
      background: repeating-linear-gradient(transparent 0 31px, #b7c9c4 31px 32px) local;
    }

    nav { display: flex; justify-content: center; flex-wrap: wrap; gap: 12px; padding: 12px; }
    button { font-size: 16px; padding: 8px 18px; cursor: pointer; }
    button:disabled { opacity: 0.4; cursor: default; }
    #message { color: white; text-align: center; font-family: sans-serif; }

    @media (max-width: 650px) {
      #layout { flex-direction: column; }
      #paper-area { flex-basis: 50%; }
      #notebook { width: min(75cqw, 65cqh); height: min(60cqw, 68cqh); }
      #paper { font-size: 16px; padding: 32px 10px 8px 40px; }
    }
  </style>

  <div id="layout">
    <div id="stage" aria-label="Click to advance"></div>
    <div id="paper-area" hidden>
      <div id="notebook">
        <aside id="paper"></aside>
      </div>
    </div>
  </div>
  <div id="message" role="status"></div>
  <nav>
    <button id="back">◀ Back</button>
    <button id="scriptButton" disabled>Scene Script</button>
    <button id="next">Next ▶</button>
  </nav>
`;

const stage = document.getElementById('stage');
const paper = document.getElementById('paper');
const paperArea = document.getElementById('paper-area');
const back = document.getElementById('back');
const next = document.getElementById('next');
const scriptButton = document.getElementById('scriptButton');
const message = document.getElementById('message');

const scriptTexts = typeof scripts === 'undefined' ? {} : scripts;

let current = 0;
let timer;
let activeVideo;

function make(tag, file) {
  const element = document.createElement(tag);
  element.src = `${folder}/${file}`;
  return element;
}

function setScript(file) {
  const text = scriptTexts[file];
  paper.textContent = text || '';
  scriptButton.disabled = !text;
}

function show(index) {
  if (index < 0 || index >= pages.length) return;

  clearTimeout(timer);
  if (activeVideo) {
    activeVideo.pause();
    activeVideo = null;
  }

  current = index;
  paperArea.hidden = true;
  scriptButton.textContent = 'Scene Script';
  setScript('');
  message.textContent = '';
  back.disabled = index === 0;
  next.disabled = index === pages.length - 1;

  const page = pages[index];

  if (typeof page === 'string') {
    stage.replaceChildren(make('img', page));
    setScript(page);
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
    setScript(page[2]);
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
  paperArea.hidden = !paperArea.hidden;
  scriptButton.textContent = paperArea.hidden ? 'Scene Script' : 'Close Script';
};

show(0);