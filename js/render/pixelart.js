/* =========================================================
   render/pixelart.js — Ferramentas de pixel art
   ---------------------------------------------------------
   A arte do jogo é desenhada em "matrizes de texto": cada
   caractere é um pixel e cada letra é uma cor da paleta.
   Isso mantém o projeto sem arquivos de imagem e permite
   repintar tudo com a cor de destaque de cada sala (A, a, B).
   ========================================================= */
const PixelArt = {
  _rgb: function (hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  },
  _hex: function (c) {
    return '#' + c.map(function (v) { return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'); }).join('');
  },
  // mistura duas cores: t = 0 → a, t = 1 → b
  misturar: function (a, b, t) {
    const A = this._rgb(a), B = this._rgb(b);
    return this._hex([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]);
  },
  escurecer: function (hex, t) { return this.misturar(hex, '#05070d', t); },
  clarear: function (hex, t) { return this.misturar(hex, '#ffffff', t); },

  // Paleta comum. A/a/B = cor de destaque (e versões escura/clara).
  paleta: function (destaque) {
    return {
      k: '#070a12', '0': '#0d1424', '1': '#16213a', '2': '#22324f', '3': '#34496e', '4': '#5a74a0', '5': '#9bb4d8', w: '#ffffff',
      A: destaque, a: this.escurecer(destaque, 0.55), B: this.clarear(destaque, 0.55),
      r: '#ff3b3b', R: '#8a1a24', y: '#ffd24a', Y: '#a8741a', o: '#ff8a2a', g: '#39ff14', G: '#1f8a10',
      p: '#ff2d95', P: '#8a1a52', u: '#c070ff', U: '#5a2e8a', l: '#a6ff3b', L: '#4d7a14', c: '#00e5ff', C: '#0a6a7a'
    };
  },

  // Cria um canvas a partir de uma matriz de texto
  criar: function (linhas, paleta) {
    const h = linhas.length, w = linhas[0].length;
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const x = cv.getContext('2d');
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const ch = linhas[j][i];
        if (ch === '.' || ch === ' ') continue;
        const cor = paleta[ch];
        if (!cor) {
          this._avisados = this._avisados || {};
          if (!this._avisados[ch] && typeof console !== 'undefined') { this._avisados[ch] = 1; console.warn('PixelArt: a cor "' + ch + '" não existe na paleta'); }
          continue;
        }
        x.fillStyle = cor;
        x.fillRect(i, j, 1, 1);
      }
    }
    return cv;
  },

  // Espelha horizontalmente (para o personagem/inimigo olhando para a esquerda)
  espelhar: function (cv) {
    const out = document.createElement('canvas');
    out.width = cv.width; out.height = cv.height;
    const x = out.getContext('2d');
    x.translate(cv.width, 0);
    x.scale(-1, 1);
    x.drawImage(cv, 0, 0);
    return out;
  },

  // Cola vários canvases num novo, cada um em [canvas, dx, dy]
  compor: function (w, h, partes) {
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const x = cv.getContext('2d');
    partes.forEach(function (p) { if (p) x.drawImage(p[0], p[1], p[2]); });
    return cv;
  },

  // Monta uma matriz simétrica a partir da METADE ESQUERDA (da borda até o eixo central).
  // As linhas são alinhadas pelo eixo: sobras na borda externa viram transparência.
  simetrico: function (metade) {
    const w = Math.max.apply(null, metade.map(function (l) { return l.length; }));
    return metade.map(function (l) {
      const esq = l.padStart(w, '.');
      return esq + esq.split('').reverse().join('');
    });
  },

  // Valida uma matriz (todas as linhas com a mesma largura e só cores existentes)
  validar: function (nome, linhas, paleta) {
    const erros = [], w = linhas[0].length;
    linhas.forEach(function (l, j) {
      if (l.length !== w) erros.push(nome + ': linha ' + j + ' tem ' + l.length + ' colunas (esperado ' + w + ')');
      for (const ch of l) if (ch !== '.' && ch !== ' ' && !paleta[ch]) { erros.push(nome + ': cor "' + ch + '" inexistente'); break; }
    });
    return erros;
  }
};
