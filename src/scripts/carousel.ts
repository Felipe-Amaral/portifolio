// Carrossel dos últimos vídeos (Home).
// A base é uma lista com rolagem horizontal nativa (scroll-snap): sem JavaScript continua
// funcionando com o dedo, a roda do mouse ou o teclado. Este script só acrescenta as setas,
// o contador 01 / 06, a trilha de progresso e o destaque do vídeo em foco (.is-on).
// O vídeo em foco é o slide cuja borda esquerda está mais perto da borda esquerda da trilha.
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.querySelectorAll<HTMLElement>('[data-carousel]').forEach((car) => {
  const track = car.querySelector<HTMLElement>('[data-car-track]');
  const slides = Array.from(car.querySelectorAll<HTMLElement>('[data-car-slide]'));
  const dots = Array.from(car.querySelectorAll<HTMLButtonElement>('[data-car-dot]'));
  const prev = car.querySelector<HTMLButtonElement>('[data-car-prev]');
  const next = car.querySelector<HTMLButtonElement>('[data-car-next]');
  const pos = car.querySelector<HTMLElement>('[data-car-pos]');
  if (!track || slides.length === 0) return;

  let atual = -1;

  const indiceEmFoco = () => {
    const base = track.getBoundingClientRect().left;
    let melhor = 0;
    let menor = Infinity;
    slides.forEach((s, i) => {
      const d = Math.abs(s.getBoundingClientRect().left - base);
      if (d < menor) {
        menor = d;
        melhor = i;
      }
    });
    // No fim da trilha o último slide pode não chegar à borda esquerda: conta como em foco.
    if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 2) melhor = slides.length - 1;
    return melhor;
  };

  const marcar = (i: number) => {
    if (i === atual) return;
    atual = i;
    slides.forEach((s, k) => s.classList.toggle('is-on', k === i));
    dots.forEach((d, k) => d.setAttribute('aria-current', String(k === i)));
    if (pos) pos.textContent = String(i + 1).padStart(2, '0');
    if (prev) prev.disabled = i === 0;
    if (next) next.disabled = i === slides.length - 1;
  };

  const irPara = (i: number) => {
    const alvo = slides[Math.max(0, Math.min(slides.length - 1, i))];
    // A trilha tem position: relative, então offsetLeft já é a posição do slide dentro dela.
    track.scrollTo({ left: alvo.offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
  };

  prev?.addEventListener('click', () => irPara(atual - 1));
  next?.addEventListener('click', () => irPara(atual + 1));
  dots.forEach((d, i) => d.addEventListener('click', () => irPara(i)));

  let agendado = false;
  track.addEventListener(
    'scroll',
    () => {
      if (agendado) return;
      agendado = true;
      requestAnimationFrame(() => {
        agendado = false;
        marcar(indiceEmFoco());
      });
    },
    { passive: true },
  );

  car.classList.add('is-js');
  marcar(0);
});

export {};
