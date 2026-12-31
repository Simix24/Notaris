"use strict";

const $ = (s) => document.querySelector(s);
const REPARTI = ["uomo", "donna", "bambino"];
const CATEGORIE = ["felpe", "giacche", "maglie", "pantaloni", "tutto"];
const Maiu = (s) => s[0].toUpperCase() + s.slice(1);
const ETICHETTE = { bambino: "For Kids" };
const Nome = (r) => ETICHETTE[r] || Maiu(r);
const euro = (n) => n.toLocaleString("it-IT", { style: "currency", currency: "EUR" });
const perId = new Map(PRODOTTI.map((x) => [x.id, x]));
const trova = (id) => perId.get(id);
const ridotto = matchMedia("(prefers-reduced-motion: reduce)");

const leggi = (k) => {
  try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; }
};
let pref = leggi("pref").filter(trova);
let cart = leggi("cart").filter((r) => trova(r.id) && trova(r.id).colori[r.col]);

function badge(el, n) {
  const cambia = el.textContent !== String(n);
  el.textContent = n;
  el.hidden = n === 0;
  if (cambia && n > 0 && !ridotto.matches) {
    el.classList.remove("pop");
    void el.offsetWidth;
    el.classList.add("pop");
  }
}

function salva() {
  try {
    localStorage.setItem("pref", JSON.stringify(pref));
    localStorage.setItem("cart", JSON.stringify(cart));
  } catch {}
  badge($("#nPref"), pref.length);
  badge($("#nCart"), cart.reduce((t, r) => t + r.q, 0));
}

let avvisoTimer;
function avviso(testo) {
  const a = $("#avviso");
  a.textContent = testo;
  a.classList.add("su");
  clearTimeout(avvisoTimer);
  avvisoTimer = setTimeout(() => a.classList.remove("su"), 2400);
}

const foto = (src, alt) =>
  `<img src="${src}" alt="${alt}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='Notaris_Logo.png';this.classList.add('vuota')">`;

const card = (x) => `
  <button class="card rivela" data-apri="${x.id}" aria-label="${x.nome}, ${euro(x.prezzo)}">
    <span class="foto">${x.novita ? '<span class="tag">Novità</span>' : ""}${foto(x.colori[0][2], x.nome)}</span>
    <span class="nome">${x.nome}</span>
    <span class="sotto">${Maiu(x.categoria)} ${Nome(x.reparto)}</span>
    <span class="prezzo">${euro(x.prezzo)}</span>
  </button>`;

const griglia = (lista, vuoto) =>
  lista.length
    ? `<div class="griglia">${lista.map(card).join("")}</div>`
    : `<p class="vuoto-msg">${vuoto}</p>`;

function home() {
  return `
  <section class="hero">
    <img class="hero-logo" src="ragazzifelpa.jpeg" alt="Notaris" fetchpriority="high" decoding="async" onerror="this.remove()">
    <a class="btn chiaro" href="#/novita">Scopri le novità</a>
  </section>

  <section>
    <h2 class="rivela">Acquista per reparto</h2>
    <div class="categorie">
      ${REPARTI.map((r) => `<a class="categoria rivela" href="#/c/${r}/tutto"><span><small>Collezione</small>${Nome(r)}</span></a>`).join("")}
    </div>
  </section>

  <section class="video">
    <video src="${VIDEO}" controls muted loop playsinline preload="none"></video>
  </section>

  <section>
    <h2 class="rivela">Nuovi prodotti</h2>
    <div class="carosello" id="carosello">
      ${PRODOTTI.filter((x) => x.novita).slice(0, 8).map(card).join("") || "<p>Presto in arrivo.</p>"}
    </div>
    <div class="progressione" aria-hidden="true"><span id="barra"></span></div>
  </section>

  <section class="community">
    <h2 class="rivela">Entra nella community</h2>
    <p class="rivela">Iscriviti per ricevere l'anteprima dei nuovi drop e offerte esclusive solo a chi fa parte del club.</p>
    <ul class="vantaggi rivela">
      <li>Accesso anticipato ai drop</li>
      <li>-20% sul primo ordine</li>
      <li>Offerte esclusive</li>
    </ul>
    <form id="iscrivi" class="rivela">
      <input type="email" name="email" required placeholder="Inserisci la tua email" aria-label="Email" autocomplete="email" inputmode="email">
      <button class="btn nero">Iscriviti gratis</button>
    </form>
  </section>`;
}

function carrello() {
  if (!cart.length)
    return `<section><h1>Carrello</h1><p class="vuoto-msg">Il carrello è vuoto.</p><a class="btn" href="#/novita">Vai alle novità</a></section>`;
  const totale = cart.reduce((t, r) => t + trova(r.id).prezzo * r.q, 0);
  return `<section><h1>Carrello</h1>
  ${cart.map((r, i) => {
    const x = trova(r.id);
    return `
    <div class="riga rivela">
      <span class="foto">${foto(x.colori[r.col][2], x.nome)}</span>
      <div><b>${x.nome}</b><br>${x.colori[r.col][0]}, taglia ${r.taglia}<br>${euro(x.prezzo)}</div>
      <div class="qta">
        <button data-q="-1" data-i="${i}" aria-label="Togli uno">−</button>
        <span aria-label="Quantità">${r.q}</span>
        <button data-q="1" data-i="${i}" aria-label="Aggiungi uno">+</button>
      </div>
    </div>`;
  }).join("")}
  <h2>Totale ${euro(totale)}</h2>
  <button class="btn" id="ordina">Invia ordine via email</button></section>`;
}

function mostra() {
  const [, pagina, reparto, cat] = location.hash.split("/");
  let html, titolo = "Notaris";
  if (pagina === "c" && REPARTI.includes(reparto)) {
    const lista = PRODOTTI
      .filter((x) => x.reparto === reparto && (cat === "tutto" || x.categoria === cat))
      .sort((a, b) => a.categoria.localeCompare(b.categoria) || a.nome.localeCompare(b.nome));
    titolo = `${Nome(reparto)} — Notaris`;
    html = `<section><h1>${Nome(reparto)}</h1>
      <div class="filtri">${CATEGORIE.map((k) => `<a href="#/c/${reparto}/${k}" class="${k === cat ? "attivo" : ""}" ${k === cat ? 'aria-current="page"' : ""}>${Maiu(k)}</a>`).join("")}</div>
      ${griglia(lista, "Nessun prodotto in questa sezione.")}</section>`;
  } else if (pagina === "novita") {
    titolo = "Novità — Notaris";
    html = `<section><h1>Novità</h1>${griglia(PRODOTTI.filter((x) => x.novita), "Presto in arrivo.")}</section>`;
  } else if (pagina === "preferiti") {
    titolo = "Preferiti — Notaris";
    html = `<section><h1>Preferiti</h1>${griglia(pref.map(trova), "Non hai ancora preferiti. Apri un prodotto e aggiungilo con il cuore.")}</section>`;
  } else if (pagina === "carrello") {
    titolo = "Carrello — Notaris";
    html = carrello();
  } else {
    html = home();
  }
  document.title = titolo;
  $("#app").innerHTML = html;
  osserva();
  preparaCarosello();
}

function apriScheda(x, col = 0, taglia = "") {
  const taglie = x.reparto === "bambino" ? ["4", "6", "8", "10", "12"] : ["S", "M", "L", "XL"];
  const s = $("#scheda");
  const neiPref = pref.includes(x.id);
  s.innerHTML = `
    <button class="chiudi" aria-label="Chiudi">✕</button>
    <div class="foto">${foto(x.colori[col][2], x.nome)}</div>
    <div>
      <h2>${x.nome}</h2>
      <p class="prezzo">${euro(x.prezzo)}</p>
      <p class="etichetta-scelta">Colore <span>${x.colori[col][0]}</span></p>
      <div class="scelte">
        ${x.colori.map((k, i) => `<button class="pallino ${i === col ? "attivo" : ""}" style="background:${k[1]}" data-col="${i}" aria-label="Colore ${k[0]}" aria-pressed="${i === col}"></button>`).join("")}
      </div>
      <p class="etichetta-scelta">Taglia ${taglia ? `<span>${taglia}</span>` : ""}</p>
      <div class="scelte">
        ${taglie.map((t) => `<button class="taglia ${t === taglia ? "attivo" : ""}" data-taglia="${t}" aria-pressed="${t === taglia}">${t}</button>`).join("")}
      </div>
      <button class="btn" id="compra">Aggiungi al carrello</button>
      <button class="btn vuoto" id="cuore" aria-pressed="${neiPref}">
        ${neiPref ? "♥ Nei preferiti" : "♡ Aggiungi ai preferiti"}
      </button>
    </div>`;
  s.onclick = (e) => {
    const b = e.target.closest("button");
    if (e.target === s || b?.classList.contains("chiudi")) return s.close();
    if (!b) return;
    if (b.dataset.col !== undefined) {
      apriScheda(x, +b.dataset.col, taglia);
    } else if (b.dataset.taglia) {
      apriScheda(x, col, b.dataset.taglia);
    } else if (b.id === "cuore") {
      const aggiungi = !pref.includes(x.id);
      pref = aggiungi ? [...pref, x.id] : pref.filter((i) => i !== x.id);
      salva(); mostra(); apriScheda(x, col, taglia);
      avviso(aggiungi ? "Aggiunto ai preferiti" : "Rimosso dai preferiti");
    } else if (b.id === "compra") {
      if (!taglia) { b.textContent = "Scegli prima la taglia"; return; }
      const r = cart.find((r) => r.id === x.id && r.col === col && r.taglia === taglia);
      if (r) r.q++; else cart.push({ id: x.id, col, taglia, q: 1 });
      salva(); mostra(); s.close();
      avviso("Aggiunto al carrello");
    }
  };
  if (!s.open) s.showModal();
}

$("#voci").innerHTML =
  REPARTI.map((r) => `
  <details name="rep">
    <summary>${Nome(r)}</summary>
    ${CATEGORIE.map((k) => `<a href="#/c/${r}/${k}">${Maiu(k)}</a>`).join("")}
  </details>`).join("") +
  `<a class="grande" href="#/novita">Novità</a>`;

$("#apri").onclick = () => $("#menu").showModal();
$("#menu").onclick = (e) => {
  if (e.target.matches("#menu, a, .chiudi")) $("#menu").close();
};

$("#app").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.apri) {
    apriScheda(trova(b.dataset.apri));
  } else if (b.dataset.q) {
    const i = +b.dataset.i;
    cart[i].q += +b.dataset.q;
    if (cart[i].q < 1) cart.splice(i, 1);
    salva(); mostra();
  } else if (b.id === "ordina") {
    const righe = cart.map((r) => `${r.q} x ${trova(r.id).nome}, ${trova(r.id).colori[r.col][0]}, taglia ${r.taglia}`);
    const totale = cart.reduce((t, r) => t + trova(r.id).prezzo * r.q, 0);
    location.href = `mailto:${EMAIL_ORDINI}?subject=${encodeURIComponent("Ordine Notaris")}&body=${encodeURIComponent(righe.join("\n") + `\n\nTotale: ${euro(totale)}`)}`;
  }
};

$("#app").onsubmit = (e) => {
  e.preventDefault();
  const email = e.target.email.value.trim();
  location.href = `mailto:${EMAIL_ORDINI}?subject=${encodeURIComponent("Iscrizione community Notaris")}&body=${encodeURIComponent(email)}`;
  avviso("Grazie! Completa l'iscrizione dalla tua email");
};

const osservatore = ridotto.matches
  ? null
  : new IntersectionObserver(
      (voci) => {
        for (const v of voci)
          if (v.isIntersecting) {
            v.target.classList.add("dentro");
            osservatore.unobserve(v.target);
          }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );

function osserva() {
  const els = document.querySelectorAll(".rivela:not(.dentro)");
  if (!osservatore) {
    els.forEach((el) => el.classList.add("dentro"));
    return;
  }
  els.forEach((el, i) => {
    el.style.transitionDelay = `${Math.min(i % 8, 7) * 60}ms`;
    osservatore.observe(el);
  });
}

function preparaCarosello() {
  const c = $("#carosello"), barra = $("#barra");
  if (!c) return;
  const aggiorna = () => {
    const max = c.scrollWidth - c.clientWidth;
    if (barra) barra.style.width = (max > 0 ? 12 + (c.scrollLeft / max) * 88 : 100) + "%";
  };
  c.addEventListener("scroll", aggiorna, { passive: true });
  addEventListener("resize", aggiorna, { passive: true });
  aggiorna();

  let giu = false, x0 = 0, s0 = 0, mosso = false;
  c.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;
    giu = true; mosso = false;
    x0 = e.clientX; s0 = c.scrollLeft;
    c.classList.add("trascina");
    c.setPointerCapture(e.pointerId);
  });
  c.addEventListener("pointermove", (e) => {
    if (!giu) return;
    const dx = e.clientX - x0;
    if (Math.abs(dx) > 4) mosso = true;
    c.scrollLeft = s0 - dx;
  });
  const fine = () => { giu = false; c.classList.remove("trascina"); };
  c.addEventListener("pointerup", fine);
  c.addEventListener("pointercancel", fine);
  c.addEventListener("click", (e) => {
    if (mosso) { e.preventDefault(); e.stopPropagation(); mosso = false; }
  }, true);
}

window.addEventListener("hashchange", () => {
  $("#scheda").close();
  mostra();
  scrollTo({ top: 0 });
});

salva();
mostra();
