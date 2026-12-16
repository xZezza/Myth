const visore = document.querySelector<HTMLDialogElement>('[data-visore]')!;
const titolo = visore.querySelector<HTMLElement>('[data-visore-nome]')!;
const descrizione = visore.querySelector<HTMLElement>('[data-visore-testo]')!;
const area = visore.querySelector<HTMLElement>('[data-visore-area]')!;
const immagine = visore.querySelector<HTMLImageElement>('[data-visore-immagine]')!;
const errore = visore.querySelector<HTMLElement>('[data-visore-errore]')!;
const riduci = visore.querySelector<HTMLButtonElement>('[data-visore-meno]')!;
const ripristina = visore.querySelector<HTMLButtonElement>('[data-visore-reset]')!;
const aumenta = visore.querySelector<HTMLButtonElement>('[data-visore-piu]')!;
const percentuale = visore.querySelector<HTMLElement>('[data-visore-percentuale]')!;
const massimo = 4;
const passo = .5;

interface Punto {
  x: number;
  y: number;
}

let apertura: HTMLAnchorElement | null = null;
let base = 0;
let ingrandimento = 1;
let gesto: { centro: Punto; distanza: number } | undefined;

function mostraZoom() {
  immagine.style.width = `${base * ingrandimento}px`;
  percentuale.textContent = `${Math.round(ingrandimento * 100)}%`;
  riduci.disabled = ripristina.disabled = !base || ingrandimento === 1;
  aumenta.disabled = !base || ingrandimento === massimo;
}

function centroArea(): Punto {
  const rettangolo = area.getBoundingClientRect();
  return { x: rettangolo.left + area.clientWidth / 2, y: rettangolo.top + area.clientHeight / 2 };
}

function cambiaZoom(valore: number, origine = centroArea(), arrivo = origine) {
  if (!base) return;
  const prima = immagine.getBoundingClientRect();
  const x = (origine.x - prima.left) / prima.width;
  const y = (origine.y - prima.top) / prima.height;
  ingrandimento = Math.min(massimo, Math.max(1, valore));
  mostraZoom();
  const dopo = immagine.getBoundingClientRect();
  area.scrollLeft += dopo.left + x * dopo.width - arrivo.x;
  area.scrollTop += dopo.top + y * dopo.height - arrivo.y;
}

function adattaImmagine() {
  if (!visore.open || immagine.hidden || !immagine.naturalWidth) return;
  base = Math.min(
    immagine.naturalWidth,
    area.clientWidth,
    area.clientHeight * immagine.naturalWidth / immagine.naturalHeight,
  );
  mostraZoom();
}

function misuraGesto(tocchi: TouchList) {
  const [primo, secondo] = Array.from(tocchi);
  return {
    centro: { x: (primo.clientX + secondo.clientX) / 2, y: (primo.clientY + secondo.clientY) / 2 },
    distanza: Math.hypot(primo.clientX - secondo.clientX, primo.clientY - secondo.clientY),
  };
}

immagine.addEventListener('load', () => {
  immagine.hidden = false;
  adattaImmagine();
});
immagine.addEventListener('error', () => { errore.hidden = false; });
new ResizeObserver(adattaImmagine).observe(area);

riduci.addEventListener('click', () => cambiaZoom(ingrandimento - passo));
aumenta.addEventListener('click', () => cambiaZoom(ingrandimento + passo));
ripristina.addEventListener('click', () => cambiaZoom(1));

area.addEventListener('touchstart', (evento) => {
  if (evento.touches.length !== 2 || !base) return;
  gesto = misuraGesto(evento.touches);
  if (evento.cancelable) evento.preventDefault();
}, { passive: false });
area.addEventListener('touchmove', (evento) => {
  if (!gesto || evento.touches.length !== 2 || !gesto.distanza) return;
  if (evento.cancelable) evento.preventDefault();
  const prossimo = misuraGesto(evento.touches);
  cambiaZoom(ingrandimento * prossimo.distanza / gesto.distanza, gesto.centro, prossimo.centro);
  gesto = prossimo;
}, { passive: false });
area.addEventListener('touchend', () => { gesto = undefined; });
area.addEventListener('touchcancel', () => { gesto = undefined; });

document.addEventListener('click', (evento) => {
  if (!(evento.target instanceof Element) || evento.defaultPrevented ||
      evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;
  const sorgente = evento.target.closest<HTMLAnchorElement>('a[data-visore-titolo]');
  if (!sorgente || visore.open) return;

  evento.preventDefault();
  apertura = sorgente;
  titolo.textContent = sorgente.dataset.visoreTitolo ?? '';
  descrizione.textContent = sorgente.dataset.visoreDidascalia ?? '';
  descrizione.hidden = !descrizione.textContent;
  immagine.alt = sorgente.dataset.visoreDescrizione ?? '';
  immagine.hidden = errore.hidden = true;
  ingrandimento = 1;
  base = 0;
  mostraZoom();
  visore.showModal();
  area.scrollTo(0, 0);
  immagine.src = sorgente.href;
});

visore.addEventListener('click', (evento) => {
  if (evento.target !== visore) return;
  const { left, right, top, bottom } = visore.getBoundingClientRect();
  if (evento.clientX < left || evento.clientX > right || evento.clientY < top || evento.clientY > bottom) visore.close();
});

visore.addEventListener('close', () => {
  gesto = undefined;
  immagine.hidden = true;
  immagine.removeAttribute('src');
  apertura?.focus({ preventScroll: true });
  apertura = null;
});
