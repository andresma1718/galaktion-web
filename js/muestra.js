/* =========================================================================
   GALAKTION — MUESTRA: la mini web del manifiesto empieza a moverse al verse
   Sin JS o con movimiento reducido se queda quieta y completa.
   ========================================================================= */
(function () {
  'use strict';
  const muestra = document.querySelector('.muestra');
  if (!muestra || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entradas) => {
    // Corre solo mientras está a la vista (ahorra batería en celular)
    muestra.classList.toggle('muestra--viva', entradas[0].isIntersecting);
  }, { rootMargin: '0px 0px 15% 0px' });
  io.observe(muestra);
})();
