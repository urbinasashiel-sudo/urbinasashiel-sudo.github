/**
 * BTPI — Bachillerato Técnico Profesional en Informática
 * scripts.js — Lógica e interactividad del sitio
 */

'use strict';

/* ── Utilidades ─────────────────────────────────────────────── */

/**
 * Selecciona un elemento del DOM de forma segura.
 * @param {string} selector
 * @param {Element} [contexto=document]
 */
function seleccionar(selector, contexto = document) {
  return contexto.querySelector(selector);
}

/**
 * Selecciona múltiples elementos del DOM.
 * @param {string} selector
 * @param {Element} [contexto=document]
 */
function seleccionarTodos(selector, contexto = document) {
  return [...contexto.querySelectorAll(selector)];
}

/* ── Inicialización general ─────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  iniciarNavegacion();
  iniciarAnimacionesScroll();
  iniciarBarraProgreso();
  iniciarCursorPersonalizado();
  iniciarContadorNumeros();
  iniciarEfectoParallax();
  marcarEnlaceActivo();
});

/* ── 1. NAVEGACIÓN ──────────────────────────────────────────── */
function iniciarNavegacion() {
  const barraNav       = seleccionar('.barra-navegacion');
  const botonMenu      = seleccionar('.boton-hamburguesa');
  const menuPrincipal  = seleccionar('.menu-principal');
  const enlaces        = seleccionarTodos('.enlace-menu');

  if (!barraNav) return;

  // Sombra al hacer scroll
  const alHacerScroll = () => {
    if (window.scrollY > 20) {
      barraNav.classList.add('con-sombra');
    } else {
      barraNav.classList.remove('con-sombra');
    }
  };

  window.addEventListener('scroll', alHacerScroll, { passive: true });
  alHacerScroll(); // ejecutar al cargar

  // Menú hamburguesa (móvil)
  if (botonMenu && menuPrincipal) {
    botonMenu.addEventListener('click', () => {
      const estaAbierto = botonMenu.classList.toggle('abierto');
      menuPrincipal.classList.toggle('menu-abierto', estaAbierto);
      botonMenu.setAttribute('aria-expanded', estaAbierto);
      document.body.style.overflow = estaAbierto ? 'hidden' : '';
    });

    // Cerrar menú al hacer clic en un enlace
    enlaces.forEach(enlace => {
      enlace.addEventListener('click', () => {
        botonMenu.classList.remove('abierto');
        menuPrincipal.classList.remove('menu-abierto');
        document.body.style.overflow = '';
        botonMenu.setAttribute('aria-expanded', 'false');
      });
    });

    // Cerrar al hacer clic fuera
    document.addEventListener('click', (e) => {
      if (!barraNav.contains(e.target) && menuPrincipal.classList.contains('menu-abierto')) {
        botonMenu.classList.remove('abierto');
        menuPrincipal.classList.remove('menu-abierto');
        document.body.style.overflow = '';
      }
    });
  }
}

/* ── 2. ANIMACIONES AL HACER SCROLL ─────────────────────────── */
function iniciarAnimacionesScroll() {
  const elementos = seleccionarTodos('.animar-al-scroll');

  if (!elementos.length) return;

  const opciones = {
    root: null,
    rootMargin: '0px 0px -80px 0px',
    threshold: 0.08
  };

  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach(entrada => {
      if (entrada.isIntersecting) {
        entrada.target.classList.add('visible');
        observador.unobserve(entrada.target); // animar solo una vez
      }
    });
  }, opciones);

  elementos.forEach(el => observador.observe(el));
}

/* ── 3. BARRA DE PROGRESO DE SCROLL ─────────────────────────── */
function iniciarBarraProgreso() {
  // Crear elemento dinámicamente
  const barra = document.createElement('div');
  barra.classList.add('barra-progreso');
  document.body.prepend(barra);

  const actualizarBarra = () => {
    const alturaTotal    = document.documentElement.scrollHeight - window.innerHeight;
    const scrollActual   = window.scrollY;
    const porcentaje     = alturaTotal > 0 ? (scrollActual / alturaTotal) * 100 : 0;
    barra.style.width    = `${porcentaje}%`;
  };

  window.addEventListener('scroll', actualizarBarra, { passive: true });
}

/* ── 4. CURSOR PERSONALIZADO ────────────────────────────────── */
function iniciarCursorPersonalizado() {
  // Solo en dispositivos no táctiles con pantalla suficientemente grande
  if (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 1024) return;

  const cursor   = document.createElement('div');
  const seguidor = document.createElement('div');

  cursor.classList.add('cursor-personalizado');
  seguidor.classList.add('cursor-seguidor');

  document.body.append(cursor, seguidor);
  document.body.style.cursor = 'none';

  let posX = 0, posY = 0;
  let segX = 0, segY = 0;

  document.addEventListener('mousemove', (e) => {
    posX = e.clientX;
    posY = e.clientY;
    cursor.style.left = `${posX - 5}px`;
    cursor.style.top  = `${posY - 5}px`;
  });

  // Animación suave del seguidor
  const animarSeguidor = () => {
    segX += (posX - segX) * 0.12;
    segY += (posY - segY) * 0.12;
    seguidor.style.left = `${segX - 16}px`;
    seguidor.style.top  = `${segY - 16}px`;
    requestAnimationFrame(animarSeguidor);
  };
  animarSeguidor();

  // Efecto en elementos interactivos
  const interactivos = seleccionarTodos('a, button, .tarjeta-laboratorio, .tarjeta-asignatura, .tarjeta-docente');
  interactivos.forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.transform = 'scale(2)';
      seguidor.style.width  = '50px';
      seguidor.style.height = '50px';
    });
    el.addEventListener('mouseleave', () => {
      cursor.style.transform = 'scale(1)';
      seguidor.style.width  = '32px';
      seguidor.style.height = '32px';
    });
  });
}

/* ── 5. CONTADOR ANIMADO DE NÚMEROS ─────────────────────────── */
function iniciarContadorNumeros() {
  const numerosStats = seleccionarTodos('.numero-estadistica');

  if (!numerosStats.length) return;

  const animarNumero = (elemento) => {
    const textoOriginal = elemento.textContent.trim();
    const esSoloNumero  = /^\d+\+?$/.test(textoOriginal);
    if (!esSoloNumero) return;

    const tieneSigno   = textoOriginal.endsWith('+');
    const valorFinal   = parseInt(textoOriginal.replace('+', ''), 10);
    const duracion     = 1800;
    const inicio       = performance.now();

    const paso = (ahora) => {
      const progreso  = Math.min((ahora - inicio) / duracion, 1);
      // Función de easing: ease-out cúbico
      const easing    = 1 - Math.pow(1 - progreso, 3);
      const valorActual = Math.floor(easing * valorFinal);
      elemento.textContent = valorActual + (tieneSigno && progreso < 1 ? '' : tieneSigno ? '+' : '');
      if (progreso < 1) requestAnimationFrame(paso);
    };

    requestAnimationFrame(paso);
  };

  const observadorContador = new IntersectionObserver((entradas) => {
    entradas.forEach(entrada => {
      if (entrada.isIntersecting) {
        animarNumero(entrada.target);
        observadorContador.unobserve(entrada.target);
      }
    });
  }, { threshold: 0.5 });

  numerosStats.forEach(n => observadorContador.observe(n));
}

/* ── 6. EFECTO PARALLAX SUAVE EN EL HERO ────────────────────── */
function iniciarEfectoParallax() {
  const fondoHero = seleccionar('.fondo-hero');
  if (!fondoHero) return;

  // Solo en dispositivos no táctiles
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const moverFondo = () => {
    const desplazamiento = window.scrollY;
    fondoHero.style.transform = `translateY(${desplazamiento * 0.35}px)`;
  };

  window.addEventListener('scroll', moverFondo, { passive: true });
}

/* ── 7. MARCAR ENLACE ACTIVO ────────────────────────────────── */
function marcarEnlaceActivo() {
  const paginaActual = window.location.pathname.split('/').pop() || 'index.html';
  const enlaces = seleccionarTodos('.enlace-menu');

  enlaces.forEach(enlace => {
    const href = enlace.getAttribute('href');
    if (href === paginaActual || (paginaActual === '' && href === 'index.html')) {
      enlace.classList.add('activo');
    }
  });
}

/* ── 8. SUAVIZADO DE SCROLL PARA ANCLAS INTERNAS ────────────── */
document.querySelectorAll('a[href^="#"]').forEach(ancla => {
  ancla.addEventListener('click', (e) => {
    const objetivo = document.querySelector(ancla.getAttribute('href'));
    if (objetivo) {
      e.preventDefault();
      const alturaN = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue('--altura-navbar'),
        10
      ) || 72;

      window.scrollTo({
        top: objetivo.offsetTop - alturaN - 16,
        behavior: 'smooth'
      });
    }
  });
});

/* ── 9. LAZY LOADING NATIVO PARA IMÁGENES ───────────────────── */
// Se activa automáticamente con el atributo loading="lazy" en HTML.
// Este bloque añade soporte a navegadores que no lo soportan.
if ('loading' in HTMLImageElement.prototype === false) {
  const imagenes = seleccionarTodos('img[loading="lazy"]');
  imagenes.forEach(img => {
    img.src = img.dataset.src || img.src;
  });
}
