export const generi = ['Dei', 'Eroi', 'Mostri', 'Mortali', 'Miti', 'Autori'] as const;

export const nomiAmbienti = [
  'Le origini',
  'Olimpo',
  'Labirinto',
  'Terra degli eroi',
  'Troia',
  'Il mare di Odisseo',
  'Oltretomba',
] as const;

export const ambienti = [
  { nome: nomiAmbienti[0], id: 'le-origini', illustrazione: 'L’alba illumina una valle primordiale fra rocce, cascate e nebbia' },
  { nome: nomiAmbienti[1], id: 'olimpo', illustrazione: 'Zeus siede sul trono accanto alla sua folgore, in un portico aperto sulle montagne e sulle nubi' },
  { nome: nomiAmbienti[2], id: 'labirinto', illustrazione: 'Arianna tiene il gomitolo rosso mentre Teseo si addentra nei corridoi di pietra del Labirinto' },
  { nome: nomiAmbienti[3], id: 'terra-degli-eroi', illustrazione: 'Perseo osserva una cittadella da un sentiero di pietra tra gli olivi' },
  { nome: nomiAmbienti[4], id: 'troia', illustrazione: 'Gli abitanti di Troia osservano il cavallo di legno su ruote davanti alla porta della città' },
  { nome: nomiAmbienti[5], id: 'il-mare-di-odisseo', illustrazione: 'Odisseo e i suoi compagni navigano su una nave di legno tra le onde' },
  { nome: nomiAmbienti[6], id: 'oltretomba', illustrazione: 'Persefone tiene una melagrana accanto a un fiume sotterraneo, ai piedi di una scalinata' },
];

export function nomePerIndice(nome: string) {
  return nome.replace(/^(?:il |lo |la |l[’'])/i, '');
}
