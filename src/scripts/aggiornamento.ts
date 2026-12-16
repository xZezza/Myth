export function registraOffline() {
  if (!('serviceWorker' in navigator)) return;

  const worker = navigator.serviceWorker;
  const home = document.querySelector<HTMLElement>('#inizio')!;
  const stato = document.querySelector<HTMLElement>('[data-stato-offline]')!;
  let registrazione: ServiceWorkerRegistration | undefined;
  let avevaController = Boolean(worker.controller);
  let aggiornamentoPronto = false;

  function aggiornaHome() {
    // Aspetta la home, così un aggiornamento non interrompe la lettura o il Labirinto.
    if (!aggiornamentoPronto || home.hidden || document.hidden || document.querySelector('dialog[open]')) return;
    aggiornamentoPronto = false;
    location.reload();
  }

  function controllaAggiornamenti() {
    if (!navigator.onLine || document.hidden) return;
    aggiornaHome();
    void registrazione?.update().catch(() => {
      // Al prossimo ritorno in primo piano la verifica riparte.
    });
  }

  worker.addEventListener('controllerchange', () => {
    if (!worker.controller) return;
    aggiornamentoPronto = avevaController;
    avevaController = true;
    aggiornaHome();
  });

  new MutationObserver(aggiornaHome).observe(home, { attributeFilter: ['hidden'] });
  document.addEventListener('close', aggiornaHome, { capture: true });
  document.addEventListener('visibilitychange', controllaAggiornamenti);
  window.addEventListener('online', controllaAggiornamenti);
  window.setInterval(controllaAggiornamenti, 60_000);

  void worker.register('/sw.js', { updateViaCache: 'none' })
    .then((risultato) => {
      registrazione = risultato;
      return worker.ready;
    })
    .then(() => {
      stato.hidden = false;
      stato.textContent = 'Schede disponibili offline';
    })
    .catch((errore) => console.warn('Impossibile preparare Mythos per la lettura offline.', errore));
}
