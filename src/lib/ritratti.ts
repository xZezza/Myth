const immagini = import.meta.glob<string>('../assets/ritratti/*.webp', {
  eager: true,
  import: 'default',
  query: '?url',
});

const descrizioni: Record<string, string> = {
  achille: 'Achille in armatura di bronzo all’accampamento greco',
  afrodite: 'Afrodite avvolta in un drappo rosato sulla riva del mare',
  apollo: 'Apollo con la lira e una corona d’alloro',
  apollodoro: 'Ritratto immaginario di un mitografo al tavolo di scrittura',
  arianna: 'Arianna con il gomitolo rosso all’ingresso del Labirinto',
  artemide: 'Artemide con l’arco e un cervo tra gli alberi',
  atena: 'Atena con l’elmo di bronzo e una civetta',
  caos: 'Una voragine avvolta nella nebbia, immagine del vuoto primordiale',
  cassandra: 'Cassandra sulle scale di un santuario troiano',
  'cavallo-di-troia': 'Il cavallo di legno su ruote davanti alle mura di Troia',
  crono: 'Crono con una falce di bronzo in un paesaggio roccioso',
  'dedalo-e-icaro': 'Dedalo e Icaro al lavoro su un’ala di piume',
  demetra: 'Demetra con un fascio di spighe in un campo di grano',
  dioniso: 'Dioniso incoronato d’edera con una coppa tra le vigne',
  edipo: 'Edipo con il bastone da viandante vicino alla Sfinge',
  elena: 'Elena con una stoffa ricamata davanti alle mura di Troia',
  era: 'Era con il diadema e un pavone al suo fianco',
  ermes: 'Ermes con il bastone del messaggero lungo una strada di pietra',
  esiodo: 'Ritratto immaginario del poeta Esiodo con un bastone da pastore',
  ettore: 'Ettore regge il suo elmo davanti alle mura di Troia',
  gea: 'Gea con una mano sulla terra, tra le radici di un olivo',
  minotauro: 'Il Minotauro, dalla testa di toro, tra le pareti del Labirinto',
  odisseo: 'Odisseo al timone di una nave sull’Egeo',
  omero: 'Ritratto immaginario di Omero con una lira affacciato sul mare',
  ovidio: 'Ritratto immaginario del poeta romano Ovidio con una tavoletta',
  paride: 'Paride tiene in mano il pomo dorato sulle pendici del monte Ida',
  penelope: 'Penelope disfa la tela al lume di una lampada',
  persefone: 'Persefone con una melagrana aperta sulla soglia dell’Oltretomba',
  perseo: 'Perseo con uno scudo di bronzo lucido',
  polifemo: 'Polifemo, il ciclope, accanto al suo gregge nella grotta',
  poseidone: 'Poseidone con il tridente davanti al mare mosso',
  prometeo: 'Prometeo protegge una brace dentro un fusto cavo',
  sofocle: 'Ritratto immaginario di Sofocle con un rotolo di papiro nel teatro',
  teseo: 'Teseo si volta in un passaggio del Labirinto',
  zeus: 'Zeus sul trono, con la folgore accanto',
};

export function ritrattoPer(id: string) {
  const url = immagini[`../assets/ritratti/${id}.webp`];
  const alt = descrizioni[id];
  return url && alt ? { url, alt } : undefined;
}
