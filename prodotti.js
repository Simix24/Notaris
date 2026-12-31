/* ===== QUI METTI LE TUE IMMAGINI E I TUOI PRODOTTI =====
   1. Copia le foto nella cartella img/
   2. Scrivi il nome del file in ogni colore qui sotto
   Formato: p(reparto, categoria, nome, prezzo, colori, novita)
   colore:  ["Nome", "#codice", "img/file.jpg"]                */

const EMAIL_ORDINI = "info@notaris.it";   // la tua email
const HERO = "img/hero.jpg";              // immagine principale
const VIDEO = "video/notaris.mp4";        // video

const p = (reparto, categoria, nome, prezzo, colori, novita = false) =>
  ({ id: `${reparto}-${nome}`, reparto, categoria, nome, prezzo, colori, novita });

// Crea i colori con i nomi file: img/uomo-felpa-nero.jpg, ecc.
const c = (base) => [["Nero", "#000000"], ["Bianco", "#ffffff"], ["Bordeaux", "#5c1220"]]
  .map(([n, h]) => [n, h, `img/${base}-${n.toLowerCase()}.jpg`]);

const PRODOTTI = [

  p("uomo", "felpe", "Felpa Classic Nera", 24.90, [
    ["Nero", "#000000", "Felpa Classic Nera.png"],
  ], true),

  p("uomo", "felpe", "Felpa Classic Bianca", 24.90, [
    ["Bianco", "#ffffff", "Felpa Classic Bianca.png"],
  ], true),

   p("uomo", "felpe", "Felpa Classic Blu Navy", 24.90, [
    ["Blu Navy", "#1a2b51", "Felpa Classic Blu Navy.png"],
  ], true),

   p("uomo", "felpe", "Felpa Classic Verde", 24.90, [
    ["Verde", "#1d3e24", "Felpa Classic Verde.png"],
  ], true),

   p("uomo", "felpe", "Felpa Classic Rossa", 24.90, [
    ["Rossa", "#971313", "Felpa Classic Rossa.png"],
  ], true),

   p("uomo", "felpe", "Felpa Classic Marrone", 24.90, [
    ["Marrone", "#2e1c14", "Felpa Classic Marrone.png"],
  ], true),

   p("uomo", "felpe", "Felpa Classic Celeste", 24.90, [
    ["Celeste", "#5faeb8", "Felpa Classic Celeste.png"],
  ], true),

   p("uomo", "felpe", "Felpa Classic Panna", 24.90, [
    ["Panna", "#f3e7c6", "Felpa Classic Panna.png"],
  ], true),

   p("uomo", "felpe", "Felpa Classic Rosa", 24.90, [
    ["Rosa", "#e2a2a2", "Felpa Classic Rosa.png"],
  ], true),

   p("uomo", "felpe", "Felpa Classic Lilla", 24.90, [
    ["Lilla", "#f1a1f5", "Felpa Classic Lilla.png"],
  ], true),



  p("uomo", "giacche", "Giacca Archivio", 129, c("uomo-giacca"), true),
  p("uomo", "maglie", "Maglia Iniziale", 34.9, c("uomo-maglia")),
  p("uomo", "pantaloni", "Cargo Notaris", 79.9, c("uomo-pantaloni")),

  p("donna", "felpe", "Felpa Corta", 64.9, c("donna-felpa"), true),
  p("donna", "giacche", "Bomber Inchiostro", 119, c("donna-giacca")),
  p("donna", "maglie", "Maglia Aderente", 29.9, c("donna-maglia"), true),
  p("donna", "pantaloni", "Pantalone Ampio", 69.9, c("donna-pantaloni")),

  p("bambino", "felpe", "Felpa Mini", 39.9, c("bambino-felpa")),
  p("bambino", "giacche", "Giubbino Mini", 59.9, c("bambino-giacca")),
  p("bambino", "maglie", "Maglia Mini", 19.9, c("bambino-maglia"), true),
  p("bambino", "pantaloni", "Jogger Mini", 34.9, c("bambino-pantaloni")),
];