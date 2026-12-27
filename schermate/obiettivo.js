/* =========================================================
   obiettivo.js — il foglio «OBIETTIVO DI OGNI GIORNO» (da Io → La meta).

   Due modi (richiesta dell'utente 2026-12-27):
   - VARIABILE (predefinito): se registri un allenamento, l'obiettivo del giorno sale.
   - FISSO: sempre le stesse kcal, quelle della tua scheda (la media dei
     giorni completi). Gli allenamenti contano solo nel bilancio.
   Nel profilo: obiettivoGiorno = {modo: "fisso", da: "AAAA-MM-GG"}
   (assente = variabile). Vale da «da» in poi: i giorni passati restano com'erano.
   ========================================================= */

import * as store from "../dati/store.js";
import * as R from "../logica/riepilogo.js";
import { oggi } from "../logica/giorni.js";
import { icona } from "../grafica/icone.js";
import { numero, foglio, avviso } from "../ui.js";

/** @param onSalvato  () => …  per ridisegnare Io */
export function apriObiettivo({ onSalvato } = {}) {
  let fisso = R.obiettivoFisso();
  const daScheda = R.kcalScheda();
  const kcalFisse = daScheda || R.pianoKcal();

  const { el, chiudi } = foglio(`
    <div class="foglio-testa"><h2 class="titolo-romano">Obiettivo di ogni giorno</h2><button class="tondo" data-chiudi aria-label="Chiudi">${icona("chiudi")}</button></div>
    <p class="sotto">Quando registri un allenamento, le calorie da mangiare cambiano?</p>
    <div class="livelli">
      <button class="livello" data-modo="variabile"><b>Variabile</b><em>${numero(R.pianoKcal())} + attività</em>
        <small>Segue i tuoi allenamenti: quando ne registri uno, le sue calorie si aggiungono all'obiettivo.</small></button>
      <button class="livello" data-modo="fisso"><b>Fisso</b><em>${numero(kcalFisse)} kcal</em>
        <small>${daScheda ? "Sempre le stesse calorie: la media della tua scheda. Se cambi la scheda, si aggiorna da solo."
          : "Sempre le stesse calorie. Quando avrai una scheda con pranzo e cena, userà la sua media."}
          Gli allenamenti contano solo nel bilancio.</small></button>
    </div>
    <button class="pillola terra larga" data-salva>Salva</button>`);

  const disegna = () => el.querySelectorAll("[data-modo]").forEach((b) =>
    b.setAttribute("aria-pressed", String((b.dataset.modo === "fisso") === fisso)));

  el.addEventListener("click", (e) => {
    const modo = e.target.closest("[data-modo]")?.dataset.modo;
    if (modo) { fisso = modo === "fisso"; return disegna(); }
    if (!e.target.closest("[data-salva]")) return;
    if (fisso !== R.obiettivoFisso()) {
      store.salvaProfilo({ ...(store.profilo() ?? {}), obiettivoGiorno: fisso ? { modo: "fisso", da: oggi() } : { modo: "variabile" } });
    }
    avviso(fisso ? `Obiettivo fisso: ${numero(kcalFisse)} kcal al giorno` : "Obiettivo variabile: segue gli allenamenti");
    chiudi(); onSalvato?.();
  });
  disegna();
}
