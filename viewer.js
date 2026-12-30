document.body.innerHTML = `
  <style>
    body { margin: 0; height: 100vh; height: 100dvh; display: flex; flex-direction: column; background: #000; }
    #stage { flex: 1; position: relative; min-height: 0; cursor: pointer; }
    #stage > * { position: absolute; width: 100%; height: 100%; object-fit: contain; }
    nav { display: flex; justify-content: center; gap: 16px; padding: 12px; }
    button { font-size: 18px; padding: 8px 24px; cursor: pointer; }
    button:disabled { opacity: 0.3; cursor: default; }
  </style>
  <div id="stage"></div>
  <nav><button id="back">◀ Back</button><button id="next">Next ▶</button></nav>`;

const stage = document.getElementById('stage');
const back = document.getElementById('back');
const next = document.getElementById('next');
let current = 0;
let timer;

function make(tag, file) {
  const element = document.createElement(tag);
  element.src = `${folder}/${file}`;
  return element;
}

function show(index) {
  if (index < 0 || index >= pages.length) return;
  clearTimeout(timer);
  current = index;
  back.disabled = index === 0;
  next.disabled = index === pages.length - 1;

  const page = pages[index];
  if (typeof page === 'string') {
    stage.replaceChildren(make('img', page));
    return;
  }

  const first = make('img', page[0]);
  const video = make('video', page[1]);
  const last = make('img', page[2]);
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  video.style.visibility = last.style.visibility = 'hidden';
  stage.replaceChildren(first, video, last);

  const finish = () => {
    last.style.visibility = 'visible';
    first.style.visibility = video.style.visibility = 'hidden';
  };
  video.onplaying = () => {
    video.style.visibility = 'visible';
    first.style.visibility = 'hidden';
  };
  video.onended = finish;
  // If the video can't play, skip to the closing frame
  timer = setTimeout(() => video.play().catch(finish), 3000);
}

stage.onclick = () => show(current + 1);
next.onclick = () => show(current + 1);
back.onclick = () => show(current - 1);
show(0);