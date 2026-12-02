
let activeTurn = false;

export async function openDossier(ui, openCharacters) {
  if (activeTurn) return;
  const cover = ui.querySelector('.dossier-cover');
  if (!cover || typeof cover.animate !== 'function') {
    openCharacters();
    return;
  }

  const from = cover.getBoundingClientRect();
  const turn = document.createElement('div');
  turn.className = 'dossier-turn-overlay';
  turn.inert = true;
  turn.setAttribute('aria-hidden', 'true');
  Object.assign(turn.style, {
    left: from.left + 'px', top: from.top + 'px',
    width: from.width + 'px', height: from.height + 'px',
  });
  const leaf = document.createElement('div');
  leaf.className = 'dossier-turn-leaf';
  const face = cover.cloneNode(true);
  for (const element of face.querySelectorAll('[id]')) element.removeAttribute('id');
  face.classList.add('dossier-turn-front');
  const inside = document.createElement('div');
  inside.className = 'dossier-turn-back';
  leaf.append(face, inside);
  turn.append(leaf);

  activeTurn = true;
  document.body.append(turn);
  const release = event => {
    event.stopImmediatePropagation();
    event.preventDefault();
  };

  let focusAfter = false;
  try {
    openCharacters();
    const page = ui.querySelector('.folder-right');
    if (!page || from.width < 1 || from.height < 1) return;
    focusAfter = true;
    const spread = page.closest('.folder');
    if (!spread) return;
    spread.classList.add('dossier-revealing');
    ui.classList.add('dossier-switching');
    window.addEventListener('keydown', release, true);

    const to = page.getBoundingClientRect();
    const stacked = Math.abs(to.left - spread.getBoundingClientRect().left) < 38;
    const smallMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = smallMotion ? 820 : 1220;
    const destination = stacked ? from : to;
    const fold = stacked ? -98 : -168;
    const placement = turn.animate([
      { left: from.left + 'px', top: from.top + 'px', width: from.width + 'px', height: from.height + 'px', offset: 0 },
      { left: destination.left + 'px', top: destination.top + 'px', width: destination.width + 'px', height: destination.height + 'px', offset: .86 },
      { left: destination.left + 'px', top: destination.top + 'px', width: destination.width + 'px', height: destination.height + 'px', offset: 1 },
    ], { duration, fill: 'both', easing: 'cubic-bezier(.27,.12,.32,1)' });
    const opening = leaf.animate([
      { transform: 'rotateY(0deg)', opacity: 1, offset: 0 },
      { transform: 'rotateY(-13deg)', opacity: 1, offset: .2 },
      { transform: 'rotateY(' + fold + 'deg)', opacity: 1, offset: .84 },
      { transform: 'rotateY(' + fold + 'deg)', opacity: 0, offset: 1 },
    ], { duration, fill: 'both', easing: 'cubic-bezier(.35,.03,.24,1)' });
    const reveal = spread.animate([
      { opacity: 0, offset: 0 }, { opacity: 0, offset: .11 }, { opacity: 1, offset: .65 }, { opacity: 1, offset: 1 },
    ], { duration, fill: 'none' });
    await Promise.allSettled([placement.finished, opening.finished, reveal.finished]);
  } finally {
    turn.remove();
    ui.querySelector('.dossier-revealing')?.classList.replace('dossier-revealing', 'dossier-opened');
    ui.classList.remove('dossier-switching');
    window.removeEventListener('keydown', release, true);
    activeTurn = false;
    if (focusAfter) ui.querySelector('.wheel-char.selected')?.focus({ preventScroll: true });
  }
}
