import { avanzaMinotauro, direzioni, larghezza, muovi, nuovaPartita, passaggiTeseo, prossimoTratto, puntoGomitolo, type Direzione } from '../lib/gioco-labirinto';

const gioco = document.querySelector<HTMLElement>('#filo-di-arianna')!;
const intro = gioco.querySelector<HTMLElement>('[data-gioco-intro]')!;
const area = gioco.querySelector<HTMLElement>('[data-gioco-area]')!;
const mappa = area.querySelector<HTMLElement>('[data-gioco-mappa]')!;
const comandi = gioco.querySelector<HTMLElement>('[data-comandi]')!;
const stato = gioco.querySelector<HTMLElement>('[data-stato-gioco]')!;
const obiettivo = gioco.querySelector<HTMLElement>('[data-obiettivo]')!;
const filo = gioco.querySelector<SVGPolylineElement>('[data-filo]')!;
const puntaFilo = gioco.querySelector<SVGCircleElement>('[data-punta-filo]')!;
const lanaGomitolo = mappa.querySelector<SVGGElement>('[data-lana-gomitolo]')!;
const caselle = Array.from(gioco.querySelectorAll<HTMLElement>('[data-casella]'));
const teseo = gioco.querySelector<HTMLElement>('[data-pedina="teseo"]')!;
const minotauro = gioco.querySelector<HTMLElement>('[data-pedina="minotauro"]')!;
const esito = gioco.querySelector<HTMLElement>('[data-esito]')!;
const titoloEsito = esito.querySelector<HTMLElement>('[data-titolo-esito]')!;
const testoEsito = esito.querySelector<HTMLElement>('[data-testo-esito]')!;
const premio = esito.querySelector<HTMLButtonElement>('[data-premio]')!;
const gomitoloFinale = esito.querySelector<HTMLElement>('[data-gomitolo-finale]')!;
const riprova = esito.querySelector<HTMLButtonElement>('[data-riprova]')!;
const durataPasso = 125;
const vantaggioIniziale = 1500;
const intervalloMinotauro = 460;
const durataUltimoTratto = 1050;
const movimentoRidotto = window.matchMedia('(prefers-reduced-motion: reduce)');
let partita = nuovaPartita();
let segmentiFiloIniziali = partita.filo.length;
let fotogrammaFilo: number | undefined;
let finePasso: number | undefined;
let mossaInAttesa: Direzione | undefined;
let timerMinotauro: number | undefined;
let tempoAlPasso = vantaggioIniziale;
let scadenzaPasso = 0;
let inVantaggio = false;
mappa.style.setProperty('--durata-passo', `${durataPasso}ms`);

function posiziona(pedina: HTMLElement, posizione: number) {
  pedina.style.setProperty('--x', String(posizione % larghezza));
  pedina.style.setProperty('--y', String(Math.floor(posizione / larghezza)));
}

interface Punto {
  x: number;
  y: number;
}

function puntiDelFilo(traccia: number[]): Punto[] {
  return [puntoGomitolo, ...traccia.map((posizione) => ({
    x: posizione % larghezza + 0.5,
    y: Math.floor(posizione / larghezza) + 0.5,
  }))];
}

function mostraFilo(punti: Punto[]) {
  filo.setAttribute('points', punti.map(({ x, y }) => `${x},${y}`).join(' '));
}

function mostraGomitolo(segmentiRimasti: number) {
  const lanaRaccolta = segmentiFiloIniziali - segmentiRimasti;
  const angolo = movimentoRidotto.matches ? 0 : lanaRaccolta * 42;
  const scala = 0.88 + 0.22 * lanaRaccolta / segmentiFiloIniziali;
  lanaGomitolo.setAttribute('transform', `translate(32 32) rotate(${angolo}) scale(${scala}) translate(-32 -32)`);
}

function fermaRiavvolgimento() {
  if (fotogrammaFilo !== undefined) window.cancelAnimationFrame(fotogrammaFilo);
  fotogrammaFilo = undefined;
  puntaFilo.setAttribute('visibility', 'hidden');
}

function riavvolgiFilo(traccia: number[], finoA: number, durata: number, alTermine?: () => void) {
  fermaRiavvolgimento();
  const punti = puntiDelFilo(traccia);
  const segmentiDaRaccogliere = punti.length - 1 - finoA;

  function chiudiRiavvolgimento() {
    fermaRiavvolgimento();
    mostraFilo(finoA === 0 ? [] : punti.slice(0, finoA + 1));
    mostraGomitolo(finoA);
    alTermine?.();
  }

  if (segmentiDaRaccogliere <= 0 || movimentoRidotto.matches) {
    chiudiRiavvolgimento();
    return;
  }

  const inizio = performance.now();

  function disegnaFotogramma(ora: number) {
    const progresso = Math.max(0, (ora - inizio) / durata);
    if (progresso >= 1 || gioco.hidden || movimentoRidotto.matches) {
      chiudiRiavvolgimento();
      return;
    }

    const segmenti = finoA + segmentiDaRaccogliere * (1 - progresso);
    const indice = Math.min(Math.floor(segmenti), punti.length - 2);
    const frazione = segmenti - indice;
    const da = punti[indice];
    const a = punti[indice + 1];
    const punta = { x: da.x + (a.x - da.x) * frazione, y: da.y + (a.y - da.y) * frazione };

    mostraFilo([...punti.slice(0, indice + 1), punta]);
    mostraGomitolo(segmenti);
    puntaFilo.setAttribute('cx', String(punta.x));
    puntaFilo.setAttribute('cy', String(punta.y));
    puntaFilo.setAttribute('visibility', 'visible');
    fotogrammaFilo = window.requestAnimationFrame(disegnaFotogramma);
  }

  fotogrammaFilo = window.requestAnimationFrame(disegnaFotogramma);
}

function disegna() {
  const { fase } = partita;
  const vinta = fase === 'vinta';
  const conclusa = vinta || fase === 'persa';
  const aperti = passaggiTeseo(partita);
  const prossimo = prossimoTratto(partita);

  posiziona(teseo, partita.teseo);
  if (partita.minotauro !== null) posiziona(minotauro, partita.minotauro);
  minotauro.hidden = partita.minotauro === null;

  caselle.forEach((casella, posizione) => {
    casella.toggleAttribute('data-passo', aperti.some((passaggio) => passaggio.posizione === posizione));
    casella.toggleAttribute('data-ritorno-filo', posizione === prossimo);
  });

  mappa.toggleAttribute('data-vittoria', vinta);
  gomitoloFinale.hidden = !vinta;
  comandi.hidden = conclusa;
  esito.hidden = !conclusa;
  if (conclusa) {
    titoloEsito.textContent = vinta ? 'Hai ritrovato l’uscita!' : 'Il Minotauro ti ha raggiunto';
    testoEsito.textContent = vinta
      ? 'L’ultimo tratto rientra nel gomitolo di Arianna.'
      : 'Riprova e segui il filo appena raggiungi il centro.';
    premio.hidden = !vinta;
    riprova.textContent = vinta ? 'Rigioca' : 'Riprova';
    titoloEsito.focus({ preventScroll: vinta });
    return;
  }

  let prossimoObiettivo = 'Raggiungi il centro.';
  if (fase === 'fuga') {
    if (partita.teseo !== partita.filo.at(-1)) prossimoObiettivo = 'Raggiungi la casella dorata per riprendere il filo.';
    else prossimoObiettivo = inVantaggio
      ? 'Hai un attimo di vantaggio. Segui il filo!'
      : 'Il Minotauro è sulle tue tracce. Riavvolgi il filo fino all’uscita.';
  }
  if (obiettivo.textContent !== prossimoObiettivo) obiettivo.textContent = prossimoObiettivo;
  const ritorno = aperti.find(({ posizione }) => posizione === prossimo);
  const indicazione = ritorno ? `Per riavvolgere il filo, vai ${direzioni[ritorno.direzione].nome}. ` : '';
  const direzioniDisponibili = `${indicazione}Puoi andare ${aperti.map(({ direzione }) => direzioni[direzione].nome).join(' o ')}.`;
  if (stato.textContent !== direzioniDisponibili) stato.textContent = direzioniDisponibili;
}

function fugaVisibile() {
  return partita.fase === 'fuga' && !gioco.hidden && !document.hidden;
}

function sincronizzaInseguimento() {
  if (!fugaVisibile()) {
    if (timerMinotauro !== undefined) {
      window.clearTimeout(timerMinotauro);
      timerMinotauro = undefined;
      tempoAlPasso = Math.max(0, scadenzaPasso - performance.now());
    }
    return;
  }
  if (timerMinotauro !== undefined) return;

  scadenzaPasso = performance.now() + tempoAlPasso;
  timerMinotauro = window.setTimeout(() => {
    timerMinotauro = undefined;
    tempoAlPasso = Math.max(0, scadenzaPasso - performance.now());
    if (!fugaVisibile()) return;

    inVantaggio = false;
    partita = avanzaMinotauro(partita);
    tempoAlPasso = intervalloMinotauro;
    disegna();
    sincronizzaInseguimento();
  }, tempoAlPasso);
}

function comincia() {
  fermaRiavvolgimento();
  window.clearTimeout(finePasso);
  finePasso = undefined;
  mossaInAttesa = undefined;
  partita = nuovaPartita();
  segmentiFiloIniziali = partita.filo.length;
  sincronizzaInseguimento();
  inVantaggio = false;
  intro.hidden = true;
  area.hidden = false;
  mappa.setAttribute('data-ripristino', '');
  mostraFilo(puntiDelFilo(partita.filo));
  mostraGomitolo(segmentiFiloIniziali);
  disegna();
  mappa.getBoundingClientRect();
  mappa.removeAttribute('data-ripristino');
  area.focus({ preventScroll: true });
  area.scrollIntoView({ block: 'nearest' });
}

function gioca(direzione: Direzione, ripetuta = false) {
  if (finePasso !== undefined) {
    if (!ripetuta) mossaInAttesa = direzione;
    return;
  }

  const precedente = partita;
  const prossima = muovi(precedente, direzione);
  if (prossima === precedente) return;
  if (precedente.fase === 'centro' && prossima.fase === 'fuga') {
    // Oltre ai tratti fra caselle, conta quello fra l’ingresso e il gomitolo.
    segmentiFiloIniziali = prossima.filo.length;
    inVantaggio = true;
    tempoAlPasso = vantaggioIniziale;
  }
  partita = prossima;
  disegna();
  sincronizzaInseguimento();

  if (prossima.fase === 'vinta') {
    mappa.scrollIntoView({ block: 'nearest' });
    riavvolgiFilo(precedente.filo, 0, durataUltimoTratto, () => {
      testoEsito.textContent = 'Il filo è tornato nel gomitolo di Arianna.';
    });
  } else if (prossima.filo !== precedente.filo) {
    if (precedente.fase === 'fuga') riavvolgiFilo(precedente.filo, prossima.filo.length, durataPasso);
    else mostraFilo(puntiDelFilo(prossima.filo));
  }

  if (comandi.hidden) return;
  finePasso = window.setTimeout(() => {
    finePasso = undefined;
    const mossa = mossaInAttesa;
    mossaInAttesa = undefined;
    if (mossa && !gioco.hidden && !document.hidden) gioca(mossa);
  }, durataPasso);
}

gioco.querySelector('[data-avvia-gioco]')!.addEventListener('click', comincia);
riprova.addEventListener('click', comincia);
document.addEventListener('visibilitychange', sincronizzaInseguimento);
new MutationObserver(sincronizzaInseguimento).observe(gioco, { attributeFilter: ['hidden'] });

area.addEventListener('click', (evento) => {
  if (!(evento.target instanceof Element)) return;
  const pulsante = evento.target.closest<HTMLButtonElement>('[data-direzione]');
  if (pulsante) {
    gioca(pulsante.dataset.direzione as Direzione);
    return;
  }
  const casella = evento.target.closest<HTMLElement>('[data-passo]');
  const passo = casella && passaggiTeseo(partita).find(({ posizione }) => posizione === Number(casella.dataset.casella));
  if (passo) gioca(passo.direzione);
});

area.addEventListener('keydown', (evento) => {
  if (comandi.hidden || !Object.hasOwn(direzioni, evento.key)) return;
  evento.preventDefault();
  gioca(evento.key as Direzione, evento.repeat);
});
