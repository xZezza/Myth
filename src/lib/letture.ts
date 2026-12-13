export interface Lettura {
  autore: string;
  titolo: string;
  motivo: string;
  edizione: string;
  url: string;
  passo?: string;
  id?: string;
  schedaEdizione?: boolean;
  schede?: readonly string[];
  fonteAntica?: { testo: string; url: string };
}

export const dopoFry: Lettura[] = [
  {
    autore: 'Madeline Miller', titolo: 'Galatea', passo: 'Riscrittura illustrata · 72 pagine',
    motivo: 'Ovidio racconta il desiderio di Pigmalione e la statua che prende vita. Miller dà la parola alla donna che quella statua è diventata.',
    edizione: 'Sonzogno', schedaEdizione: true,
    url: 'https://sonzognoeditori.it/libro/scheda-libro/4540307/galatea',
    fonteAntica: { testo: 'Ovidio, Metamorfosi, 10.243–297', url: 'https://ftp.theoi.com/Text/OvidMetamorphoses10.html' },
  },
  {
    autore: 'Margaret Atwood', titolo: 'Il canto di Penelope', passo: 'Riscrittura · 160 pagine',
    schede: ['penelope', 'odisseo'],
    motivo: 'Il ritorno di Odisseo visto da Itaca. Penelope racconta la sua versione dall’Ade e le dodici ancelle dell’Odissea diventano un coro che la mette in discussione.',
    edizione: 'Ponte alle Grazie', schedaEdizione: true,
    url: 'https://catalogo.fondazionelia.org/content/il-canto-di-penelope-9788833311746',
    fonteAntica: { testo: 'Omero, Odissea, libro XXII', url: 'https://it.wikisource.org/wiki/Odissea_(Pindemonte)/Libro_XXII' },
  },
  {
    autore: 'Laura Orvieto', titolo: 'Storie della storia del mondo', passo: 'Riscrittura per ragazzi · Troia',
    schede: ['achille', 'paride', 'cavallo-di-troia'],
    motivo: 'Una madre racconta ai figli la storia di Troia, in episodi da leggere uno alla volta. Il libro arriva fino al cavallo di legno, oltre il punto in cui si chiude l’Iliade.',
    edizione: 'Giunti', schedaEdizione: true,
    url: 'https://giunti.it/products/storie-della-storia-del-mondo-orvieto-laura-9788809837881',
    fonteAntica: { testo: 'Omero, Iliade, libro XXIV', url: 'https://it.wikisource.org/wiki/Iliade_(Monti)/Libro_XXIV' },
  },
  {
    autore: 'Jean-Pierre Vernant', titolo: 'L’universo, gli dèi, gli uomini', passo: 'Miti raccontati per episodi',
    schede: ['caos', 'prometeo'],
    motivo: 'Dalla nascita del mondo alle avventure di Odisseo, uno studioso racconta i miti con il tono di chi li narra a voce. Puoi cominciare dall’episodio che ti incuriosisce di più.',
    edizione: 'Einaudi', schedaEdizione: true,
    url: 'https://opac.uniroma1.it/SebinaOpacRMS/resource/RMS00744239',
  },
  {
    autore: 'Jennifer Saint', titolo: 'Arianna', passo: 'Riscrittura · 364 pagine',
    schede: ['arianna', 'teseo', 'minotauro'],
    motivo: 'Per tornare nel Labirinto con un romanzo. Saint amplia l’episodio del filo seguendo le scelte di Arianna e di sua sorella Fedra, e le conseguenze per entrambe.',
    edizione: 'Sonzogno', schedaEdizione: true,
    url: 'https://www.sonzognoeditori.it/libro/scheda-libro/4542874/arianna',
    fonteAntica: { testo: 'Pseudo-Apollodoro, Epitome, 1.8–9 e 1.17–19', url: 'https://ftp.theoi.com/Text/ApollodorusE.html' },
  },
];
