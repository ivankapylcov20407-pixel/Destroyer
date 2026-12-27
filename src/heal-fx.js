// Subtle healing feedback: small green crosses drift up along the left and right screen edges.
export function createHealFx() {
  const layer = document.createElement('div');
  layer.id = 'healFx';
  layer.innerHTML = '<b class="l"></b><b class="r"></b>';
  document.body.appendChild(layer);
  const glow = layer.querySelectorAll('b');
  let burst = 0, acc = 0;
  function spawn() {
    if (layer.childElementCount > 10) return;
    const el = document.createElement('i');
    el.textContent = '+';
    const left = Math.random() < 0.5;
    el.style.cssText = `${left ? 'left' : 'right'}:${2 + Math.random() * 9}%;top:${45 + Math.random() * 42}%;font-size:${36 + Math.random() * 36}px;animation-duration:${1.4 + Math.random() * 0.8}s`;
    el.addEventListener('animationend', () => el.remove(), { once: true });
    layer.appendChild(el);
  }
  return {
    // Short burst (medkit pickup).
    burst(seconds = 1.2) { burst = Math.max(burst, seconds); },
    // Call every frame; `active` is true while a heal-over-time (Q) is running.
    update(dt, active) {
      burst = Math.max(0, burst - dt);
      const on = active || burst > 0;
      for (const g of glow) g.style.opacity = on ? '1' : '0';
      if (!on) { acc = 0; return; }
      acc += dt * 3.5;
      while (acc >= 1) { acc -= 1; spawn(); }
    },
    clear() { burst = 0; acc = 0; for (const el of layer.querySelectorAll('i')) el.remove(); for (const g of glow) g.style.opacity = '0'; },
  };
}

// Ricochet E Turbo Mode feedback: glowing purple-cyan upward arrows (↑) drift up along the left and right screen edges.
export function createSpeedFx() {
  if (typeof document === 'undefined') {
    return { burst() {}, update() {}, clear() {} };
  }
  const layer = document.createElement('div');
  layer.id = 'speedFx';
  layer.innerHTML = '<b class="l"></b><b class="r"></b>';
  document.body.appendChild(layer);
  const glow = layer.querySelectorAll('b');
  let burst = 0, acc = 0;
  function spawn() {
    if (layer.childElementCount > 12) return;
    const el = document.createElement('i');
    el.textContent = '↑';
    const left = Math.random() < 0.5;
    el.style.cssText = `${left ? 'left' : 'right'}:${2 + Math.random() * 9}%;top:${45 + Math.random() * 42}%;font-size:${34 + Math.random() * 34}px;animation-duration:${1.1 + Math.random() * 0.6}s`;
    el.addEventListener('animationend', () => el.remove(), { once: true });
    layer.appendChild(el);
  }
  return {
    burst(seconds = 1.0) { burst = Math.max(burst, seconds); },
    update(dt, active) {
      burst = Math.max(0, burst - dt);
      const on = active || burst > 0;
      for (const g of glow) g.style.opacity = on ? '1' : '0';
      if (!on) { acc = 0; return; }
      acc += dt * 4.5;
      while (acc >= 1) { acc -= 1; spawn(); }
    },
    clear() { burst = 0; acc = 0; for (const el of layer.querySelectorAll('i')) el.remove(); for (const g of glow) g.style.opacity = '0'; },
  };
}
