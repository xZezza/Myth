export const mappa = [
  '###############',
  '#E#...........#',
  '#.#.#.#.#####.#',
  '#.....#.#.....#',
  '#.#.###.###.###',
  '#.#...#...#...#',
  '###.######..#.#',
  '#...#..CM...#.#',
  '#.#.#.#.###.#.#',
  '#.#.#.....#.#.#',
  '#.###.###.#####',
  '#.......#.....#',
  '###############',
];

export const direzioni = {
  ArrowUp: { x: 0, y: -1, nome: 'su', simbolo: '↑' },
  ArrowLeft: { x: -1, y: 0, nome: 'a sinistra', simbolo: '←' },
  ArrowDown: { x: 0, y: 1, nome: 'giù', simbolo: '↓' },
  ArrowRight: { x: 1, y: 0, nome: 'a destra', simbolo: '→' },
} as const;

export type Direzione = keyof typeof direzioni;
export const larghezza = mappa[0].length;
const ingresso = mappa.join('').indexOf('E');
const centro = mappa.join('').indexOf('C');
const tana = mappa.join('').indexOf('M');
export const puntoGomitolo = { x: ingresso % larghezza - 0.34, y: Math.floor(ingresso / larghezza) + 0.5 };

export interface Partita {
  fase: 'centro' | 'fuga' | 'vinta' | 'persa';
  teseo: number;
  minotauro: number | null;
  filo: number[];
  orme: number[];
}

export function nuovaPartita(): Partita {
  return { fase: 'centro', teseo: ingresso, minotauro: null, filo: [ingresso], orme: [] };
}

export function passaggi(posizione: number) {
  const colonna = posizione % larghezza;
  const riga = Math.floor(posizione / larghezza);

  return (Object.keys(direzioni) as Direzione[]).flatMap((direzione) => {
    const { x, y } = direzioni[direzione];
    const nuovaColonna = colonna + x;
    const nuovaRiga = riga + y;
    const casella = mappa[nuovaRiga]?.[nuovaColonna];
    return casella && casella !== '#'
      ? [{ direzione, posizione: nuovaRiga * larghezza + nuovaColonna }]
      : [];
  });
}

export function prossimoTratto(partita: Partita) {
  return partita.fase === 'fuga' ? partita.filo.at(-2) : undefined;
}

export function passaggiTeseo(partita: Partita) {
  if (partita.fase === 'vinta' || partita.fase === 'persa') return [];
  return passaggi(partita.teseo).filter(({ posizione }) =>
    posizione !== ingresso || partita.fase === 'centro' || prossimoTratto(partita) === ingresso
  );
}

export function muovi(partita: Partita, direzione: Direzione): Partita {
  const { fase, filo, minotauro, orme } = partita;
  const passo = passaggiTeseo(partita).find((passaggio) => passaggio.direzione === direzione);
  if (!passo) return partita;

  const teseo = passo.posizione;
  if (fase === 'centro') {
    const indice = filo.indexOf(teseo);
    const nuovoFilo = indice >= 0 ? filo.slice(0, indice + 1) : [...filo, teseo];
    return teseo === centro
      ? { ...partita, fase: 'fuga', teseo, minotauro: tana, filo: nuovoFilo, orme: [centro] }
      : { ...partita, teseo, filo: nuovoFilo };
  }

  if (teseo === minotauro) return { ...partita, fase: 'persa', teseo };
  const filoRimasto = teseo === prossimoTratto(partita) ? filo.slice(0, -1) : filo;
  if (teseo === ingresso) return { ...partita, fase: 'vinta', teseo, filo: filoRimasto };

  // Il Minotauro segue le orme di Teseo. Se Teseo chiude un giro, le orme del giro spariscono.
  const indiceOrma = orme.indexOf(teseo);
  const nuoveOrme = indiceOrma >= 0 ? orme.slice(0, indiceOrma + 1) : [...orme, teseo];
  return { ...partita, teseo, filo: filoRimasto, orme: nuoveOrme };
}

export function avanzaMinotauro(partita: Partita): Partita {
  if (partita.fase !== 'fuga' || partita.minotauro === null) return partita;

  const [minotauro, ...orme] = partita.orme;
  return {
    ...partita,
    minotauro,
    orme,
    fase: minotauro === partita.teseo ? 'persa' : 'fuga',
  };
}
