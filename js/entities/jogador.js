/* =========================================================
   entities/jogador.js — Personagem: movimento, pulo e colisão
   ---------------------------------------------------------
   Unidades: pixels e segundos. Para ajustar a "sensação" do
   jogo, mexa só nas constantes de FISICA abaixo.
   ========================================================= */
const FISICA = {
  velMax: 105,        // velocidade máxima andando (px/s)
  acelChao: 900,      // aceleração no chão
  acelAr: 650,        // aceleração no ar (menos controle)
  atritoChao: 1100,   // freio ao soltar a tecla
  atritoAr: 250,
  gravidade: 900,     // px/s²
  velQuedaMax: 420,
  forcaPulo: 320,     // → altura ≈ 56 px (3,5 blocos)
  cortePulo: 0.45,    // soltar a tecla cedo = pulo mais baixo
  tempoCoyote: 0.10,  // ainda pula logo depois de sair da borda
  tempoBuffer: 0.12   // aceita o pulo apertado logo antes de pousar
};

class Jogador extends Corpo {
  constructor(x, y) {
    super(x, y, 10, 14);       // caixa de colisão 10×14
    this.olhaDireita = true;
    this.coyote = 0;
    this.buffer = 0;
    this.pulando = false;      // true enquanto sobe por causa de um pulo
    this.relogio = 0;
    // ---- combate ----
    this.hpMax = HP_JOGADOR;
    this.hp = HP_JOGADOR;
    this.invuln = 0;           // tempo de invulnerabilidade depois de levar dano
    this.empurrao = 0;         // tempo sem controle horizontal (recuo do dano)
    this.recarga = 0;          // intervalo entre dois tiros (cadência da arma)
    // ---- armas ----
    this.arma = 0;                                          // índice em ARMAS
    this.municao = ARMAS.map(function (a) { return a.carregador; });
    this.recarregando = 0;     // segundos que faltam para terminar a recarga (0 = não está recarregando)
    this.rastro = [];          // rastro visual durante pulo/corrida rápida
    this._tRastro = 0;
  }

  // Troca de arma (cancela uma recarga em andamento). Devolve true se trocou.
  trocarArma(i) {
    if (i === this.arma || !ARMAS[i]) return false;
    this.arma = i;
    this.recarregando = 0;
    this.recarga = 0.2;
    return true;
  }

  // Começa a recarregar a arma atual. Devolve true se começou.
  iniciarRecarga() {
    const A = ARMAS[this.arma];
    if (this.recarregando > 0 || this.hp <= 0 || this.municao[this.arma] >= A.carregador) return false;
    this.recarregando = A.recarga;
    return true;
  }

  // Tenta disparar: respeita a recarga. Devolve true se pode atirar agora.
  tentaAtirar() {
    if (this.recarga > 0 || this.recarregando > 0 || this.hp <= 0) return false;
    if (this.municao[this.arma] <= 0) { this.iniciarRecarga(); return false; }
    this.municao[this.arma]--;
    this.recarga = ARMAS[this.arma].cadencia;
    return true;
  }

  // Devolve true se o dano valeu (false = estava invulnerável)
  levarDano(n, deX) {
    if (this.invuln > 0 || this.hp <= 0) return false;
    this.hp = Math.max(0, this.hp - n);
    this.invuln = 1.0;
    this.empurrao = 0.18;
    this.vx = (this.x + this.l / 2 < deX ? -1 : 1) * 110;   // recua para longe de quem bateu
    this.vy = -120;
    this.noChao = false;
    this.pulando = false;
    return true;
  }

  atualizar(dt, mapa) {
    const F = FISICA;
    this.relogio += dt;
    this.recarga -= dt;
    if (this.recarregando > 0) {                           // recarga em andamento
      this.recarregando -= dt;
      if (this.recarregando <= 0) { this.recarregando = 0; this.municao[this.arma] = ARMAS[this.arma].carregador; }
    } else if (this.municao[this.arma] <= 0 && this.recarga <= 0) {
      this.iniciarRecarga();                               // acabou a munição: recarrega sozinho
    }
    this.invuln -= dt;
    this.empurrao -= dt;

    // ---- entrada ----
    let dir = 0;
    if (Entrada.segurando('esquerda')) dir -= 1;
    if (Entrada.segurando('direita'))  dir += 1;
    if (dir !== 0) this.olhaDireita = dir > 0;

    // ---- movimento horizontal (acelera / freia); durante o recuo do dano não há controle ----
    if (this.empurrao <= 0) {
      const alvo = dir * F.velMax;
      const acel = this.noChao ? F.acelChao : F.acelAr;
      const atrito = this.noChao ? F.atritoChao : F.atritoAr;
      const passo = (dir !== 0 ? acel : atrito) * dt;
      if (this.vx < alvo)      this.vx = Math.min(alvo, this.vx + passo);
      else if (this.vx > alvo) this.vx = Math.max(alvo, this.vx - passo);
    }

    // ---- pulo (coyote time + buffer + altura variável) ----
    if (Entrada.apertou('pular')) this.buffer = F.tempoBuffer; else this.buffer -= dt;
    this.coyote = this.noChao ? F.tempoCoyote : this.coyote - dt;

    if (this.buffer > 0 && this.coyote > 0) {
      this.vy = -F.forcaPulo;
      this.pulando = true;
      this.noChao = false;
      this.coyote = 0;
      this.buffer = 0;
      if (typeof somPulo === 'function') somPulo();
    }
    if (this.pulando && this.vy < 0 && !Entrada.segurando('pular')) {
      this.vy *= F.cortePulo;
      this.pulando = false;
    }
    if (this.vy >= 0) this.pulando = false;

    // descer através de plataforma fina: tecla Baixo
    if (this.noChao && Entrada.apertou('baixo')) this.ignoraPlataforma = 0.22;
    this.ignoraPlataforma -= dt;

    // ---- gravidade ----
    this.vy = Math.min(this.vy + F.gravidade * dt, F.velQuedaMax);

    // ---- move e resolve colisões (um eixo por vez) ----
    const estavaNoChao = this.noChao;
    this._moverX(dt, mapa);
    this._moverY(dt, mapa);

    if (!estavaNoChao && this.noChao) {
      if (typeof somAterrissagem === 'function') somAterrissagem();
      if (typeof Mundo !== 'undefined') Mundo.faiscas(this.x + this.l / 2, this.y + this.a, '#8a9bb5', 4, 35);
    }

    // Atualiza rastro sutil no pulo ou movimento rápido
    for (const r of this.rastro) r.vida -= dt;
    this.rastro = this.rastro.filter(function (r) { return r.vida > 0; });
    this._tRastro -= dt;
    if ((!this.noChao || Math.abs(this.vx) > 85) && this._tRastro <= 0) {
      this._tRastro = 0.045;
      this.rastro.push({ x: this.x, y: this.y, dir: this.olhaDireita ? 'd' : 'e', noChao: this.noChao, vy: this.vy, vida: 0.16, max: 0.16 });
    }
  }

  // Desenha o astronauta com animação e escala visual 1.2x
  desenhar(ctx) {
    const S = Mundo.sprites.jogador;
    const recemAtingido = this.invuln > 0.88;                          // 1º instante: silhueta branca
    const ESCALA = 1.2;
    const dw = Math.round(14 * ESCALA), dh = Math.round(16 * ESCALA);

    // Rastro translúcido
    for (const r of this.rastro) {
      const q = (!r.noChao ? (r.vy < 0 ? S.pulo[0] : S.queda[0]) : S.corre[0]).normal[r.dir];
      ctx.globalAlpha = 0.25 * (r.vida / r.max);
      ctx.drawImage(q, Math.round(r.x + this.l / 2 - dw / 2), Math.round(r.y + this.a - dh), dw, dh);
    }
    ctx.globalAlpha = 1;

    if (this.invuln > 0 && !recemAtingido && Math.floor(this.relogio * 16) % 2 === 0) return;   // depois: pisca

    let nome = 'parado', i = Math.floor(this.relogio * 2) % 2;
    if (!this.noChao) { nome = this.vy < 0 ? 'pulo' : 'queda'; i = 0; }
    else if (Math.abs(this.vx) > 15) { nome = 'corre'; i = Math.floor(this.relogio * 10) % 4; }

    const quadro = S[nome][i][recemAtingido ? 'flash' : 'normal'][this.olhaDireita ? 'd' : 'e'];
    const sx = Math.round(this.x + this.l / 2 - dw / 2), sy = Math.round(this.y + this.a - dh);
    ctx.drawImage(quadro, sx, sy, dw, dh);
    this._desenharArma(ctx, sx, sy + (nome === 'parado' && i === 1 ? 1 : 0), ESCALA, dw);
  }

  _desenharArma(ctx, sx, sy, escala, dw) {
    const A = ARMAS[this.arma], par = Mundo.sprites.armas[A.id], dir = this.olhaDireita;
    const desdeTiro = A.cadencia - this.recarga;                        // tempo desde o último disparo
    const atirou = this.recarga > 0 && desdeTiro < 0.07;
    const recarregando = this.recarregando > 0;
    const w = Math.round(par.d.width * escala), h = Math.round(par.d.height * escala);
    const ox = dir ? Math.round(8 * escala) - (atirou ? 1 : 0) : dw - Math.round(8 * escala) - w + (atirou ? 1 : 0);
    const oy = Math.round(6 * escala) + (recarregando ? 2 : 0);
    ctx.drawImage(dir ? par.d : par.e, sx + ox, sy + oy, w, h);
    if (atirou && Mundo.sprites.armas.clarao) {                           // clarão na boca da arma
      const cw = Math.round(5 * escala);
      ctx.drawImage(Mundo.sprites.armas.clarao.d, sx + ox + (dir ? w - 1 : -cw), sy + oy - 1, cw, cw);
    }
  }
}
