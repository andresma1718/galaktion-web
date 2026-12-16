/* =========================================================================
   GALAKTION — FRANJA: la frase se escribe letra por letra (una sola vez)
   Sin JS o con movimiento reducido se ve la frase completa y quieta.
   ========================================================================= */

(function () {
  'use strict';

  const frase = document.querySelector('.franja__frase');
  if (!frase || !window.GK || !GK.animar || !('IntersectionObserver' in window)) return;

  const franja = frase.parentElement;
  const marca = frase.querySelector('.franja__marca');
  const completa = frase.textContent;
  const letras = [];

  // Cada letra ocupa su sitio desde el principio: al escribir nada se mueve
  function partir(nodo) {
    Array.from(nodo.childNodes).forEach((hijo) => {
      if (hijo.nodeType === 1) { partir(hijo); return; }
      const trozos = document.createDocumentFragment();
      Array.from(hijo.textContent).forEach((c) => {
        const letra = document.createElement('span');
        letra.className = 'franja__letra';
        letra.textContent = c;
        trozos.appendChild(letra);
        letras.push(letra);
      });
      nodo.replaceChild(trozos, hijo);
    });
  }
  partir(frase);
  franja.classList.add('franja--escribe');

  // Los lectores de pantalla reciben la frase entera, no letra por letra
  Array.from(frase.children).forEach((el) => el.setAttribute('aria-hidden', 'true'));
  const lectura = document.createElement('span');
  lectura.className = 'solo-lectores';
  lectura.textContent = completa;
  lectura.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
  frase.appendChild(lectura);

  const cursor = document.createElement('span');
  cursor.className = 'franja__cursor';
  cursor.setAttribute('aria-hidden', 'true');
  letras[0].before(cursor);

  const finMarca = Array.from(marca.querySelectorAll('.franja__letra')).pop();

  function escribir(i) {
    if (i >= letras.length) return;
    const letra = letras[i];
    letra.classList.add('es-visible');
    letra.after(cursor);
    if (letra === finMarca) marca.classList.add('esta-escrita');
    setTimeout(() => escribir(i + 1), 70);
  }

  const observador = new IntersectionObserver((entradas) => {
    if (entradas[0].intersectionRatio < 0.9) return;
    observador.disconnect();
    GK.listo.then(() => setTimeout(() => escribir(0), 250));
  }, { threshold: 0.9 });
  observador.observe(frase);
})();
