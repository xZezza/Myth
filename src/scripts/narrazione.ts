type Comandi = {
  riproduci: HTMLButtonElement;
  interrompi: HTMLButtonElement;
  stato: HTMLElement;
  aggiorna: (fase: 'pronta' | 'lettura' | 'pausa') => void;
};

export function collegaNarrazione(scheda: HTMLElement) {
  const riproduci = scheda.querySelector<HTMLButtonElement>('[data-ascolta]');
  if (!riproduci) return;
  const etichetta = riproduci.querySelector('span')!;
  const interrompi = scheda.querySelector<HTMLButtonElement>('[data-interrompi]')!;
  const stato = scheda.querySelector<HTMLElement>('[data-stato-narrazione]')!;
  const etichette = {
    pronta: etichetta.textContent,
    lettura: 'Metti in pausa',
    pausa: 'Riprendi',
  };

  const aggiorna = (fase: keyof typeof etichette) => {
    etichetta.textContent = etichette[fase];
    if (fase === 'pronta' && document.activeElement === interrompi) riproduci.focus({ preventScroll: true });
    interrompi.hidden = fase === 'pronta';
  };

  const comandi = { riproduci, interrompi, stato, aggiorna };
  const audio = scheda.querySelector<HTMLAudioElement>('[data-audio-racconto]');
  if (audio) return collegaAudio(audio, comandi);
  return collegaSintesi(scheda, comandi);
}

function collegaAudio(audio: HTMLAudioElement, { riproduci, interrompi, stato, aggiorna }: Comandi) {
  let avviata = false;
  let richiesta = 0;

  function ferma() {
    richiesta++;
    avviata = false;
    audio.pause();
    audio.currentTime = 0;
    aggiorna('pronta');
  }

  function segnalaErrore() {
    if (!avviata) return;
    ferma();
    stato.textContent = 'L’audio non è partito. Puoi provare di nuovo.';
  }

  riproduci.addEventListener('click', () => {
    const tentativo = ++richiesta;
    if (!audio.paused) {
      audio.pause();
      aggiorna('pausa');
      return;
    }

    avviata = true;
    stato.textContent = '';
    if (audio.error) audio.load();
    aggiorna('lettura');
    void audio.play().catch(() => {
      if (richiesta === tentativo) segnalaErrore();
    });
  });

  audio.addEventListener('play', () => {
    if (avviata && !audio.paused) aggiorna('lettura');
  });
  audio.addEventListener('pause', () => {
    if (avviata && audio.paused && !audio.ended) aggiorna('pausa');
  });
  audio.addEventListener('ended', () => {
    if (audio.ended) ferma();
  });
  audio.addEventListener('error', segnalaErrore);
  interrompi.addEventListener('click', ferma);
  return ferma;
}

function collegaSintesi(scheda: HTMLElement, { riproduci, interrompi, stato, aggiorna }: Comandi) {
  const racconto = scheda.querySelector<HTMLElement>('[data-testo-racconto]')!;
  const sintesi = window.speechSynthesis;

  if (!sintesi || typeof SpeechSynthesisUtterance !== 'function') {
    riproduci.disabled = true;
    stato.textContent = 'La lettura ad alta voce non è disponibile in questo browser.';
    return;
  }

  // Alcuni browser caricano l’elenco delle voci in modo asincrono.
  sintesi.getVoices();

  let lettura: SpeechSynthesisUtterance[] | undefined;
  let inPausa = false;

  function azzera() {
    lettura = undefined;
    inPausa = false;
    aggiorna('pronta');
  }

  function ferma() {
    if (!lettura) return;
    azzera();
    sintesi.cancel();
  }

  riproduci.addEventListener('click', () => {
    if (lettura) {
      if (inPausa) sintesi.resume();
      else sintesi.pause();
      inPausa = !inPausa;
      aggiorna(inPausa ? 'pausa' : 'lettura');
      return;
    }

    const frasi: string[] = [];
    for (const blocco of Array.from(racconto.children)) {
      // I titoli separano il racconto dalle note editoriali.
      if (blocco.matches('h2, h3, h4, h5, h6')) break;
      const testo = (blocco.textContent ?? '').replace(/\s+/gu, ' ').trim();
      if (testo) frasi.push(...testo.split(/(?<=[.!?…])\s+/u));
    }
    if (!frasi.length) return;

    const italiane = sintesi.getVoices().filter(({ lang }) => /^it(?:-|$)/i.test(lang));
    const voce = italiane.find(({ localService, default: predefinita }) => localService && predefinita)
      ?? italiane.find(({ localService }) => localService)
      ?? italiane[0];
    const brani = frasi.map((frase) => {
      const brano = new SpeechSynthesisUtterance(frase);
      brano.lang = voce?.lang ?? 'it-IT';
      if (voce) brano.voice = voce;
      brano.rate = 0.94;
      return brano;
    });

    function segnalaErrore() {
      if (lettura !== brani) return;
      ferma();
      stato.textContent = 'La voce non è partita. Puoi provare di nuovo.';
    }

    brani.forEach((brano) => { brano.onerror = segnalaErrore; });
    brani.at(-1)!.onend = () => {
      if (lettura === brani) azzera();
    };

    lettura = brani;
    stato.textContent = '';
    aggiorna('lettura');
    try {
      if (sintesi.paused) sintesi.resume();
      for (const brano of brani) {
        if (lettura !== brani) break;
        sintesi.speak(brano);
      }
    } catch {
      segnalaErrore();
    }
  });

  interrompi.addEventListener('click', ferma);
  return ferma;
}
