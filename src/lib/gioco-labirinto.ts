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
}

export function nuovaPartita(): Partita {
  return { fase: 'centro', teseo: ingresso, minotauro: null, filo: [ingresso] };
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

function insegui(minotauro: number, teseo: number) {
  const visitate = new Set([minotauro]);
  const coda = passaggi(minotauro).map(({ posizione }) => ({ posizione, primoPasso: posizione }));

  for (const { posizione, primoPasso } of coda) {
    if (posizione === teseo) return primoPasso;
    if (visitate.has(posizione)) continue;
    visitate.add(posizione);
    for (const vicino of passaggi(posizione)) {
      if (!visitate.has(vicino.posizione)) coda.push({ posizione: vicino.posizione, primoPasso });
    }
  }
  return minotauro;
}

export function muovi(partita: Partita, direzione: Direzione): Partita {
  const { fase, filo, minotauro } = partita;
  if (fase === 'vinta' || fase === 'persa') return partita;
  const passo = passaggi(partita.teseo).find((passaggio) => passaggio.direzione === direzione);
  if (!passo) return partita;

  const teseo = passo.posizione;
  if (fase === 'centro') {
    const indice = filo.indexOf(teseo);
    const nuovoFilo = indice >= 0 ? filo.slice(0, indice + 1) : [...filo, teseo];
    return teseo === centro
      ? { ...partita, fase: 'fuga', teseo, minotauro: tana, filo: nuovoFilo }
      : { ...partita, teseo, filo: nuovoFilo };
  }

  if (teseo === ingresso) return { ...partita, fase: 'vinta', teseo, filo: [ingresso] };
  if (teseo === minotauro) return { ...partita, fase: 'persa', teseo };
  const indice = filo.indexOf(teseo);
  const filoRimasto = indice >= 0 && indice < filo.length - 1 ? filo.slice(0, indice + 1) : filo;
  return { ...partita, teseo, filo: filoRimasto };
}

export function avanzaMinotauro(partita: Partita): Partita {
  if (partita.fase !== 'fuga' || partita.minotauro === null) return partita;

  const minotauro = insegui(partita.minotauro, partita.teseo);
  return {
    ...partita,
    minotauro,
    fase: minotauro === partita.teseo ? 'persa' : 'fuga',
  };
}
