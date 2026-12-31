"use strict";

const $ = (s) => document.querySelector(s);
const REPARTI = ["uomo", "donna", "bambino"];
const CATEGORIE = ["felpe", "giacche", "maglie", "pantaloni", "tutto"];
const Maiu = (s) => s[0].toUpperCase() + s.slice(1);
const ETICHETTE = { bambino: "For Kids" };
const Nome = (r) => ETICHETTE[r] || Maiu(r);
const euro = (n) =>
  n.toLocaleString("it-IT", { style: "currency", currency: "EUR" });
const perId = new Map(PRODOTTI.map((x) => [x.id, x]));
const trova = (id) => perId.get(id);
const ridotto = matchMedia("(prefers-reduced-motion: reduce)");

const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const leggi = (k) => {
  try {
    return JSON.parse(localStorage.getItem(k)) || [];
  } catch {
    return [];
  }
};

let pref = leggi("pref").filter((id) => trova(id));
let cart = leggi("cart").filter((r) => {
  const x = trova(r?.id);
  return x && Array.isArray(x.colori) && x.colori[r.col] && r.q > 0;
});

function badge(el, n) {
  if (!el) return;
  const cambia = el.textContent !== String(n);
  el.textContent = String(n);
  el.hidden = n === 0;
  if (cambia && n > 0 && !ridotto.matches) {
    el.classList.remove("pop");
    void el.offsetWidth;
    el.classList.add("pop");
  }
}

function aggiornaBadge() {
  badge($("#nPref"), pref.length);
  badge(
    $("#nCart"),
    cart.reduce((t, r) => t + r.q, 0),
  );
}

function salva() {
  try {
    localStorage.setItem("pref", JSON.stringify(pref));
    localStorage.setItem("cart", JSON.stringify(cart));
  } catch {}
  aggiornaBadge();
}

let avvisoTimer;
function avviso(testo) {
  const a = $("#avviso");
  if (!a) return;
  a.textContent = testo;
  a.classList.add("su");
  clearTimeout(avvisoTimer);
  avvisoTimer = setTimeout(() => a.classList.remove("su"), 2400);
}

function foto(src, alt, eager = false) {
  const safeSrc = esc(src || "Notaris_Logo.png");
  const safeAlt = esc(alt);
  const loading = eager ? "eager" : "lazy";
  return `<img src="${safeSrc}" alt="${safeAlt}" loading="${loading}" decoding="async" data-fallback="1">`;
}

document.addEventListener(
  "error",
  (e) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement)) return;
    if (img.classList.contains("hero-logo")) {
      img.remove();
      return;
    }
    if (img.dataset.fallback === "1" && !img.classList.contains("vuota")) {
      img.dataset.fallback = "2";
      img.src = "Notaris_Logo.png";
      img.classList.add("vuota");
    }
  },
  true,
);

const card = (x) => `
  <button class="card rivela" type="button" data-apri="${esc(x.id)}" aria-label="${esc(x.nome)}, ${esc(euro(x.prezzo))}">
    <span class="foto">${x.novita ? '<span class="tag">Novità</span>' : ""}${foto(x.colori[0]?.[2], x.nome)}</span>
    <span class="nome">${esc(x.nome)}</span>
    <span class="sotto">${esc(Maiu(x.categoria))} ${esc(Nome(x.reparto))}</span>
    <span class="prezzo">${esc(euro(x.prezzo))}</span>
  </button>`;

const griglia = (lista, vuoto) =>
  lista.length
    ? `<div class="griglia">${lista.map(card).join("")}</div>`
    : `<p class="vuoto-msg">${esc(vuoto)}</p>`;

function home() {
  const heroSrc = typeof HERO === "string" && HERO ? HERO : "bluhoodiecar.jpeg";
  const novita = PRODOTTI.filter((x) => x.novita).slice(0, 8);
  return `
  <section class="hero">
    <img class="hero-logo" src="${esc(heroSrc)}" alt="Notaris" fetchpriority="high" decoding="async">
    <a class="btn chiaro" href="#/novita">Scopri le novità</a>
  </section>

  <section>
    <h2 class="rivela">Acquista per reparto</h2>
    <div class="categorie">
      ${REPARTI.map((r) => `<a class="categoria rivela" href="#/c/${r}/tutto"><span><small>Collezione</small>${esc(Nome(r))}</span></a>`).join("")}
    </div>
  </section>

  <section class="video">
    <video id="videoHome" src="${esc(VIDEO)}" muted loop playsinline preload="metadata"></video>
  </section>

  <section>
    <h2 class="rivela">Nuovi prodotti</h2>
    <div class="carosello" id="carosello">
      ${novita.length ? novita.map(card).join("") : "<p>Presto in arrivo.</p>"}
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
      <button class="btn nero" type="submit">Iscriviti gratis</button>
    </form>
  </section>`;
}

function carrello() {
  if (!cart.length) {
    return `<section><h1>Carrello</h1><p class="vuoto-msg">Il carrello è vuoto.</p><a class="btn" href="#/novita">Vai alle novità</a></section>`;
  }
  const totale = cart.reduce((t, r) => t + trova(r.id).prezzo * r.q, 0);
  return `<section><h1>Carrello</h1>
  ${cart
    .map((r, i) => {
      const x = trova(r.id);
      const col = x.colori[r.col] || x.colori[0];
      return `
      <div class="riga rivela">
        <span class="foto">${foto(col[2], x.nome)}</span>
        <div><b>${esc(x.nome)}</b><br>${esc(col[0])}, taglia ${esc(r.taglia)}<br>${esc(euro(x.prezzo))}</div>
        <div class="qta">
          <button type="button" data-q="-1" data-i="${i}" aria-label="Togli uno">−</button>
          <span aria-label="Quantità">${r.q}</span>
          <button type="button" data-q="1" data-i="${i}" aria-label="Aggiungi uno">+</button>
        </div>
      </div>`;
    })
    .join("")}
  <h2>Totale - ${esc(euro(totale))}</h2>
  <button class="btn" type="button" id="ordina">Invia ordine via email</button></section>`;
}

function mostra() {
  const [, pagina, reparto, cat] = location.hash.split("/");
  let html;
  let titolo = "Notaris";

  if (pagina === "c" && REPARTI.includes(reparto)) {
    const lista = PRODOTTI.filter(
      (x) => x.reparto === reparto && (cat === "tutto" || x.categoria === cat),
    ).sort(
      (a, b) =>
        a.categoria.localeCompare(b.categoria) || a.nome.localeCompare(b.nome),
    );
    titolo = `${Nome(reparto)} — Notaris`;
    html = `<section><h1>${esc(Nome(reparto))}</h1>
      <div class="filtri">${CATEGORIE.map((k) => `<a href="#/c/${reparto}/${k}" class="${k === cat ? "attivo" : ""}" ${k === cat ? 'aria-current="page"' : ""}>${esc(Maiu(k))}</a>`).join("")}</div>
      ${griglia(lista, "Nessun prodotto in questa sezione.")}</section>`;
  } else if (pagina === "novita") {
    titolo = "Novità — Notaris";
    html = `<section><h1>Novità</h1>${griglia(
      PRODOTTI.filter((x) => x.novita),
      "Presto in arrivo.",
    )}</section>`;
  } else if (pagina === "preferiti") {
    titolo = "Preferiti — Notaris";
    html = `<section><h1>Preferiti</h1>${griglia(pref.map(trova).filter(Boolean), "Non hai ancora preferiti. Apri un prodotto e aggiungilo con il cuore.")}</section>`;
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
  preparaVideo();
}

/* Stato scheda prodotto isolato: zero ri-render completo al cambio variante */
const statoScheda = { prodotto: null, col: 0, taglia: "", erroreTaglia: false };

function renderScheda() {
  const s = $("#scheda");
  const x = statoScheda.prodotto;
  if (!s || !x) return;

  const colIdx = Math.min(Math.max(statoScheda.col, 0), x.colori.length - 1);
  const coloreAttuale = x.colori[colIdx];
  const taglie =
    x.reparto === "bambino"
      ? ["4", "6", "8", "10", "12"]
      : ["S", "M", "L", "XL"];
  const neiPref = pref.includes(x.id);

  s.innerHTML = `
    <div class="scheda-barra">
      <span class="scheda-kicker">${esc(Maiu(x.categoria))} · ${esc(Nome(x.reparto))}</span>
      <button class="chiudi" type="button" aria-label="Chiudi scheda">✕</button>
    </div>
    <div class="scheda-corpo">
      <div class="foto scheda-foto">${foto(coloreAttuale[2], `${x.nome} —${coloreAttuale[0]}`, true)}</div>
      <div class="scheda-info">
        <h2>${esc(x.nome)}</h2>
        <p class="prezzo">${esc(euro(x.prezzo))}</p>

        <p class="etichetta-scelta">Colore <span>${esc(coloreAttuale[0])}</span></p>
        <div class="scelte" role="group" aria-label="Colori disponibili">
          ${x.colori
            .map(
              (k, i) =>
                `<button class="pallino ${i === colIdx ? "attivo" : ""}" type="button" style="background:${esc(k[1])}" data-col="${i}" aria-label="Colore ${esc(k[0])}" aria-pressed="${i === colIdx}"></button>`,
            )
            .join(
              "",
            )} </div>  <p class="etichetta-scelta">Taglia ${statoScheda.taglia ? `<span>${esc(statoScheda.taglia)}</span>` : ""}</p>
        <div class="scelte" role="group" aria-label="Taglie disponibili">
          ${taglie
            .map(
              (t) =>
                `<button class="taglia ${t === statoScheda.taglia ? "attivo" : ""}" type="button" data-taglia="${esc(t)}" aria-pressed="${t === statoScheda.taglia}">${esc(t)}</button>`,
            )
            .join("")}
        </div>

        <div class="scheda-azioni">
          <button class="btn" type="button" id="compra">${statoScheda.erroreTaglia ? "Seleziona una taglia" : "Aggiungi al carrello"}</button>
          <button class="btn vuoto" type="button" id="cuore" aria-pressed="${neiPref}">
            ${neiPref ? "♥ Nei preferiti" : "♡ Aggiungi ai preferiti"}
          </button>
        </div>
      </div>
    </div>`;
}

function apriScheda(x, col = 0, taglia = "") {
  if (!x) return;
  const s = $("#scheda");
  statoScheda.prodotto = x;
  statoScheda.col = col;
  statoScheda.taglia = taglia;
  statoScheda.erroreTaglia = false;
  renderScheda();
  if (!s.open) s.showModal();
  s.scrollTop = 0;
}

$("#scheda").addEventListener("click", (e) => {
  const s = $("#scheda");
  const b = e.target.closest("button");
  if (e.target === s || b?.classList.contains("chiudi")) {
    s.close();
    return;
  }
  if (!b || !statoScheda.prodotto) return;

  const x = statoScheda.prodotto;
  if (b.dataset.col !== undefined) {
    statoScheda.col = Number(b.dataset.col);
    renderScheda();
  } else if (b.dataset.taglia) {
    statoScheda.taglia = b.dataset.taglia;
    statoScheda.erroreTaglia = false;
    renderScheda();
  } else if (b.id === "cuore") {
    const aggiungi = !pref.includes(x.id);
    pref = aggiungi ? [...pref, x.id] : pref.filter((i) => i !== x.id);
    salva();
    if (location.hash.startsWith("#/preferiti")) mostra();
    renderScheda();
    avviso(aggiungi ? "Aggiunto ai preferiti" : "Rimosso dai preferiti");
  } else if (b.id === "compra") {
    if (!statoScheda.taglia) {
      statoScheda.erroreTaglia = true;
      renderScheda();
      avviso("Seleziona una taglia prima di continuare");
      return;
    }
    const r = cart.find(
      (item) =>
        item.id === x.id &&
        item.col === statoScheda.col &&
        item.taglia === statoScheda.taglia,
    );
    if (r) r.q += 1;
    else
      cart.push({
        id: x.id,
        col: statoScheda.col,
        taglia: statoScheda.taglia,
        q: 1,
      });
    salva();
    if (location.hash.startsWith("#/carrello")) mostra();
    s.close();
    avviso("Aggiunto al carrello");
  }
});

$("#voci").innerHTML =
  REPARTI.map(
    (r) => `
  <details name="rep">
    <summary>${esc(Nome(r))}</summary>
    ${CATEGORIE.map((k) => `<a href="#/c/${r}/${k}">${esc(Maiu(k))}</a>`).join("")}
  </details>`,
  ).join("") + `<a class="grande" href="#/novita">Novità</a>`;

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
    const i = Number(b.dataset.i);
    if (!cart[i]) return;
    cart[i].q += Number(b.dataset.q);
    if (cart[i].q < 1) cart.splice(i, 1);
    salva();
    mostra();
  } else if (b.id === "ordina") {
    const righe = cart.map((r) => {
      const x = trova(r.id);
      const col = x.colori[r.col] || x.colori[0];
      return `${r.q} x ${x.nome}, ${col[0]}, taglia ${r.taglia}`;
    });
    const totale = cart.reduce((t, r) => t + trova(r.id).prezzo * r.q, 0);
    location.href = `mailto:${EMAIL_ORDINI}?subject=${encodeURIComponent("Ordine Notaris")}&body=${encodeURIComponent(
      `${righe.join("\n")}\n\nTotale: ${euro(totale)}`,
    )}`;
  }
};

$("#app").onsubmit = (e) => {
  e.preventDefault();
  const email = e.target.email?.value.trim();
  if (!email) return;
  location.href = `mailto:${EMAIL_ORDINI}?subject=${encodeURIComponent("Iscrizione community Notaris")}&body=${encodeURIComponent(email)}`;
  avviso("Grazie! Completa l'iscrizione dalla tua email");
};

const osservatore = ridotto.matches
  ? null
  : new IntersectionObserver(
      (voci) => {
        for (const v of voci) {
          if (v.isIntersecting) {
            v.target.classList.add("dentro");
            osservatore.unobserve(v.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px 40px 0px" },
    );

function osserva() {
  const els = document.querySelectorAll(".rivela:not(.dentro)");
  if (!osservatore) {
    els.forEach((el) => el.classList.add("dentro"));
    return;
  }
  els.forEach((el, i) => {
    el.style.transitionDelay = `${Math.min(i % 6, 5) * 45}ms`;
    osservatore.observe(el);
  });
  setTimeout(() => {
    document
      .querySelectorAll(".rivela:not(.dentro)")
      .forEach((el) => el.classList.add("dentro"));
  }, 1400);
}

let resizeCarosello;
function preparaCarosello() {
  const c = $("#carosello");
  const barra = $("#barra");
  if (resizeCarosello) {
    removeEventListener("resize", resizeCarosello);
    resizeCarosello = null;
  }
  if (!c) return;

  const aggiorna = () => {
    const max = c.scrollWidth - c.clientWidth;
    if (barra)
      barra.style.width = `${max > 0 ? 12 + (c.scrollLeft / max) * 88 : 100}%`;
  };
  resizeCarosello = aggiorna;
  c.addEventListener("scroll", aggiorna, { passive: true });
  addEventListener("resize", resizeCarosello, { passive: true });
  aggiorna();

  let giu = false,
    x0 = 0,
    s0 = 0,
    mosso = false;
  c.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;
    giu = true;
    mosso = false;
    x0 = e.clientX;
    s0 = c.scrollLeft;
    c.classList.add("trascina");
    c.setPointerCapture(e.pointerId);
  });
  c.addEventListener("pointermove", (e) => {
    if (!giu) return;
    const dx = e.clientX - x0;
    if (Math.abs(dx) > 5) mosso = true;
    c.scrollLeft = s0 - dx;
  });
  const fine = () => {
    giu = false;
    c.classList.remove("trascina");
  };
  c.addEventListener("pointerup", fine);
  c.addEventListener("pointercancel", fine);
  c.addEventListener(
    "click",
    (e) => {
      if (mosso) {
        e.preventDefault();
        e.stopPropagation();
        mosso = false;
      }
    },
    true,
  );
}

window.addEventListener("hashchange", () => {
  const s = $("#scheda");
  if (s?.open) s.close();
  mostra();
  scrollTo({ top: 0, behavior: "instant" });
});

aggiornaBadge();
mostra();
// Video: parte da solo quando entra in vista, tasti solo in hover
function preparaVideo() {
  const v = $("#videoHome");
  if (!v) return;
  v.controls = false;
  const io = new IntersectionObserver(
    (voci) => {
      for (const voce of voci) {
        if (voce.isIntersecting) v.play().catch(() => {});
        else v.pause();
      }
    },
    { threshold: 0.35 },
  );
  io.observe(v);
  v.addEventListener("mouseenter", () => (v.controls = true));
  v.addEventListener("mouseleave", () => (v.controls = false));
}
