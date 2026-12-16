import { collegaNarrazione } from './narrazione';

const viste = document.querySelectorAll<HTMLElement>('[data-vista]');
const vistaIndice = document.querySelector<HTMLElement>('[data-vista="indice"]')!;
const intestazioneIndice = vistaIndice.querySelector<HTMLElement>('[data-intestazione-indice]')!;
const indiceAz = vistaIndice.querySelector<HTMLElement>('.indice-az')!;
const ambienti = Array.from(document.querySelectorAll<HTMLElement>('[data-ambiente]'));
const navAmbienti = document.querySelectorAll<HTMLAnchorElement>('[data-ambiente-link]');
const navPrincipale = document.querySelectorAll<HTMLAnchorElement>('[data-navigazione]');
const menuMobile = document.querySelector<HTMLButtonElement>('.barra-apri')!;
const barra = menuMobile.closest<HTMLElement>('.barra')!;
const contenuto = document.querySelector<HTMLElement>('#contenuto')!;
const cerca = document.querySelector<HTMLInputElement>('#cerca')!;
const pergamena = document.querySelector<HTMLDialogElement>('.pergamena')!;
const schedaIndietro = pergamena.querySelector<HTMLButtonElement>('[data-scheda-indietro]')!;
const contenutoScheda = document.querySelector<HTMLElement>('[data-contenuto-scheda]')!;
const chiaveScoperte = 'sillabario-mito:scoperte';
let introduzione = document.querySelector('[data-vista="gioco"][data-prima-visita]') !== null;
let ambienteAttivo = 'le-origini';
let indiceAutori = false;
let apertura: HTMLButtonElement | null = null;
let scollegaNarrazione: (() => void) | undefined;
let modelloAperto: HTMLTemplateElement | undefined;
let toccoIniziale: { id: number; x: number; y: number } | undefined;
const schedePrecedenti: { modello: HTMLTemplateElement; scorrimento: number; collegamento: string }[] = [];

function leggiScoperte(): Set<string> {
  try {
    const dati: unknown = JSON.parse(localStorage.getItem(chiaveScoperte) ?? '[]');
    return new Set(Array.isArray(dati) ? dati.filter((id) => typeof id === 'string') : []);
  } catch {
    return new Set();
  }
}

let scoperte = leggiScoperte();

function aggiornaScoperte() {
  document.querySelectorAll<HTMLElement>('[data-scoperta]').forEach((etichetta) => {
    const id = etichetta.closest<HTMLButtonElement>('[data-scheda]')?.dataset.scheda;
    etichetta.hidden = !id || !scoperte.has(id);
  });

  ambienti.forEach((ambiente) => {
    const carte = Array.from(ambiente.querySelectorAll<HTMLButtonElement>('.carta'));
    const trovate = carte.filter((carta) => scoperte.has(carta.dataset.scheda!)).length;
    const stato = ambiente.querySelector<HTMLElement>('[data-progresso]')!;
    const progresso = ambiente.querySelector<HTMLProgressElement>('progress')!;
    stato.textContent = `${trovate} su ${carte.length} scoperte`;
    progresso.value = trovate;
  });
}

function vistaPer(hash: string) {
  if (hash === '#indice' || hash === '#autori') return 'indice';
  if (hash === '#storie') return 'storie';
  if (hash === '#letture') return 'letture';
  if (hash === '#filo-di-arianna') return 'gioco';
  if (hash === '#luoghi' || ambienti.some(({ id }) => hash === `#${id}`)) return 'esplora';
  return 'inizio';
}

function vistaAttiva() {
  return introduzione && !location.hash ? 'gioco' : vistaPer(location.hash);
}

function chiudiMenuMobile() {
  menuMobile.setAttribute('aria-expanded', 'false');
}

function mostraVista() {
  chiudiMenuMobile();
  const destinazione = location.hash.slice(1);
  if (destinazione) introduzione = false;
  const vista = vistaAttiva();
  const apriAutori = destinazione === 'autori';
  const nuovoAmbiente = ambienti.find((ambiente) => ambiente.id === destinazione);
  if (nuovoAmbiente) ambienteAttivo = nuovoAmbiente.id;

  if (apriAutori !== indiceAutori) {
    indiceAutori = apriAutori;
    intestazioneIndice.textContent = apriAutori ? 'Autori antichi' : 'Indice';
    indiceAz.hidden = apriAutori;
    if (apriAutori) cerca.value = '';
    selezionaFiltro(vistaIndice, 'genere', apriAutori ? 'Autori' : '');
    selezionaFiltro(vistaIndice, 'lettera', '');
    filtra(vistaIndice);
  }

  viste.forEach((pannello) => {
    pannello.hidden = pannello.dataset.vista !== vista;
  });
  navPrincipale.forEach((link) => {
    if (link.dataset.navigazione === vista) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  ambienti.forEach((ambiente) => {
    ambiente.hidden = ambiente.id !== ambienteAttivo;
  });
  navAmbienti.forEach((link) => {
    if (link.dataset.ambienteLink === ambienteAttivo) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

function normalizza(testo: string) {
  return testo.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('it').trim();
}

function selezionaFiltro(pannello: HTMLElement, filtro: 'genere' | 'lettera', valore: string) {
  pannello.querySelectorAll<HTMLButtonElement>(`[data-${filtro}]`).forEach((pulsante) => {
    pulsante.setAttribute('aria-pressed', String(pulsante.dataset[filtro] === valore));
  });
}

function filtra(pannello: HTMLElement) {
  const genere = pannello.querySelector<HTMLButtonElement>('[data-genere][aria-pressed="true"]')?.dataset.genere;
  const lettera = pannello.querySelector<HTMLButtonElement>('[data-lettera][aria-pressed="true"]')?.dataset.lettera;
  const ricerca = pannello === vistaIndice ? normalizza(cerca.value) : '';
  let visibili = 0;

  pannello.querySelectorAll<HTMLElement>('[data-voce]').forEach((voce) => {
    voce.hidden = Boolean(
      (genere && voce.dataset.genereVoce !== genere) ||
      (lettera && voce.dataset.iniziale !== lettera) ||
      (ricerca && !normalizza(voce.dataset.nome ?? '').includes(ricerca))
    );
    if (!voce.hidden) visibili++;
  });

  pannello.querySelector<HTMLElement>('[data-vuoto]')!.hidden = visibili > 0;
  pannello.querySelector('.carte')?.scrollTo({ left: 0 });
}

function registraScoperta(id: string) {
  scoperte = new Set([...leggiScoperte(), ...scoperte, id]);
  try {
    localStorage.setItem(chiaveScoperte, JSON.stringify([...scoperte]));
  } catch {
    // Anche quando lo spazio locale non è disponibile, le scoperte restano visibili nella pagina.
  }
  aggiornaScoperte();
}

function apriVoce(pulsante: HTMLButtonElement) {
  const { scheda, storia } = pulsante.dataset;
  const id = scheda ?? storia;
  if (!id) return;
  const tipo = scheda ? 'scheda' : 'storia';
  const modello = document.querySelector<HTMLTemplateElement>(`#${tipo}-${CSS.escape(id)}`);
  if (!modello) return;

  if (!pergamena.open) {
    apertura = pulsante;
    schedePrecedenti.length = 0;
  } else if (modelloAperto) {
    if (modelloAperto === modello) return;
    schedePrecedenti.push({
      modello: modelloAperto,
      scorrimento: pergamena.scrollTop,
      collegamento: `button[data-${tipo}="${CSS.escape(id)}"]`,
    });
  }
  mostraScheda(modello);
  if (scheda) registraScoperta(scheda);
}

function mostraScheda(modello: HTMLTemplateElement, scorrimento = 0, collegamento = '#nome-scheda') {
  scollegaNarrazione?.();
  contenutoScheda.replaceChildren(modello.content.cloneNode(true));
  scollegaNarrazione = collegaNarrazione(contenutoScheda);
  modelloAperto = modello;

  if (!pergamena.open) pergamena.showModal();
  pergamena.scrollTop = scorrimento;
  const destinazione = contenutoScheda.querySelector<HTMLElement>(collegamento)
    ?? contenutoScheda.querySelector<HTMLElement>('#nome-scheda');
  destinazione?.focus({ preventScroll: true });
}

function tornaIndietro() {
  const precedente = schedePrecedenti.pop();
  if (precedente) mostraScheda(precedente.modello, precedente.scorrimento, precedente.collegamento);
  else pergamena.close();
}

menuMobile.addEventListener('click', () => {
  menuMobile.setAttribute('aria-expanded', String(menuMobile.getAttribute('aria-expanded') !== 'true'));
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || menuMobile.getAttribute('aria-expanded') !== 'true') return;
  event.preventDefault();
  chiudiMenuMobile();
  menuMobile.focus();
});

window.matchMedia('(max-width: 650px)').addEventListener('change', chiudiMenuMobile);

document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  if (!barra.contains(event.target)) chiudiMenuMobile();

  const collegamento = event.target.closest<HTMLAnchorElement>('[data-ambiente-link], [data-navigazione], [data-indice-autori]');
  if (collegamento && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    const vista = vistaPer(collegamento.hash);
    const cambiaVista = vistaAttiva() !== vista;
    const dalMenuMobile = menuMobile.getAttribute('aria-expanded') === 'true' && barra.contains(collegamento);
    const saltaIntroduzione = introduzione && vista === 'inizio';
    introduzione = false;
    if (!saltaIntroduzione && collegamento.hash !== location.hash) history.pushState(null, '', collegamento.hash);
    mostraVista();
    if (cambiaVista || vista === 'inizio' || dalMenuMobile) {
      const titolo = document.getElementById(`titolo-${vista === 'esplora' ? ambienteAttivo : vista}`);
      titolo?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    return;
  }

  const voce = event.target.closest<HTMLButtonElement>('button[data-scheda], button[data-storia]');
  if (voce) {
    apriVoce(voce);
    return;
  }

  const filtro = event.target.closest<HTMLButtonElement>('[data-genere], [data-lettera]');
  const gruppo = filtro?.closest('[role="group"]');
  const pannello = filtro?.closest<HTMLElement>('[data-ambiente], [data-vista="indice"]');
  if (filtro && gruppo && pannello) {
    if (pannello === vistaIndice && indiceAutori && filtro.hasAttribute('data-genere') && filtro.dataset.genere !== 'Autori') {
      history.replaceState(null, '', '#indice');
      mostraVista();
    }
    gruppo.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
    filtro.setAttribute('aria-pressed', 'true');
    filtra(pannello);
  }
});

document.querySelector('.salta')?.addEventListener('click', (event) => {
  event.preventDefault();
  contenuto.focus();
});

cerca.addEventListener('input', () => {
  selezionaFiltro(vistaIndice, 'lettera', '');
  filtra(vistaIndice);
});
window.addEventListener('hashchange', mostraVista);
window.addEventListener('pagehide', () => scollegaNarrazione?.());
window.addEventListener('storage', (event) => {
  if (event.key === chiaveScoperte || event.key === null) {
    scoperte = leggiScoperte();
    aggiornaScoperte();
  }
});

pergamena.addEventListener('click', (event) => {
  if (event.target === pergamena) pergamena.close();
});
schedaIndietro.addEventListener('click', tornaIndietro);

pergamena.addEventListener('pointerdown', (event) => {
  if (event.pointerType !== 'touch') return;
  toccoIniziale = undefined;
  if (!event.isPrimary || !(event.target instanceof Element) ||
      !contenutoScheda.contains(event.target) || event.target.closest('button, a, input, select, textarea')) return;
  toccoIniziale = { id: event.pointerId, x: event.clientX, y: event.clientY };
});

pergamena.addEventListener('pointerup', (event) => {
  if (event.pointerId !== toccoIniziale?.id) return;
  const x = event.clientX - toccoIniziale.x;
  const y = Math.abs(event.clientY - toccoIniziale.y);
  toccoIniziale = undefined;
  if (x >= 64 && x >= y * 1.6 && !window.getSelection()?.toString()) tornaIndietro();
});

pergamena.addEventListener('pointercancel', (event) => {
  if (event.pointerId === toccoIniziale?.id) toccoIniziale = undefined;
});

pergamena.addEventListener('close', () => {
  if (pergamena.open) return;
  scollegaNarrazione?.();
  scollegaNarrazione = undefined;
  modelloAperto = undefined;
  toccoIniziale = undefined;
  schedePrecedenti.length = 0;
  contenutoScheda.replaceChildren();
  apertura?.focus({ preventScroll: true });
  apertura = null;
});

mostraVista();
aggiornaScoperte();
