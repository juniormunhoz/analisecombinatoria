/* =========================================================
   entities/inimigo.js — Os 6 tipos de inimigo
   ---------------------------------------------------------
   drone ........ voa baixo, patrulha de um lado para o outro (sala 1)
   sentinela .... anda; ao ver o jogador, PERSEGUE (sala 2)
   guarda ....... anda devagar e ATIRA em linha reta, com aviso (sala 3)
   torreta ...... fixa; mira no jogador e atira, com aviso (sala 3)
   saltador ..... agacha e SALTA em cima do jogador, até em plataformas (salas 2–4)
   glitch ....... some, reaparece em outro ponto e atira devagar (sala 4)
   chefe ........ parado; leques de tiros e ondas no chão (sala 5)
   Para balancear, mexa só na tabela CFG_INIMIGO.
   ========================================================= */
const CFG_INIMIGO = {
  drone:     { l: 12, a: 12, hp: 2,  contato: 1, cor: '#ff3b3b', vel: 38, alcance: 70 },
  sentinela: { l: 12, a: 14, hp: 3,  contato: 1, cor: '#ffb020', vel: 30, velPersegue: 62, alcance: 130 },
  guarda:    { l: 12, a: 16, hp: 4,  contato: 1, cor: '#ff6d3a', vel: 26, alcance: 90, velTiro: 130 },
  torreta:   { l: 14, a: 10, hp: 4,  contato: 1, cor: '#ff2d95', velTiro: 110 },
  glitch:    { l: 10, a: 12, hp: 2,  contato: 1, cor: '#c070ff', velTiro: 85 },
  saltador:  { l: 12, a: 12, hp: 3,  contato: 1, cor: '#a6ff3b', vel: 18, alcance: 60 },
  chefe:     { l: 24, a: 30, hp: 24, contato: 1, cor: '#ffffff', velTiro: 105 }
};

class Inimigo extends Corpo {
  // x = centro horizontal, yPe = linha dos pés; spots = pontos onde o glitch pode reaparecer
  constructor(tipo, x, yPe, spots) {
    const c = CFG_INIMIGO[tipo];
    super(x - c.l / 2, yPe - c.a, c.l, c.a);
    this.tipo = tipo;
    this.cfg = c;
    this.hp = c.hp;
    this.hpMax = c.hp;
    this.vivo = true;
    this.dir = Math.random() < 0.5 ? -1 : 1;
    this.x0 = x;                          // ponto de origem (limita a patrulha)
    this.relogio = Math.random() * 6;
    this.flash = 0;                       // pisca branco ao levar dano
    this.espera = 0.8 + Math.random();    // tempo até o próximo tiro
    this.carga = 0;                       // "aviso" antes do tiro (0 = sem carregar)
    this.alerta = false;
    this.alpha = 1;
    this.atordoado = 0;                   // segundos paralisado por PEM
    this.estado = 'visivel';              // glitch: visivel → some → aparece
    this.tEstado = 0;
    this.spots = spots || [];
    this.spotAtual = this.spots.findIndex(function (s) { return s.x === x && s.y === yPe; });
    this.padrao = 0;                      // chefe: qual ataque vem agora
    // Drone: a HITBOX fica fixa na altura do tiro do jogador (pulso sai a ~9 px do chão).
    // A oscilação de voo é só visual (this.bob), senão o tiro passava por cima/por baixo dele.
    this.bob = 0;
    if (tipo === 'drone') { this.yBase = yPe - c.a - 4; this.y = this.yBase; }
  }

  // Glitch sumindo/reaparecendo não leva nem causa dano
  get intangivel() { return this.tipo === 'glitch' && this.estado !== 'visivel'; }
  get fase2() { return this.hp <= this.hpMax / 2; }

  // Devolve true se o dano valeu
  receberDano(n) {
    if (!this.vivo || this.intangivel) return false;
    this.hp -= n;
    this.flash = 0.1;
    if (this.hp <= 0) this.vivo = false;
    return true;
  }

  atordoar(seg) {
    if (!this.vivo || this.intangivel) return;
    this.atordoado = Math.max(this.atordoado, seg);
    this.carga = 0;
  }

  atualizar(dt, mapa, j, mundo) {
    this.relogio += dt;
    this.flash = Math.max(0, this.flash - dt);
    if (this.atordoado > 0) {
      this.atordoado = Math.max(0, this.atordoado - dt);
      if (this.tipo !== 'drone' && this.tipo !== 'torreta' && this.tipo !== 'glitch') {
        this._gravidade(dt, mapa);
      }
      return;
    }
    this['_ia_' + this.tipo](dt, mapa, j, mundo);
  }

  // ---------- utilidades ----------
  _cx() { return this.x + this.l / 2; }
  _cy() { return this.y + this.a / 2; }

  _gravidade(dt, mapa) {
    this.vy = Math.min(this.vy + FISICA.gravidade * dt, FISICA.velQuedaMax);
    this._moverY(dt, mapa);
  }

  // Anda com velocidade vx. Não cai de bordas. Devolve 'ok', 'borda' ou 'parede'.
  _passo(dt, mapa, vx) {
    const T = mapa.T;
    let resultado = 'ok';
    this.vx = vx;
    if (vx !== 0 && this.noChao) {
      const frente = vx > 0 ? this.x + this.l + 2 : this.x - 2;
      const c = Math.floor(frente / T), r = Math.floor((this.y + this.a + 2) / T);
      if (!(mapa.solido(c, r) || mapa.plataforma(c, r))) { this.vx = 0; resultado = 'borda'; }
    }
    if (this._moverX(dt, mapa)) resultado = 'parede';
    this._gravidade(dt, mapa);
    return resultado;
  }

  // Patrulha: vai e volta perto do ponto de origem
  _patrulhar(dt, mapa, vel, alcance) {
    if (this._passo(dt, mapa, this.dir * vel) !== 'ok') this.dir = -this.dir;
    const desvio = this._cx() - this.x0;
    if (Math.abs(desvio) > alcance && Math.sign(desvio) === this.dir) this.dir = -this.dir;
  }

  _vePlayer(mapa, j, distMax, dyMax) {
    const dx = (j.x + j.l / 2) - this._cx(), dy = (j.y + j.a / 2) - this._cy();
    return Math.abs(dx) < distMax && Math.abs(dy) < dyMax &&
           mapa.linhaLivre(this._cx(), this._cy(), j.x + j.l / 2, j.y + j.a / 2);
  }

  _atirarMirado(mundo, j, vel, origemY) {
    const ox = this._cx(), oy = origemY === undefined ? this._cy() : origemY;
    const ang = Math.atan2((j.y + j.a / 2) - oy, (j.x + j.l / 2) - ox);
    mundo.dispararInimigo(ox, oy, Math.cos(ang) * vel, Math.sin(ang) * vel, this.cfg.cor);
  }

  // ---------- inteligências ----------
  _ia_drone(dt, mapa, j) {
    const c = this.cfg;
    let vel = c.vel;
    const dx = (j.x + j.l / 2) - this._cx(), dy = (j.y + j.a / 2) - this._cy();
    if (Math.abs(dx) < 110 && Math.abs(dy) < 50) { vel *= 1.6; this.dir = dx > 0 ? 1 : -1; }   // acelera atrás do jogador

    const nx = this.x + this.dir * vel * dt, T = mapa.T;
    const frente = this.dir > 0 ? nx + this.l : nx;
    const col = Math.floor(frente / T);
    if (mapa.solido(col, Math.floor(this.y / T)) || mapa.solido(col, Math.floor((this.y + this.a - 0.001) / T))) this.dir = -this.dir;
    else this.x = nx;

    const desvio = this._cx() - this.x0;
    if (Math.abs(desvio) > c.alcance && Math.sign(desvio) === this.dir) this.dir = -this.dir;
    this.y = this.yBase;                                    // hitbox parada
    this.bob = Math.sin(this.relogio * 3) * 2;              // só o desenho flutua
  }

  _ia_sentinela(dt, mapa, j) {
    const c = this.cfg;
    this.alerta = this._vePlayer(mapa, j, 125, 28);
    if (this.alerta) {
      this.dir = (j.x + j.l / 2) > this._cx() ? 1 : -1;
      this._passo(dt, mapa, this.dir * c.velPersegue);      // persegue, mas não cai de bordas
    } else {
      this._patrulhar(dt, mapa, c.vel, c.alcance);
    }
  }

  _ia_guarda(dt, mapa, j, mundo) {
    const c = this.cfg;
    this.espera -= dt;
    const vendo = this._vePlayer(mapa, j, 170, 24);
    if (vendo && this.espera <= 0) {
      this.dir = (j.x + j.l / 2) > this._cx() ? 1 : -1;
      this._passo(dt, mapa, 0);
      this.carga += dt;                                     // aviso: o cano brilha
      if (this.carga >= 0.45) {
        mundo.dispararInimigo(this._cx() + this.dir * 8, this._cy() - 1, this.dir * c.velTiro, 0, c.cor);
        this.carga = 0;
        this.espera = 1.7;
      }
    } else {
      this.carga = 0;
      this._patrulhar(dt, mapa, c.vel, c.alcance);
    }
  }

  _ia_torreta(dt, mapa, j, mundo) {
    this.espera -= dt;
    this.dir = (j.x + j.l / 2) > this._cx() ? 1 : -1;
    const vendo = this._vePlayer(mapa, j, 190, 190);
    if (vendo && this.espera <= 0) {
      this.carga += dt;
      if (this.carga >= 0.5) {
        this._atirarMirado(mundo, j, this.cfg.velTiro, this.y + 2);
        this.carga = 0;
        this.espera = 2.2;
      }
    } else if (!vendo) {
      this.carga = 0;
    }
  }

  _ia_saltador(dt, mapa, j) {
    const c = this.cfg;
    if (!this.noChao) {                                     // no ar: só segue o salto
      this._moverX(dt, mapa);
      this._gravidade(dt, mapa);
      return;
    }
    this.espera -= dt;
    const dx = (j.x + j.l / 2) - this._cx(), dy = (j.y + j.a / 2) - this._cy();
    if (this._vePlayer(mapa, j, 150, 90)) {
      this.dir = dx > 0 ? 1 : -1;
      this._passo(dt, mapa, 0);
      if (this.espera <= 0) {
        this.carga += dt;                                   // agacha: é o aviso do salto
        if (this.carga >= 0.35) {
          this.vy = dy < -24 ? -300 : -210;                 // jogador mais alto? salto grande
          this.vx = this.dir * (Math.abs(dx) > 70 ? 95 : 65);
          this.noChao = false;
          this.carga = 0;
          this.espera = 1.0;
          this._moverX(dt, mapa);
          this._gravidade(dt, mapa);
        }
      }
    } else {
      this.carga = 0;
      this._patrulhar(dt, mapa, c.vel, c.alcance);
    }
  }

  _ia_glitch(dt, mapa, j, mundo) {
    this.tEstado += dt;
    if (this.estado === 'visivel') {
      this.alpha = 1;
      this.espera -= dt;
      if (this.espera <= 0 && this._vePlayer(mapa, j, 170, 170)) {
        this._atirarMirado(mundo, j, this.cfg.velTiro);
        this.espera = 2.4;
      }
      if (this.tEstado >= 2.4) { this.estado = 'some'; this.tEstado = 0; }
    } else if (this.estado === 'some') {
      this.alpha = Math.max(0, 1 - this.tEstado / 0.45);
      if (this.tEstado >= 0.45) {
        if (this.spots.length > 1) {                        // reaparece em OUTRO ponto da sala
          let n;
          do { n = Math.floor(Math.random() * this.spots.length); } while (n === this.spotAtual);
          this.spotAtual = n;
          this.x = this.spots[n].x - this.l / 2;
          this.y = this.spots[n].y - this.a;
          mundo.faiscas(this._cx(), this._cy(), this.cfg.cor, 8, 50);
        }
        this.estado = 'aparece';
        this.tEstado = 0;
      }
    } else {
      this.alpha = Math.min(1, this.tEstado / 0.45);
      if (this.tEstado >= 0.45) { this.estado = 'visivel'; this.tEstado = 0; this.alpha = 1; }
    }
  }

  _ia_chefe(dt, mapa, j, mundo) {
    const c = this.cfg;
    this._gravidade(dt, mapa);
    this.dir = (j.x + j.l / 2) > this._cx() ? 1 : -1;
    this.espera -= dt;
    if (this.espera > 0) return;

    this.carga += dt;                                       // aviso antes de cada ataque
    if (this.carga < 0.6) return;
    this.carga = 0;
    this.espera = this.fase2 ? 1.3 : 2.0;                   // mais rápido com metade da vida

    if (this.padrao === 2) {                                // onda no chão: é preciso PULAR
      const pe = this.y + this.a;
      mundo.dispararInimigo(this._cx() - 14, pe - 6, -110, 0, c.cor, 10, 6, 3);
      mundo.dispararInimigo(this._cx() + 14, pe - 6,  110, 0, c.cor, 10, 6, 3);
    } else {                                                // leque de 3 tiros mirados
      const ox = this._cx(), oy = this.y + 9;
      const base = Math.atan2((j.y + j.a / 2) - oy, (j.x + j.l / 2) - ox);
      [-0.22, 0, 0.22].forEach(function (d) {
        mundo.dispararInimigo(ox, oy, Math.cos(base + d) * c.velTiro, Math.sin(base + d) * c.velTiro, c.cor);
      });
    }
    this.padrao = (this.padrao + 1) % 3;
  }

  // ---------- desenho (sprites de render/sprites.js) ----------
  desenhar(ctx, tempo) {
    const S = Mundo.sprites.ini, f = this.flash > 0 ? 'flash' : 'normal', lado = this.dir > 0 ? 'd' : 'e';
    const c = this.cfg, x = Math.round(this.x), y = Math.round(this.y), l = this.l, a = this.a;
    // desenha o sprite q centralizado na hitbox e com os "pés" no chão da hitbox
    const colar = function (q, dx, dy) {
      ctx.drawImage(q, x + Math.round((l - q.width) / 2) + (dx || 0), y + a - q.height + (dy || 0));
    };
    ctx.save();
    ctx.globalAlpha = this.alpha;

    if (this.tipo === 'drone') {
      const yd = y + Math.round(this.bob);                                   // o desenho flutua; a hitbox não
      ctx.drawImage(S.drone[f], x, yd + 1);
      const gira = Math.floor(this.relogio * 24) % 2;                        // hélice girando
      ctx.fillStyle = this.flash > 0 ? '#ffffff' : '#ffb0b0';
      ctx.fillRect(x + (gira ? 0 : 2), yd, l - (gira ? 0 : 4), 1);
      ctx.fillRect(x + 5, yd + 1, 2, 1);

    } else if (this.tipo === 'sentinela') {
      const i = Math.floor(this.relogio * (this.alerta ? 10 : 6)) % 2;
      const jogo = (this.alerta && f === 'normal') ? Mundo.sprites.ini.sentinelaAlerta : S.sentinela[f];
      colar(jogo[i][lado]);

    } else if (this.tipo === 'guarda') {
      const i = Math.floor(this.relogio * 5) % 2;
      colar(S.guarda[f][i][lado]);
      if (this.carga > 0 && Math.floor(this.relogio * 24) % 2 === 0) {      // o canhão brilha antes de atirar
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(this.dir > 0 ? x + l : x - 2, y + 8, 2, 3);
      }

    } else if (this.tipo === 'torreta') {
      colar(S.torreta[f].base);
      const aviso = this.carga > 0 && Math.floor(this.relogio * 20) % 2 === 0;
      const cano = (aviso ? S.torreta.flash : S.torreta[f]).cano[lado];
      ctx.drawImage(cano, this.dir > 0 ? x + 7 : x - 1, y + 2);

    } else if (this.tipo === 'glitch') {
      const q = S.glitch[f], gx = x + Math.round((l - q.width) / 2), gy = y + a - q.height;
      const semente = Math.floor(this.relogio * 14);
      ctx.globalAlpha = this.alpha * 0.3;                                    // "fantasma" deslocado
      ctx.drawImage(q, gx + (semente % 2 ? 2 : -2), gy);
      ctx.globalAlpha = this.alpha;
      for (let sy = 0; sy < q.height; sy += 3) {                             // fatias horizontais tremendo
        const desloca = ((semente * 7 + sy * 13) % 5 === 0) ? ((semente + sy) % 2 ? 2 : -2) : 0;
        ctx.drawImage(q, 0, sy, q.width, Math.min(3, q.height - sy), gx + desloca, gy + sy, q.width, Math.min(3, q.height - sy));
      }

    } else if (this.tipo === 'saltador') {
      const pose = this.carga > 0 ? 'agachado' : (!this.noChao ? 'ar' : 'chao');
      colar(S.saltador[f][pose]);

    } else if (this.tipo === 'chefe') {
      const q = this.fase2 ? S.chefe[f].f2 : S.chefe[f].f1;
      colar(q);
      if (this.carga > 0 && Math.floor(this.relogio * 16) % 2 === 0) colar(S.chefe.flash[this.fase2 ? 'f2' : 'f1'], 0, 0);   // pisca antes do ataque
    }
    ctx.restore();

    if (this.hp < this.hpMax && this.vivo) {                                  // barra de vida
      ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(x, y - 5, l, 2);
      ctx.fillStyle = c.cor; ctx.fillRect(x, y - 5, Math.max(1, Math.round(l * this.hp / this.hpMax)), 2);
    }

    // Efeito elétrico de paralisia (PEM)
    if (this.atordoado > 0 && this.vivo) {
      ctx.save();
      ctx.strokeStyle = Math.floor(this.relogio * 20) % 2 === 0 ? '#a855f7' : '#00f5d4';
      ctx.lineWidth = 1;
      ctx.strokeRect(x - 1, y - 1, l + 2, a + 2);
      ctx.fillStyle = '#ffffff';
      const ax = x + Math.floor((Math.sin(this.relogio * 40) * 0.5 + 0.5) * l);
      const ay = y + Math.floor((Math.cos(this.relogio * 33) * 0.5 + 0.5) * a);
      ctx.fillRect(ax, ay, 2, 2);
      ctx.restore();
    }
  }
}
