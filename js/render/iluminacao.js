/* =========================================================
   render/iluminacao.js — Escuridão e luzes dinâmicas
   ---------------------------------------------------------
   A cena é coberta por uma camada escura que é "furada" por
   luzes redondas (o personagem, tiros, inimigos, terminais,
   a porta e as lâmpadas do cenário). Depois, as luzes coloridas
   tingem o que está perto delas. Nada disso muda o jogo: é só
   visual. Para clarear ou escurecer uma sala, mude ESCURIDAO.
   ========================================================= */
const Iluminacao = {
  ESCURIDAO: { 1: 0.5, 2: 0.58, 3: 0.6, 4: 0.52, 5: 0.62 },   // 0 = tudo claro, 1 = breu total
  _cv: null,

  _rgba: function (hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  },

  // Versão barata: um único retângulo escuro (sem furos de luz). Para celulares e PCs fracos.
  desenharLeve: function (ctx, fase, corSala) {
    ctx.fillStyle = this._rgba(PixelArt.misturar('#02040a', corSala, 0.08), (this.ESCURIDAO[fase] || 0.55) * 0.45);
    ctx.fillRect(0, 0, LARGURA_JOGO, ALTURA_JOGO);
  },

  // luzes: [{x, y, r, a, cor}] em coordenadas de tela. a = força (0 a 1).
  desenhar: function (ctx, luzes, fase, corSala) {
    const L = LARGURA_JOGO, A = ALTURA_JOGO;
    if (!this._cv) { this._cv = document.createElement('canvas'); this._cv.width = L; this._cv.height = A; }
    const x = this._cv.getContext('2d');
    const escuro = this.ESCURIDAO[fase] || 0.55;
    const tinta = PixelArt.misturar('#02040a', corSala, 0.08);

    x.globalCompositeOperation = 'source-over';
    x.clearRect(0, 0, L, A);
    x.fillStyle = this._rgba(tinta, escuro);
    x.fillRect(0, 0, L, A);

    x.globalCompositeOperation = 'destination-out';                  // cada luz fura a escuridão
    for (const l of luzes) {
      const g = x.createRadialGradient(l.x, l.y, l.r * 0.05, l.x, l.y, l.r);
      g.addColorStop(0, 'rgba(0,0,0,' + Math.min(1, l.a) + ')');
      g.addColorStop(0.55, 'rgba(0,0,0,' + (l.a * 0.45) + ')');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g;
      x.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
    }
    x.globalCompositeOperation = 'source-over';

    ctx.save();
    ctx.imageSmoothingEnabled = true;                                // a escuridão é um degradê: pode ser suave
    ctx.drawImage(this._cv, 0, 0, L, A);
    ctx.restore();

    ctx.save();                                                      // brilho colorido das luzes
    ctx.globalCompositeOperation = 'lighter';
    for (const l of luzes) {
      if (!l.cor) continue;
      const raio = l.r * 0.8, g = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, raio);
      g.addColorStop(0, this._rgba(l.cor, 0.2 * Math.min(1, l.a)));
      g.addColorStop(1, this._rgba(l.cor, 0));
      ctx.fillStyle = g;
      ctx.fillRect(l.x - raio, l.y - raio, raio * 2, raio * 2);
    }
    ctx.restore();
  }
};
