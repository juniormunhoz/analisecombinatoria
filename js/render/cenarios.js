/* =========================================================
   render/cenarios.js — Blocos, fundos de cada sala e partículas
   ---------------------------------------------------------
   Tiles ...... desenha o mapa (blocos e plataformas) uma vez só
   Cenario .... fundo em camadas que se mexem em velocidades
                diferentes (parallax), com detalhes animados
   Ambiente ... partículas do clima de cada sala (poeira, vapor,
                código caindo, brasas...)
   Tudo é gerado por código com sorteio "semeado": a mesma sala
   fica sempre igual, sem precisar de nenhum arquivo de imagem.
   ========================================================= */

// ---------- utilidades de desenho ----------
const Gfx = {
  rng: function (seed) {                       // sorteio determinístico (mulberry32)
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  },
  novo: function (w, h) {
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(w); cv.height = Math.ceil(h);
    return cv;
  },
  ret: function (x, X, Y, W, H, cor, a) {      // retângulo com transparência opcional
    x.globalAlpha = a === undefined ? 1 : a;
    x.fillStyle = cor;
    x.fillRect(Math.round(X), Math.round(Y), Math.max(1, Math.round(W)), Math.max(1, Math.round(H)));
    x.globalAlpha = 1;
  },
  linha: function (x, x0, y0, x1, y1, cor, a) {  // linha de 1 px (Bresenham)
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (let n = 0; n < 4000; n++) {
      this.ret(x, x0, y0, 1, 1, cor, a);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  },
  anel: function (x, cx, cy, r, cor, a, esp) {   // círculo vazado em pixels
    const passo = 0.6 / Math.max(r, 1);
    for (let t = 0; t < Math.PI * 2; t += passo) {
      this.ret(x, cx + Math.cos(t) * r, cy + Math.sin(t) * r, esp || 1, esp || 1, cor, a);
    }
  },
  disco: function (x, cx, cy, r, cor, a) {       // círculo cheio
    for (let j = -r; j <= r; j++) {
      const w = Math.round(Math.sqrt(r * r - j * j));
      this.ret(x, cx - w, cy + j, w * 2 + 1, 1, cor, a);
    }
  },
  fundo: function (x, w, h, topo, base) {        // degradê vertical do fundo
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, topo); g.addColorStop(1, base);
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  }
};

// ---------- BLOCOS ----------
const Tiles = {
  _hash: function (c, r) {
    let h = Math.imul(c + 1, 73856093) ^ Math.imul(r + 1, 19349663);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  },

  // Desenha o mapa inteiro num canvas (cache). Os blocos mudam de aparência de forma estável.
  desenharMapa: function (mapa, cor) {
    const T = mapa.T, cv = Gfx.novo(mapa.largura, mapa.altura), x = cv.getContext('2d');
    const R = Gfx.ret.bind(Gfx, x);
    for (let r = 0; r < mapa.nLinhas; r++) {
      for (let c = 0; c < mapa.nColunas; c++) {
        const px = c * T, py = r * T, h = this._hash(c, r);
        if (mapa.solido(c, r)) this._bloco(x, R, mapa, c, r, px, py, h, cor, T);
        else if (mapa.plataforma(c, r)) this._plataforma(x, R, mapa, c, r, px, py, h, cor, T);
      }
    }
    return cv;
  },

  _bloco: function (x, R, mapa, c, r, px, py, h, cor, T) {
    R(px, py, T, T, '#080d18');                                   // junta escura
    R(px + 1, py + 1, T - 2, T - 2, (h % 7 === 0) ? '#16223a' : '#111b30');   // placa
    R(px + 1, py + 1, T - 2, 1, '#ffffff', 0.07);                 // luz de cima e da esquerda
    R(px + 1, py + 1, 1, T - 2, '#ffffff', 0.05);
    R(px + 1, py + T - 2, T - 2, 1, '#000000', 0.35);             // sombra de baixo e da direita
    R(px + T - 2, py + 1, 1, T - 2, '#000000', 0.3);

    const v = h % 11;
    if (v < 2) {                                                  // parafusos nos cantos
      [[3, 3], [T - 4, 3], [3, T - 4], [T - 4, T - 4]].forEach(function (p) { R(px + p[0], py + p[1], 1, 1, '#ffffff', 0.2); });
    } else if (v === 2) {                                         // ventilação
      for (let i = 0; i < 3; i++) { R(px + 3, py + 5 + i * 3, 10, 1, '#05080f'); R(px + 3, py + 6 + i * 3, 10, 1, '#ffffff', 0.05); }
    } else if (v === 3) {                                         // faixa de cabo com nós de luz
      R(px + 1, py + 8, T - 2, 1, cor, 0.28);
      R(px + 4, py + 7, 2, 3, '#05080f'); R(px + 11, py + 7, 2, 3, '#05080f');
      R(px + 4, py + 8, 2, 1, cor, 0.7);
    } else if (v === 4) {                                         // placa de aviso (amarelo e preto)
      for (let i = 0; i < 6; i++) R(px + 5 + i, py + 6, 1, 4, (i % 2) ? '#05080f' : '#9a7416');
    } else if (v === 5) {                                         // luzinha de status
      R(px + 10, py + 10, 3, 3, '#05080f'); R(px + 11, py + 11, 1, 1, cor, 0.95);
    } else if (v === 6) {                                         // divisão de painel
      R(px + 8, py + 1, 1, T - 2, '#05080f', 0.8);
    }

    const ar = function (dc, dr) { return !mapa.solido(c + dc, r + dr); };   // "há ar nesse lado?"
    if (ar(0, -1)) {                                              // topo iluminado
      R(px, py, T, 1, cor, 0.95); R(px, py + 1, T, 1, cor, 0.3);
      if (h % 6 === 1) { R(px + 3 + (h % 5), py - 2, 2, 2, '#0a101d'); R(px + 3 + (h % 5), py - 3, 1, 1, cor, 0.7); }    // cano/antena
      else if (h % 9 === 4) { R(px + 6, py - 2, 1, 2, '#0a101d'); R(px + 6, py - 3, 1, 1, '#ff3b3b', 0.9); }
    }
    if (ar(0, 1)) {                                               // base com sombra
      R(px, py + T - 1, T, 1, cor, 0.25);
      if (h % 8 === 2) { R(px + 4, py + T, 1, 4, '#0a101d'); R(px + 4, py + T + 4, 1, 1, cor, 0.8); }      // cabo pendurado
    }
    if (ar(-1, 0)) R(px, py, 1, T, cor, 0.35);
    if (ar(1, 0)) R(px + T - 1, py, 1, T, cor, 0.35);
  },

  _plataforma: function (x, R, mapa, c, r, px, py, h, cor, T) {
    R(px, py, T, 4, '#16233f');
    R(px, py, T, 1, cor, 1);
    R(px, py + 1, T, 1, '#ffffff', 0.08);
    R(px, py + 3, T, 1, '#000000', 0.4);
    [3, 11].forEach(function (d) { R(px + d, py + 4, 2, 2, '#0a101d'); });          // apoios por baixo
    R(px + 7, py + 2, 2, 1, cor, 0.85);                                             // luz de status
    if (!mapa.plataforma(c - 1, r)) R(px, py, 1, 4, cor, 0.9);                       // pontas
    if (!mapa.plataforma(c + 1, r)) R(px + T - 1, py, 1, 4, cor, 0.9);
  }
};


// ---------- FUNDOS EM CAMADAS (parallax) ----------
const Cenario = {
  FATOR_LONGE: 0.25,     // a camada distante anda a 25% da velocidade da câmera
  FATOR_MEIO: 0.55,

  criar: function (fase, cor, mapa) {
    const L = LARGURA_JOGO, A = ALTURA_JOGO, fF = this.FATOR_LONGE, fM = this.FATOR_MEIO;
    const Wf = L + (mapa.largura - L) * fF + 8, Wm = L + (mapa.largura - L) * fM + 8, H = A + 60;
    const far = Gfx.novo(Wf, H), mid = Gfx.novo(Wm, H);
    const o = { cor: cor, rnd: Gfx.rng(fase * 7919 + 13), leds: [], luzes: [], extra: null };
    this['_sala' + fase](far.getContext('2d'), mid.getContext('2d'), Wf, Wm, H, o);
    return { fase: fase, cor: cor, far: far, mid: mid, fF: fF, fM: fM, leds: o.leds, luzes: o.luzes, extra: o.extra };
  },

  // Desenha as camadas (em coordenadas de tela). cx, cy = posição da câmera
  desenhar: function (ctx, cena, cx, cy, tempo) {
    ctx.drawImage(cena.far, -Math.round(cx * cena.fF), -Math.round(cy * cena.fF));
    if (cena.fase === 5 && cena.extra) this._pulsoReator(ctx, cena, cx, cy, tempo);
    ctx.drawImage(cena.mid, -Math.round(cx * cena.fM), -Math.round(cy * cena.fM));
    for (const led of cena.leds) {                         // luzinhas piscando
      const f = led.cam === 'far' ? cena.fF : cena.fM;
      const sx = led.x - cx * f, sy = led.y - cy * f;
      if (sx < -4 || sx > LARGURA_JOGO + 4 || sy < -4 || sy > ALTURA_JOGO + 4) continue;
      if (Math.sin(tempo * led.vel + led.fase) > -0.2) Gfx.ret(ctx, sx, sy, 2, 2, led.cor, 0.9);
    }
  },

  // Posição das luzes do cenário na tela (para a iluminação)
  luzesNaTela: function (cena, cx, cy) {
    const saida = [];
    for (const l of cena.luzes) {
      const f = l.cam === 'far' ? cena.fF : cena.fM;
      const sx = l.x - cx * f, sy = l.y - cy * f;
      if (sx < -l.r || sx > LARGURA_JOGO + l.r || sy < -l.r || sy > ALTURA_JOGO + l.r) continue;
      saida.push({ x: sx, y: sy, r: l.r, cor: l.cor, a: l.a });
    }
    return saida;
  },

  _pulsoReator: function (ctx, cena, cx, cy, t) {
    const sx = cena.extra.cx - cx * cena.fF, sy = cena.extra.cy - cy * cena.fF;
    const raio = 70 + 10 * Math.sin(t * 2);
    const g = ctx.createRadialGradient(sx, sy, 4, sx, sy, raio);
    g.addColorStop(0, 'rgba(255,200,140,0.55)'); g.addColorStop(1, 'rgba(255,109,58,0)');
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g;
    ctx.fillRect(sx - raio, sy - raio, raio * 2, raio * 2); ctx.restore();
    Gfx.anel(ctx, sx, sy, 50 + 6 * Math.sin(t * 2 + 1), cena.cor, 0.5, 1);
  },

  // ===== Sala 1 — Triagem: ala médica em emergência =====
  _sala1: function (F, M, Wf, Wm, H, o) {
    const cor = o.cor, r = o.rnd;
    Gfx.fundo(F, Wf, H, PixelArt.misturar('#03060c', cor, 0.05), PixelArt.misturar('#0a1222', cor, 0.09));
    for (let x = 10; x < Wf; x += 96) {
      Gfx.ret(F, x, 0, 10, H, '#0b1426'); Gfx.ret(F, x + 9, 0, 1, H, cor, 0.1);
      const jx = x + 22, jy = 34, emerg = r() < 0.4;                           // janelas (algumas com luz de emergência)
      Gfx.ret(F, jx, jy, 56, 70, '#13213a'); Gfx.ret(F, jx + 2, jy + 2, 52, 66, '#07131f');
      if (emerg) Gfx.ret(F, jx + 2, jy + 2, 52, 66, '#ff3b3b', 0.1);
      for (let i = 0; i < 5; i++) Gfx.linha(F, jx + 6 + i * 10, jy + 60, jx + 22 + i * 10, jy + 6, '#ffffff', 0.045);
      Gfx.ret(F, jx, jy + 70, 56, 2, cor, 0.2);
      o.luzes.push({ cam: 'far', x: jx + 28, y: jy + 35, cor: emerg ? '#ff3b3b' : cor, r: 48, a: 0.45 });
    }
    for (let x = 60; x < Wf; x += 170) {                                       // macas ao fundo
      Gfx.ret(F, x, 213, 36, 4, '#101b30'); Gfx.ret(F, x + 2, 209, 9, 4, '#16253f');
      Gfx.ret(F, x + 4, 217, 2, 5, '#0b1426'); Gfx.ret(F, x + 30, 217, 2, 5, '#0b1426');
    }
    Gfx.ret(F, 0, 222, Wf, H - 222, '#070c18'); Gfx.ret(F, 0, 222, Wf, 1, cor, 0.15);

    Gfx.ret(M, 0, 16, Wm, 5, '#0c1830'); Gfx.ret(M, 0, 16, Wm, 1, '#ffffff', 0.06); Gfx.ret(M, 0, 26, Wm, 3, '#0a1428');
    for (let x = 40; x < Wm; x += 140) Gfx.ret(M, x, 16, 3, 12, '#0a1428');
    for (let x = 70; x < Wm; x += 150) {                                       // lâmpadas de emergência com cone de luz
      Gfx.ret(M, x, 30, 16, 4, '#16233f'); Gfx.ret(M, x + 2, 34, 12, 2, '#ff3b3b', 0.6);
      for (let j = 0; j < 84; j++) Gfx.ret(M, x - j * 0.35, 36 + j, 16 + j * 0.7, 1, '#ff3b3b', 0.05 * (1 - j / 84));
      o.leds.push({ cam: 'mid', x: x + 7, y: 35, cor: '#ff3b3b', vel: 3, fase: r() * 6 });
      o.luzes.push({ cam: 'mid', x: x + 8, y: 60, cor: '#ff3b3b', r: 60, a: 0.35 });
    }
    for (let x = 120; x < Wm; x += 210) {                                      // monitores médicos
      Gfx.ret(M, x, 170, 14, 10, '#13213a'); Gfx.ret(M, x + 1, 171, 12, 8, '#04120c');
      for (let i = 0; i < 12; i++) Gfx.ret(M, x + 1 + i, 175 + Math.round(Math.sin(i * 1.1) * 2), 1, 1, '#39ff14', 0.8);
      o.luzes.push({ cam: 'mid', x: x + 7, y: 175, cor: '#39ff14', r: 22, a: 0.35 });
    }
    for (let x = 190; x < Wm; x += 260) {                                      // suportes de soro
      Gfx.ret(M, x, 150, 1, 70, '#1c2c4a'); Gfx.ret(M, x - 3, 150, 7, 2, '#1c2c4a'); Gfx.ret(M, x - 2, 152, 5, 9, '#1a3b4d', 0.8);
    }
  },

  // ===== Sala 2 — Servidores: racks e cabos =====
  _sala2: function (F, M, Wf, Wm, H, o) {
    const cor = o.cor, r = o.rnd, LED = [cor, '#39ff14', '#ff3b3b', '#ffb020', '#00e5ff'];
    Gfx.fundo(F, Wf, H, PixelArt.misturar('#03050a', cor, 0.05), PixelArt.misturar('#090d1c', cor, 0.11));
    Gfx.ret(F, 0, 38, Wf, 6, '#0c1428'); Gfx.ret(F, 0, 38, Wf, 1, cor, 0.12);
    for (let x = -10; x < Wf; x += 34) {
      const h = 120 + Math.floor(r() * 50), top = 226 - h;
      Gfx.ret(F, x, top, 28, h, '#0a1122'); Gfx.ret(F, x, top, 28, 1, '#ffffff', 0.05); Gfx.ret(F, x + 27, top, 1, h, '#000000', 0.4);
      for (let y = top + 6; y < 226; y += 6) {
        Gfx.ret(F, x + 3, y, 22, 1, '#05080f', 0.8);
        if (r() < 0.5) Gfx.ret(F, x + 4 + Math.floor(r() * 16), y - 2, 1, 1, LED[Math.floor(r() * LED.length)], 0.7);
      }
    }
    Gfx.ret(F, 0, 226, Wf, H - 226, '#070b16');

    for (let x = 20; x < Wm; x += 150 + Math.floor(r() * 60)) {                // racks grandes (mais perto)
      const w = 40, h = 150 + Math.floor(r() * 30), top = 250 - h;
      Gfx.ret(M, x, top, w, h, '#0b1326'); Gfx.ret(M, x, top, w, 1, cor, 0.22); Gfx.ret(M, x, top, 1, h, cor, 0.12); Gfx.ret(M, x + w - 1, top, 1, h, '#000000', 0.5);
      for (let y = top + 8; y < 250; y += 8) {
        Gfx.ret(M, x + 3, y, w - 6, 5, '#070c18'); Gfx.ret(M, x + 3, y, w - 6, 1, '#ffffff', 0.04);
        for (let k = 0; k < 3; k++) {
          const lx = x + 6 + k * 5, lc = LED[Math.floor(r() * LED.length)];
          Gfx.ret(M, lx, y + 2, 2, 1, lc, 0.55);
          if (r() < 0.35) o.leds.push({ cam: 'mid', x: lx, y: y + 2, cor: lc, vel: 2 + r() * 6, fase: r() * 6 });
        }
      }
      o.luzes.push({ cam: 'mid', x: x + w / 2, y: top + h * 0.4, cor: cor, r: 46, a: 0.3 });
    }
    for (let x = 60; x < Wm - 90; x += 180) {                                  // cabos pendurados
      const l = 70 + Math.floor(r() * 40), s = 18 + Math.floor(r() * 10);
      for (let i = 0; i <= l; i++) {
        const y = 22 + Math.sin(i / l * Math.PI) * s;
        Gfx.ret(M, x + i, y, 1, 2, '#0d1830'); if (i % 9 === 0) Gfx.ret(M, x + i, y, 1, 1, cor, 0.35);
      }
    }
  },

  // ===== Sala 3 — Cofre: câmara-forte =====
  _sala3: function (F, M, Wf, Wm, H, o) {
    const cor = o.cor, r = o.rnd;
    Gfx.fundo(F, Wf, H, PixelArt.misturar('#050403', cor, 0.05), PixelArt.misturar('#120c05', cor, 0.10));
    for (let x = 0; x < Wf; x += 12) {                                         // parede de caixas de segurança
      for (let y = 60; y < 222; y += 10) {
        Gfx.ret(F, x + 1, y + 1, 10, 8, '#0b0e18'); Gfx.ret(F, x + 1, y + 1, 10, 1, '#ffffff', 0.04); Gfx.ret(F, x + 5, y + 4, 2, 2, '#05080f');
        if (r() < 0.04) Gfx.ret(F, x + 5, y + 4, 2, 2, cor, 0.6);
      }
    }
    const cx = Math.floor(Wf * 0.5), cy = 130;                                  // porta do cofre gigante
    Gfx.disco(F, cx, cy, 74, '#0a111f', 1); Gfx.anel(F, cx, cy, 74, cor, 0.35, 2); Gfx.anel(F, cx, cy, 64, '#ffffff', 0.08);
    Gfx.anel(F, cx, cy, 44, cor, 0.25, 1); Gfx.disco(F, cx, cy, 18, '#101a30', 1); Gfx.anel(F, cx, cy, 18, cor, 0.5, 2);
    for (let k = 0; k < 12; k++) {
      const a = k * Math.PI / 6;
      Gfx.ret(F, cx + Math.cos(a) * 56 - 2, cy + Math.sin(a) * 56 - 2, 5, 5, '#16233f'); Gfx.ret(F, cx + Math.cos(a) * 56, cy + Math.sin(a) * 56, 1, 1, cor, 0.5);
      Gfx.linha(F, cx + Math.cos(a) * 20, cy + Math.sin(a) * 20, cx + Math.cos(a) * 42, cy + Math.sin(a) * 42, cor, 0.3);
    }
    o.luzes.push({ cam: 'far', x: cx, y: cy, cor: cor, r: 90, a: 0.3 });
    Gfx.ret(F, 0, 222, Wf, H - 222, '#080a12');

    for (let x = 30; x < Wm; x += 120) {                                       // vigas, câmeras e lasers
      Gfx.ret(M, x, 0, 12, H, '#0b1426'); Gfx.ret(M, x, 0, 1, H, cor, 0.15); Gfx.ret(M, x + 11, 0, 1, H, '#000000', 0.5);
      for (let y = 10; y < H; y += 24) { Gfx.ret(M, x + 2, y, 1, 1, '#ffffff', 0.2); Gfx.ret(M, x + 9, y, 1, 1, '#ffffff', 0.2); }
      if (r() < 0.6) {
        Gfx.ret(M, x + 12, 40, 10, 6, '#13213a'); Gfx.ret(M, x + 19, 42, 2, 2, '#05080f');
        o.leds.push({ cam: 'mid', x: x + 13, y: 41, cor: '#ff3b3b', vel: 2, fase: r() * 6 });
      }
      for (const y of [110, 150, 190]) {
        Gfx.ret(M, x + 12, y, 108, 1, cor, 0.1); Gfx.ret(M, x + 12, y - 1, 2, 3, '#ff3b3b', 0.5); Gfx.ret(M, x + 118, y - 1, 2, 3, '#ff3b3b', 0.5);
      }
      o.luzes.push({ cam: 'mid', x: x + 6, y: 20, cor: cor, r: 56, a: 0.28 });
    }
  },

  // ===== Sala 4 — Criptografia: código e circuitos =====
  _sala4: function (F, M, Wf, Wm, H, o) {
    const cor = o.cor, r = o.rnd;
    Gfx.fundo(F, Wf, H, PixelArt.misturar('#04030a', cor, 0.06), PixelArt.misturar('#0a0716', cor, 0.10));
    for (let x = 0; x < Wf; x += 10) {                                         // colunas de "glifos"
      const dens = 0.3 + r() * 0.7;
      for (let y = r() * 20; y < 226; y += 7) {
        if (r() > dens) continue;
        const a = 0.04 + r() * 0.14;
        for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (r() < 0.55) Gfx.ret(F, x + i, y + j, 1, 1, r() < 0.15 ? '#ffffff' : cor, a);
      }
    }
    [[0.2, 120, 56], [0.55, 150, 70], [0.85, 110, 48]].forEach(function (p) {  // círculos hexagonais
      const cx = Math.floor(Wf * p[0]);
      Gfx.anel(F, cx, p[1], p[2], cor, 0.16, 1); Gfx.anel(F, cx, p[1], p[2] - 9, cor, 0.1);
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; Gfx.ret(F, cx + Math.cos(a) * p[2] - 1, p[1] + Math.sin(a) * p[2] - 1, 3, 3, cor, 0.35); }
    });
    for (let n = 0; n < 14; n++) {                                             // trilhas de circuito
      let x0 = Math.floor(r() * Wf), y0 = Math.floor(60 + r() * 160);
      for (let s = 0; s < 5; s++) {
        const len = 14 + Math.floor(r() * 40);
        if (s % 2 === 0) { Gfx.ret(F, x0, y0, len, 1, cor, 0.22); x0 += len; } else { Gfx.ret(F, x0, y0, 1, len, cor, 0.22); y0 += len; }
      }
      Gfx.ret(F, x0 - 1, y0 - 1, 3, 3, cor, 0.45);
      o.leds.push({ cam: 'far', x: x0, y: y0, cor: cor, vel: 3, fase: r() * 6 });
    }
    Gfx.ret(F, 0, 226, Wf, H - 226, '#06040f');

    for (let x = 40; x < Wm; x += 170) {                                       // painéis holográficos
      const y = 60 + Math.floor(r() * 90), w = 56, h = 38;
      Gfx.ret(M, x, y, w, 1, cor, 0.4); Gfx.ret(M, x, y + h, w, 1, cor, 0.4); Gfx.ret(M, x, y, 1, h, cor, 0.4); Gfx.ret(M, x + w, y, 1, h + 1, cor, 0.4);
      Gfx.ret(M, x + 1, y + 1, w - 1, h - 1, cor, 0.05);
      for (let b = 0; b < 5; b++) Gfx.ret(M, x + 5, y + 6 + b * 6, 6 + Math.floor(r() * (w - 20)), 2, cor, 0.35);
      o.luzes.push({ cam: 'mid', x: x + w / 2, y: y + h / 2, cor: cor, r: 40, a: 0.35 });
    }
    for (let x = 20; x < Wm; x += 90) if (r() < 0.6) Gfx.ret(M, x, 0, 1, H, cor, 0.07);
  },

  // ===== Sala 5 — Núcleo: o reator =====
  _sala5: function (F, M, Wf, Wm, H, o) {
    const cor = o.cor, r = o.rnd;
    Gfx.fundo(F, Wf, H, PixelArt.misturar('#060302', cor, 0.05), PixelArt.misturar('#140a06', cor, 0.13));
    const cx = Math.floor(Wf * 0.5), cy = 120;
    for (const rr of [96, 78, 60, 42]) Gfx.anel(F, cx, cy, rr, cor, 0.26, 2);
    Gfx.disco(F, cx, cy, 26, PixelArt.misturar('#140a06', cor, 0.35), 1); Gfx.disco(F, cx, cy, 16, PixelArt.clarear(cor, 0.3), 0.9); Gfx.disco(F, cx, cy, 8, '#ffffff', 0.85);
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; Gfx.linha(F, cx + Math.cos(a) * 28, cy + Math.sin(a) * 28, cx + Math.cos(a) * 112, cy + Math.sin(a) * 112, cor, 0.22); }
    Gfx.ret(F, cx - 130, 200, 260, 26, '#0c0805'); Gfx.ret(F, cx - 130, 200, 260, 1, cor, 0.3);
    Gfx.ret(F, 0, 226, Wf, H - 226, '#080403');
    o.extra = { cx: cx, cy: cy };
    o.luzes.push({ cam: 'far', x: cx, y: cy, cor: cor, r: 170, a: 0.5 });

    for (let x = 30; x < Wm; x += 130) {                                       // dutos com veias de energia
      Gfx.ret(M, x, 0, 14, H, '#0f0906'); Gfx.ret(M, x, 0, 1, H, cor, 0.2); Gfx.ret(M, x + 13, 0, 1, H, '#000000', 0.5); Gfx.ret(M, x + 6, 0, 2, H, cor, 0.12);
      for (let y = 14; y < H; y += 30) {
        Gfx.ret(M, x - 2, y, 18, 3, '#1a0f09'); Gfx.ret(M, x + 5, y + 1, 4, 1, cor, 0.6);
        if (r() < 0.3) o.leds.push({ cam: 'mid', x: x + 6, y: y + 1, cor: cor, vel: 2 + r() * 3, fase: r() * 6 });
      }
      o.luzes.push({ cam: 'mid', x: x + 7, y: 100, cor: cor, r: 50, a: 0.22 });
    }
  }
};


// ---------- PARTÍCULAS DE CLIMA ----------
const Ambiente = {
  CONFIG: { 1: ['poeira', 34], 2: ['vapor', 44], 3: ['ouro', 30], 4: ['binario', 70], 5: ['brasa', 56] },

  criar: function (fase, cor) {
    const cfg = this.CONFIG[fase], r = Gfx.rng(fase * 131 + 7), amb = { fase: fase, cor: cor, tipo: cfg[0], p: [], rnd: r };
    for (let i = 0; i < cfg[1]; i++) amb.p.push(this._nova(amb, true));
    return amb;
  },

  _nova: function (amb, inicial) {
    const L = LARGURA_JOGO, A = ALTURA_JOGO, r = amb.rnd, tipo = amb.tipo;
    const q = { x: r() * L, y: r() * A, vx: 0, vy: 0, a: 0.2, t: 1, prof: 0.3 + 0.7 * r(), fase: r() * 6 };
    if (tipo === 'poeira') { q.vx = (r() - 0.5) * 6; q.vy = (r() - 0.5) * 4; q.a = 0.12 + r() * 0.25; }
    else if (tipo === 'ouro') { q.vx = (r() - 0.5) * 5; q.vy = 2 + r() * 4; q.a = 0.15 + r() * 0.3; if (!inicial) q.y = -4; }
    else if (tipo === 'vapor') { q.vx = (r() - 0.5) * 5; q.vy = -(12 + r() * 18); q.a = 0.05 + r() * 0.07; q.t = 2 + r() * 2; if (!inicial) q.y = A + 4; }
    else if (tipo === 'binario') { q.vy = 40 + r() * 60; q.a = 0.12 + r() * 0.35; q.t = 2 + Math.floor(r() * 3); if (!inicial) q.y = -10; }
    else if (tipo === 'brasa') { q.vx = (r() - 0.5) * 14; q.vy = -(14 + r() * 30); q.a = 0.4 + r() * 0.5; q.t = 1 + Math.floor(r() * 2); if (!inicial) q.y = A + 4; }
    return q;
  },

  atualizar: function (amb, dt) {
    const L = LARGURA_JOGO, A = ALTURA_JOGO;
    for (let i = 0; i < amb.p.length; i++) {
      const q = amb.p[i];
      q.x += q.vx * dt; q.y += q.vy * dt;
      if (amb.tipo === 'vapor') q.t += dt * 1.4;
      if (amb.tipo === 'brasa') q.x += Math.sin(q.fase + q.y * 0.05) * 6 * dt;
      if (q.y < -12 || q.y > A + 12) amb.p[i] = this._nova(amb, false);
      else if (q.x < -4) q.x += L + 8; else if (q.x > L + 4) q.x -= L + 8;
    }
  },

  desenhar: function (ctx, amb, cx, cy, tempo) {
    const L = LARGURA_JOGO;
    for (const q of amb.p) {
      const sx = (((q.x - cx * q.prof * 0.35) % L) + L) % L, sy = q.y;
      const tw = 0.6 + 0.4 * Math.sin(tempo * 2 + q.fase);
      if (amb.tipo === 'poeira') Gfx.ret(ctx, sx, sy, 1, 1, '#bcd6ff', q.a * tw);
      else if (amb.tipo === 'ouro') Gfx.ret(ctx, sx, sy, 1, 1, '#ffd27a', q.a * tw);
      else if (amb.tipo === 'vapor') Gfx.ret(ctx, sx, sy, q.t, q.t, '#a8b8d8', q.a);
      else if (amb.tipo === 'binario') { Gfx.ret(ctx, sx, sy, 1, q.t * 3, amb.cor, q.a); Gfx.ret(ctx, sx, sy + q.t * 3, 1, 1, '#ffffff', q.a * 0.9); }
      else if (amb.tipo === 'brasa') Gfx.ret(ctx, sx, sy, q.t, q.t, tw > 0.8 ? '#ffd27a' : '#ff8a2a', q.a * tw);
    }
  }
};
