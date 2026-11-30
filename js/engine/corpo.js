/* =========================================================
   engine/corpo.js — Corpo físico (caixa que colide com os blocos)
   ---------------------------------------------------------
   Base do Jogador e dos inimigos que andam. Cuida de mover em
   cada eixo e de parar nos blocos sólidos e nas plataformas finas.
   ========================================================= */
class Corpo {
  constructor(x, y, l, a) {
    this.x = x; this.y = y;
    this.l = l; this.a = a;
    this.vx = 0; this.vy = 0;
    this.noChao = false;
    this.ignoraPlataforma = 0;   // enquanto > 0, atravessa plataformas finas (descer)
  }

  // Move no eixo X; devolve true se bateu numa parede
  _moverX(dt, mapa) {
    const T = mapa.T, E = 0.001;
    this.x += this.vx * dt;
    const r0 = Math.floor(this.y / T), r1 = Math.floor((this.y + this.a - E) / T);
    const c0 = Math.floor(this.x / T), c1 = Math.floor((this.x + this.l - E) / T);
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        if (!mapa.solido(c, r)) continue;
        if (this.vx > 0) this.x = c * T - this.l;
        else if (this.vx < 0) this.x = (c + 1) * T;
        this.vx = 0;
        return true;
      }
    }
    return false;
  }

  _moverY(dt, mapa) {
    const T = mapa.T, E = 0.001;
    const baseAntes = this.y + this.a;           // pés antes de mover
    this.y += this.vy * dt;
    this.noChao = false;

    const c0 = Math.floor(this.x / T), c1 = Math.floor((this.x + this.l - E) / T);
    const r0 = Math.floor(this.y / T), r1 = Math.floor((this.y + this.a - E) / T);
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const t = mapa.tipo(c, r);
        if (t === '#') {
          if (this.vy > 0) { this.y = r * T - this.a; this.noChao = true; }
          else if (this.vy < 0) { this.y = (r + 1) * T; }   // bateu a cabeça
          this.vy = 0;
          return;
        }
        // plataforma fina: só segura quem vem de CIMA
        if (t === '-' && this.vy > 0 && this.ignoraPlataforma <= 0 && baseAntes <= r * T + E) {
          this.y = r * T - this.a;
          this.vy = 0;
          this.noChao = true;
          return;
        }
      }
    }
  }

  caixa() { return { x: this.x, y: this.y, l: this.l, a: this.a }; }
}

// Dois retângulos {x,y,l,a} se tocam?
function sobrepoe(a, b) {
  return a.x < b.x + b.l && a.x + a.l > b.x && a.y < b.y + b.a && a.y + a.a > b.y;
}
