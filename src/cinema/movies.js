import { BROKEN_BLOCKS_EPISODES, MOVIES, ARENA_FILMS } from './movieCatalog.js';

// Films are hosted on YouTube and use YouTube's HD thumbnails (docs/SHIPPING.md).
// Players mount only on click (or ?watch=<id>), keeping initial load fast with zero iframes up front.
const embedUrl = movie => `https://www.youtube-nocookie.com/embed/${movie.youtube}?autoplay=1&rel=0&modestbranding=1&cc_load_policy=1`;
const watchUrl = movie => `https://www.youtube.com/watch?v=${movie.youtube}`;
const hdThumb = movie => `https://i.ytimg.com/vi/${movie.youtube}/maxresdefault.jpg`;
const hqThumb = movie => `https://i.ytimg.com/vi/${movie.youtube}/hqdefault.jpg`;

const formatTime = sec => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

function play(movie, frame) {
  if (frame.querySelector('iframe')) return;
  const player = document.createElement('iframe');
  player.src = embedUrl(movie);
  player.title = `${movie.title} · ${movie.english}`;
  player.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
  player.allowFullscreen = true;
  player.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.replaceChildren(player);
  const url = new URL(location.href);
  url.searchParams.set('watch', movie.id);
  history.replaceState(null, '', url);
}

/** A collapsed panel: its summary, then its body. */
function panel(label, ...body) {
  const details = document.createElement('details');
  details.className = 'prompt';
  const summary = document.createElement('summary');
  summary.textContent = label;
  details.append(summary, ...body);
  return details;
}

/** Copy-to-clipboard button with clean inline status feedback. */
function wireCopyButton(button, getText, fallbackEl) {
  const original = button.textContent;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(getText());
      button.textContent = 'Copied!';
    } catch {
      if (fallbackEl) getSelection().selectAllChildren(fallbackEl);
      button.textContent = 'Selected: press Ctrl+C';
    }
    setTimeout(() => { button.textContent = original; }, 2200);
  });
}

/** The prompt that could produce a demo film, with a copy button. */
function promptPanel(movie) {
  const intro = document.createElement('p');
  intro.className = 'prompt-intro';
  intro.textContent = 'Copy this prompt into Claude Code, Gemini CLI, or Codex with the Blockyland repo open:';
  const text = document.createElement('pre');
  text.textContent = movie.prompt;
  const copy = document.createElement('button');
  copy.type = 'button';
  copy.className = 'copy-prompt';
  copy.textContent = 'Copy prompt';
  wireCopyButton(copy, () => movie.prompt, text);
  return panel('See the prompt', intro, text, copy);
}

/** The source code behind an episode or arena film, on GitHub. */
function codePanel(movie, heading = 'See the code') {
  const intro = document.createElement('p');
  intro.className = 'prompt-intro';
  intro.textContent = 'The code and guides behind this video, open on GitHub:';
  const list = document.createElement('ul');
  list.className = 'film-code';
  for (const item of movie.code) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = item.href;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = item.label;
    const note = document.createElement('span');
    note.textContent = item.note;
    li.append(a, note);
    list.append(li);
  }
  return panel(heading, intro, list);
}

function card(movie, index, { label, eager = false, codeHeading = 'See the code' }) {
  const article = document.createElement('article');
  article.className = movie.featured ? 'movie-card featured' : 'movie-card';
  article.dataset.movie = movie.id;

  const frame = document.createElement('div');
  frame.className = 'player';
  const watch = document.createElement('button');
  watch.type = 'button';
  watch.className = 'poster';
  watch.setAttribute('aria-label', `Play ${movie.title} — ${movie.english} (${formatTime(movie.duration)})`);

  const poster = document.createElement('img');
  poster.src = hdThumb(movie);
  poster.alt = `${movie.title} — ${movie.english}: frame from the Blocky Studio animation`;
  poster.width = 1280;
  poster.height = 720;
  poster.decoding = eager ? 'sync' : 'async';
  poster.loading = eager ? 'eager' : 'lazy';
  if (eager) poster.setAttribute('fetchpriority', 'high');
  poster.onerror = () => { poster.onerror = null; poster.src = hqThumb(movie); };

  const icon = document.createElement('span');
  icon.className = 'play-icon';
  icon.innerHTML = `<b aria-hidden="true">▶</b> ${movie.featured ? 'Watch Episode 1' : 'Play film'}`;

  const time = document.createElement('span');
  time.className = 'runtime';
  time.textContent = formatTime(movie.duration);

  watch.append(poster, icon, time);
  watch.onclick = () => play(movie, frame);
  frame.append(watch);

  const info = document.createElement('div');
  info.className = 'card-body';

  if (movie.badge) {
    const badge = document.createElement('span');
    badge.className = 'card-badge';
    badge.textContent = movie.badge;
    info.append(badge);
  }

  const meta = document.createElement('div');
  meta.className = 'film-meta';
  const number = document.createElement('span');
  number.textContent = `${label} ${String(index + 1).padStart(2, '0')}`;
  const theme = document.createElement('span');
  theme.textContent = movie.theme.toUpperCase();
  meta.append(number, theme);

  const title = document.createElement('h3');
  title.textContent = movie.title;
  if (movie.english && label !== 'EPISODE') {
    const english = document.createElement('span');
    english.textContent = movie.english;
    title.append(english);
  }

  const description = document.createElement('p');
  description.textContent = movie.description;

  info.append(meta, title, description);

  if (movie.highlights?.length) {
    const chips = document.createElement('ul');
    chips.className = 'card-chips';
    for (const h of movie.highlights) {
      const li = document.createElement('li');
      li.textContent = h;
      chips.append(li);
    }
    info.append(chips);
  }

  const links = document.createElement('p');
  links.className = 'film-links';
  const youtube = document.createElement('a');
  youtube.href = watchUrl(movie);
  youtube.target = '_blank';
  youtube.rel = 'noopener';
  youtube.textContent = 'Watch on YouTube ↗';
  links.append(youtube);
  if (movie.preview) {
    const preview = document.createElement('a');
    preview.href = movie.preview;
    preview.textContent = 'Interactive 3D preview';
    links.append(preview);
  }
  info.append(links);

  if (movie.prompt) info.append(promptPanel(movie));
  if (movie.code?.length) info.append(codePanel(movie, codeHeading));

  article.append(frame, info);
  return article;
}

const allFilms = [...BROKEN_BLOCKS_EPISODES, ...MOVIES, ...ARENA_FILMS];
const galleries = [
  [document.querySelector('#broken-blocks-list'), BROKEN_BLOCKS_EPISODES, { label: 'EPISODE', eagerFirst: true, codeHeading: 'See the code & story' }],
  [document.querySelector('#movie-list'), MOVIES, { label: 'FILM', eagerFirst: false }],
  [document.querySelector('#arena-list'), ARENA_FILMS, { label: 'GAME FILM', eagerFirst: false }],
];

for (const [list, films, opts] of galleries) {
  if (!list) continue;
  for (const [index, movie] of films.entries()) {
    list.append(card(movie, index, { ...opts, eager: Boolean(opts.eagerFirst && index === 0) }));
  }
}

// Wire hero / inline CTA triggers to jump to a video and start it right away.
for (const trigger of document.querySelectorAll('[data-play-watch]')) {
  trigger.addEventListener('click', () => {
    const target = allFilms.find(m => m.id === trigger.dataset.playWatch);
    const targetCard = target && document.querySelector(`[data-movie="${target.id}"]`);
    if (!target || !targetCard) return;
    targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    play(target, targetCard.querySelector('.player'));
  });
}

// Wire copyable quickstart command buttons.
for (const btn of document.querySelectorAll('.copy-cmd')) {
  const pre = document.getElementById(btn.dataset.copyTarget);
  if (pre) wireCopyButton(btn, () => pre.textContent.trim(), pre);
}

// ?watch=<film id> links straight to any episode, short film, or arena film.
const wanted = new URL(location.href).searchParams.get('watch');
const requested = allFilms.find(movie => movie.id === wanted);
const requestedCard = requested && document.querySelector(`[data-movie="${requested.id}"]`);
if (requestedCard) {
  requestedCard.scrollIntoView({ block: 'center' });
  play(requested, requestedCard.querySelector('.player'));
}
