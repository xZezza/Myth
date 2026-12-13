import assert from 'node:assert/strict';
import test from 'node:test';
import { avanzaMinotauro, mappa, muovi, nuovaPartita, passaggi } from '../src/lib/gioco-labirinto.ts';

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

test('seguire il filo verso l’ingresso lo riavvolge e conclude la partita', () => {
  let partita = raggiungiIlCentro();
  for (const direzione of andata.toReversed()) {
    const lunghezza = partita.filo.length;
    partita = muovi(partita, opposta[direzione]);
    assert.equal(partita.filo.length, lunghezza - 1);
  }
  assert.equal(partita.fase, 'vinta');
  assert.deepEqual(partita.filo, nuovaPartita().filo);
});
