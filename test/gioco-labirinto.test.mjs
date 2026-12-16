import assert from 'node:assert/strict';
import test from 'node:test';
import { avanzaMinotauro, mappa, muovi, nuovaPartita, passaggi, passaggiTeseo, prossimoTratto } from '../src/lib/gioco-labirinto.ts';

const andata = [
  'ArrowDown', 'ArrowDown', 'ArrowRight', 'ArrowRight',
  'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown',
  'ArrowLeft', 'ArrowLeft', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown',
  'ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowRight',
  'ArrowUp', 'ArrowUp', 'ArrowUp', 'ArrowUp', 'ArrowRight', 'ArrowRight',
];
const opposta = {
  ArrowUp: 'ArrowDown',
  ArrowDown: 'ArrowUp',
  ArrowLeft: 'ArrowRight',
  ArrowRight: 'ArrowLeft',
};

function raggiungiIlCentro() {
  const partita = andata.reduce(muovi, nuovaPartita());
  assert.equal(partita.fase, 'fuga');
  return partita;
}

test('i muri bloccano Teseo e tornare sui propri passi accorcia il filo', () => {
  const ingresso = nuovaPartita();
  assert.equal(muovi(ingresso, 'ArrowRight'), ingresso);

  const avanti = muovi(ingresso, 'ArrowDown');
  assert.equal(avanti.filo.length, 2);
  assert.deepEqual(muovi(avanti, 'ArrowUp'), ingresso);
});

test('il Minotauro percorre passaggi validi e raggiunge Teseo fermo', () => {
  let partita = raggiungiIlCentro();
  for (let passo = 0; passo < mappa.join('').length && partita.fase === 'fuga'; passo++) {
    const successiva = avanzaMinotauro(partita);
    assert.ok(passaggi(partita.minotauro).some(({ posizione }) => posizione === successiva.minotauro));
    assert.equal(successiva.teseo, partita.teseo);
    partita = successiva;
  }
  assert.equal(partita.fase, 'persa');
  assert.equal(partita.teseo, partita.minotauro);
});

test('seguire il filo riavvolge il gomitolo mentre il Minotauro rimane dietro', () => {
  let partita = raggiungiIlCentro();
  for (const [indice, direzione] of andata.toReversed().entries()) {
    const lunghezza = partita.filo.length;
    const prossimaCasella = prossimoTratto(partita);
    if (indice % 3 === 2) partita = avanzaMinotauro(partita);
    assert.notEqual(partita.minotauro, prossimaCasella);
    partita = muovi(partita, opposta[direzione]);
    assert.equal(partita.teseo, prossimaCasella);
    assert.equal(partita.filo.length, lunghezza - 1);
  }
  assert.equal(partita.fase, 'vinta');
  assert.deepEqual(partita.filo, nuovaPartita().filo);
});

test('dopo una deviazione Teseo riprende il filo dalla prossima casella segnata', () => {
  const partita = raggiungiIlCentro();
  const deviazione = ['ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowLeft'];
  const fuoriFilo = deviazione.reduce(muovi, partita);
  assert.equal(fuoriFilo.teseo, partita.filo[20]);
  assert.equal(fuoriFilo.filo, partita.filo);

  const allUscita = andata.slice(1, 20).toReversed()
    .reduce((stato, direzione) => muovi(stato, opposta[direzione]), fuoriFilo);
  assert.equal(allUscita.teseo, partita.filo[1]);
  assert.ok(!passaggiTeseo(allUscita).some(({ direzione }) => direzione === 'ArrowUp'));
  assert.equal(muovi(allUscita, 'ArrowUp'), allUscita);

  const riagganciato = ['ArrowUp', 'ArrowUp', 'ArrowRight'].reduce(muovi, fuoriFilo);
  assert.equal(riagganciato.teseo, prossimoTratto(partita));
  assert.deepEqual(riagganciato.filo, partita.filo.slice(0, -1));
});
