/* =========================================================================
   GALAKTION — HERO: LA G QUE SE ARMA AL LLEGAR
   -------------------------------------------------------------------------
   1. El titular, el subtítulo y los botones entran de inmediato.
   2. A la vez, las 6 piezas de la G llegan desde distintas profundidades,
      encajan y un destello recorre el metal. No hay que hacer scroll.
   3. En computador la G sigue suavemente al mouse; al bajar, se desvanece.
   Sin JS o con movimiento reducido, se ve directamente el estado final.
   ========================================================================= */

(function () {
  'use strict';

  const hero = document.querySelector('.hero');
  if (!hero || !window.GK || !GK.animar) return;

  const html = document.documentElement;
  const logo = hero.querySelector('.hero__logo');
  const svg = hero.querySelector('.hero__g');
  const piezas = gsap.utils.toArray('.pieza', svg);
  const completa = svg.querySelector('.hero__completa');
  const marca = hero.querySelector('.hero__marca');
  const textos = gsap.utils.toArray('.hero__texto > *', hero);
  const indicador = hero.querySelector('.indicador-scroll');

  /* Desde dónde llega cada pieza (unidades del SVG, que mide 428 × 568).
     x/y: posición · r: giro · s: escala (profundidad) */
  const DISPERSION = [
    { x: 420, y: -330, r: 28, s: 0.7 },    // 1. barra superior
    { x: -520, y: -260, r: -64, s: 1.3 },  // 2. chaflán
    { x: -640, y: 90, r: 82, s: 0.8 },     // 3. lado izquierdo
    { x: -300, y: 380, r: -38, s: 1.4 },   // 4. diagonal inferior + cola
    { x: 580, y: 240, r: 56, s: 0.9 },     // 5. lado derecho
    { x: 300, y: -40, r: -120, s: 1.2 },   // 6. lengüeta
  ];

  GK.fuentes.then(() => {
    // GALAKTION letra por letra
    let letras = [marca];
    if (window.SplitText) {
      const division = new SplitText(marca, { type: 'chars', charsClass: 'letra' });
      marca.classList.add('dividido');
      letras = division.chars;
    }

    const destellos = piezas.map((p) => p.querySelector('.pieza__destello'));
    const luces = gsap.utils.toArray('.pieza__luz', svg);
    const movil = window.innerWidth < 768;
    const alcance = movil ? 0.45 : 1;

    const tl = gsap.timeline({ paused: true });

    // Los textos no esperan a la G
    tl.fromTo(textos, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.09, ease: 'expo.out' }, 0.1);

    piezas.forEach((pieza, i) => {
      const d = DISPERSION[i];
      const inicio = i * 0.08;
      tl.fromTo(pieza, {
        x: d.x * alcance, y: d.y * alcance, rotation: d.r, scale: d.s, opacity: 0,
        transformOrigin: '50% 50%', smoothOrigin: false,
      }, {
        x: 0, y: 0, rotation: 0, scale: 1, opacity: 1,
        duration: 1.5, ease: 'expo.inOut',
      }, inicio);
      // Destello: una banda de luz cruza la pieza en diagonal al encajar
      tl.set(destellos[i], { opacity: 1 }, inicio + 1.35)
        .fromTo(luces[i], { attr: { x1: -320, x2: -160 } }, { attr: { x1: 560, x2: 720 }, duration: 0.55, ease: 'power1.inOut', immediateRender: false }, inicio + 1.35)
        .set(destellos[i], { opacity: 0 }, inicio + 1.92);
    });

    // La G completa (con relieve) tapa las uniones
    tl.fromTo(completa, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 1.7);
    tl.add(() => svg.classList.add('hero__g--completa'), 1.7);
    tl.fromTo(letras, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.05, ease: 'power2.out' }, 1.2);

    html.classList.add('hero-animado');

    GK.listo.then(() => {
      tl.play();
      if (indicador) gsap.fromTo(indicador, { opacity: 0 }, { opacity: 1, duration: 1, delay: 1.6 });
    });

    // Al bajar, el logo sube y se desvanece (profundidad)
    gsap.to(logo, {
      yPercent: -22, opacity: 0.15, ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
    });

    // La G acompaña al mouse (solo computador)
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const giroY = gsap.quickTo(svg, 'rotationY', { duration: 0.9, ease: 'power3.out' });
      const giroX = gsap.quickTo(svg, 'rotationX', { duration: 0.9, ease: 'power3.out' });
      gsap.set(svg, { transformPerspective: 900 });
      hero.addEventListener('pointermove', (e) => {
        giroY((e.clientX / window.innerWidth - 0.5) * 28);
        giroX((0.5 - e.clientY / window.innerHeight) * 18);
      });
      hero.addEventListener('pointerleave', () => { giroY(0); giroX(0); });
    }
  });
})();
