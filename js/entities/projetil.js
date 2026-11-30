/* =========================================================
   entities/projetil.js — Tiros (do jogador e dos inimigos)
   ========================================================= */
class Projetil {
  constructor(x, y, vx, vy, dono, dano, cor, l, a, vida, folga, tipo) {
    this.x = x; this.y = y;
    this.vx = vx; this.vy = vy;
    this.dono = dono;           // 'jogador' ou 'inimigo'
    this.dano = dano;
    this.cor = cor;
    this.l = l || 6; this.a = a || 4;
    this.vida = vida || 1;      // segundos até sumir
    this.folga = folga || 0;    // px extras de acerto para cima e para baixo (tiros do jogador são 'generosos')
    this.tipo = tipo || 'padrao';
    this.morto = false;
    this.bateuParede = false;
  }

  atualizar(dt, mapa) {
    if (this.tipo === 'pem') this.vy += 520 * dt;   // granada PEM cai em arco parabólico
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.vida -= dt;
    if (this.vida <= 0) this.morto = true;
    // o centro do tiro entrou num bloco sólido?
    if (mapa.solido(Math.floor((this.x + this.l / 2) / mapa.T), Math.floor((this.y + this.a / 2) / mapa.T))) {
      this.morto = true;
      this.bateuParede = true;
    }
  }

  caixa() { return { x: this.x, y: this.y - this.folga, l: this.l, a: this.a + 2 * this.folga }; }

  desenhar(ctx) {
    const x = Math.round(this.x), y = Math.round(this.y), lado = this.vx >= 0 ? 'd' : 'e', S = Mundo.sprites.proj;
    if (this.dono === 'jogador') {
      if (this.tipo === 'pem') {                                 // granada PEM pulsante
        ctx.fillStyle = this.cor;
        ctx.fillRect(x, y, this.l, this.a);
        ctx.fillStyle = Math.floor(this.vida * 18) % 2 === 0 ? '#ffffff' : '#00f5d4';
        ctx.fillRect(x + 1, y + 1, this.l - 2, this.a - 2);
        return;
      }
      if (this.l >= 7) {                                         // pulso: dardo de energia com rastro
        const sentido = this.vx >= 0 ? -1 : 1;
        ctx.fillStyle = this.cor;
        for (let i = 1; i <= 3; i++) {
          ctx.globalAlpha = 0.3 / i;
          ctx.fillRect(x + (sentido > 0 ? this.l : -4 * i), y, 4, this.a);
        }
        ctx.globalAlpha = 1;
        ctx.drawImage(S.pulso[lado], x - 1, y - 1, 9, 5);
      } else {                                                   // rajada: estilhaços amarelos
        ctx.drawImage(S.rajada[lado], x, y - 1, 5, 4);
      }
      return;
    }
    const cx = x + Math.floor(this.l / 2), cy = y + Math.floor(this.a / 2);
    if (this.l >= 10) {                                          // onda rasteira do chefe: chama baixa
      ctx.fillStyle = this.cor;
      ctx.fillRect(x, y + 2, this.l, this.a - 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + 2, y + 3, this.l - 4, 2);
      ctx.fillStyle = this.cor;
      ctx.fillRect(x + 3, y, 2, 3); ctx.fillRect(x + this.l - 5, y + 1, 2, 2);
      return;
    }
    ctx.fillStyle = this.cor;                                    // tiro inimigo: orbe brilhante em cruz
    ctx.fillRect(cx - 1, cy - 2, 3, 5); ctx.fillRect(cx - 2, cy - 1, 5, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 1, cy - 1, 3, 3);
  }
}
