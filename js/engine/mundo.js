/* =========================================================
   engine/mundo.js — Junta mapa, jogador, inimigos e câmera
   ---------------------------------------------------------
   Etapa 4: combate. O Mundo cuida de tiros, colisões, dano,
   morte do jogador e de avisar quando a sala foi limpa.
   Etapa 5: a sala limpa libera o terminal de questões.
   ========================================================= */
const Mundo = {
  cor: '#00e5ff',
  tempo: 0,
  fase: 1,
  mapa: null,
  jogador: null,
  camera: null,
  inimigos: [],             // inimigos VIVOS da sala
  totalInimigos: 0,
  projeteis: [],
  particulas: [],
  salaLimpa: false,
  portaProgresso: 0,        // 0 = fechada ... 1 = totalmente aberta
  portaAbrindo: false,
  stats: { inimigos: 0, disparos: 0, acertos: 0, mortes: 0 },   // para as telas finais
  sprites: null,            // quadros de animação (render/sprites.js)
  cenario: null,            // fundo em camadas da sala
  ambiente: null,           // partículas de clima
  flashes: [],              // clarões rápidos de tiro (viram luz)
  armaSel: 0,               // arma escolhida (continua a mesma ao mudar de sala)
  morte: 0,                 // > 0 enquanto o jogador está "explodindo" antes de reiniciar
  tremor: 0,                // tremor de tela (segundos restantes)
  foco: null,               // o que o jogador pode usar agora: {tipo:'pista', indice} ou {tipo:'saida'}
  lidas: null,              // índices dos terminais de pista já lidos
  aoInteragir: null,        // callbacks definidos no game.js
  aoSalaLimpa: null,
  aoMorrer: null,

  carregar: function (fase) {
    this.fase = fase;
    this.cor = Tela.corDaFase();
    this.tempo = 0;
    this.mapa = new Mapa(MAPAS[fase - 1], this.cor);
    this.lidas = new Set();
    this.foco = null;

    const spots = this.mapa.inimigos
      .filter(function (i) { return i.tipo === 'glitch'; })
      .map(function (i) { return { x: i.x, y: i.y }; });
    this.inimigos = this.mapa.inimigos.map(function (i) { return new Inimigo(i.tipo, i.x, i.y, spots); });
    this.totalInimigos = this.inimigos.length;
    this.projeteis = [];
    this.particulas = [];
    this.feixes = [];
    this.ondas = [];
    this.salaLimpa = this.totalInimigos === 0;
    this.morte = 0;
    this.tremor = 0;
    this.portaProgresso = 0;
    this.portaAbrindo = false;
    this.flashes = [];
    this.sprites = Sprites.obter(this.cor);
    const chave = fase + '|' + this.cor;                  // o fundo de cada sala é gerado uma vez só
    this._cacheCenarios = this._cacheCenarios || {};
    this.cenario = this._cacheCenarios[chave] || (this._cacheCenarios[chave] = Cenario.criar(fase, this.cor, this.mapa));
    this.ambiente = Ambiente.criar(fase, this.cor);

    this.jogador = new Jogador(this.mapa.spawn.x, this.mapa.spawn.y);
    const sel = ARMAS[this.armaSel];
    this.jogador.arma = (sel && fase >= sel.desbloqueio) ? this.armaSel : 0;   // mantém a arma, se já liberada
    this.camera = new Camera(this.mapa.largura, this.mapa.altura);
    this.camera.centralizar(this.jogador);
  },

  // Inicia a animação da porta de fim de sala abrindo (chamado quando o último código é aceito)
  abrirPorta: function () {
    const s = this.mapa.saida;
    this.portaAbrindo = true;
    this.portaProgresso = 0;
    if (s) this.faiscas(s.x + s.l / 2, s.y + s.a / 2, '#39ff14', 22, 90);
  },

  // Roda mesmo durante a transição de sala (o resto do mundo fica parado)
  animarPorta: function (dt) {
    if (!this.portaAbrindo) return;
    this.portaProgresso = Math.min(1, this.portaProgresso + dt / 0.9);
    this._atualizarParticulas(dt);
  },

  zerarStats: function () {
    this.stats = { inimigos: 0, disparos: 0, acertos: 0, mortes: 0 };
  },

  // Recomeça a sala atual (inimigos de volta, HP cheio), mantendo as pistas já lidas
  reiniciarSala: function () {
    const lidas = this.lidas;
    this.carregar(this.fase);
    this.lidas = lidas;
  },

  // ---------- efeitos ----------
  faiscas: function (x, y, cor, n, vel) {
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2, v = (0.3 + Math.random() * 0.7) * (vel || 60);
      this.particulas.push({ x: x, y: y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v - 20, vida: 0.35 + Math.random() * 0.3, max: 0.65, cor: cor });
    }
  },

  dispararInimigo: function (x, y, vx, vy, cor, l, a, vida) {
    this.projeteis.push(new Projetil(x - (l || 5) / 2, y - (a || 5) / 2, vx, vy, 'inimigo', 1, cor, l || 5, a || 5, vida || 2.2));
  },

  _tiroJogador: function () {
    const j = this.jogador, A = ARMAS[j.arma], dir = j.olhaDireita ? 1 : -1;
    const x = j.olhaDireita ? j.x + j.l : j.x - 7;
    const bocaX = j.olhaDireita ? j.x + j.l + 4 : j.x - 4;
    const bocaY = j.y + 6;
    this.stats.disparos += A.id === 'rajada' ? 3 : 1;
    this.flashes.push({ x: bocaX, y: bocaY, t: 0.09, cor: A.cor || this.cor });

    if (A.id === 'rajada') {                                 // 3 projéteis em leque, curto alcance
      [-0.14, 0, 0.14].forEach(function (ang) {
        Mundo.projeteis.push(new Projetil(x, j.y + 5, Math.cos(ang) * 260 * dir, Math.sin(ang) * 260, 'jogador', 1, A.cor, 5, 3, 0.34, 1));
      });
      this.faiscas(bocaX, bocaY, A.cor, 10, 85);
      this.tremor = Math.max(this.tremor, 0.08);
      somTiroRajada();
    } else if (A.id === 'railgun') {                         // feixe laser instantâneo atravessando inimigos
      const T = this.mapa.T;
      let fimX = bocaX;
      for (let step = 0; step < 360; step += 4) {
        const px = bocaX + dir * step;
        if (this.mapa.solido(Math.floor(px / T), Math.floor(bocaY / T))) { fimX = px; break; }
        fimX = px;
      }
      const xMin = Math.min(bocaX, fimX), xMax = Math.max(bocaX, fimX);
      for (const e of this.inimigos) {
        if (!e.vivo || e.intangivel) continue;
        const c = e.caixa();
        if (c.x + c.l >= xMin && c.x <= xMax && c.y <= bocaY + 5 && c.y + c.a >= bocaY - 5) {
          e.receberDano(2);
          this.stats.acertos++;
          this.faiscas(e._cx(), bocaY, A.cor, 9, 80);
          if (e.vivo) somAcertoInimigo();
          else { this.stats.inimigos++; this.faiscas(e._cx(), e._cy(), e.cfg.cor, e.tipo === 'chefe' ? 40 : 16, 95); somInimigoMorre(); }
        }
      }
      this.feixes.push({ x1: bocaX, y1: bocaY, x2: fimX, y2: bocaY, t: 0.22, max: 0.22, cor: A.cor });
      this.faiscas(bocaX, bocaY, A.cor, 8, 70);
      this.faiscas(fimX, bocaY, '#ffffff', 7, 75);
      this.tremor = Math.max(this.tremor, 0.14);
      somTiroRailgun();
    } else if (A.id === 'pem') {                             // granada em arco que explode e paralisa por 1,5s
      this.projeteis.push(new Projetil(bocaX - 2, bocaY - 2, 190 * dir, -165, 'jogador', 2, A.cor, 5, 5, 1.8, 1, 'pem'));
      this.faiscas(bocaX, bocaY, A.cor, 6, 60);
      this.tremor = Math.max(this.tremor, 0.06);
      somDisparoPEM();
    } else {
      this.projeteis.push(new Projetil(x, j.y + 5, 290 * dir, 0, 'jogador', 1, this.cor, 7, 3, 0.78, 1));
      this.faiscas(bocaX, bocaY, this.cor, 5, 55);
      this.tremor = Math.max(this.tremor, 0.035);
      somTiro();
    }
  },

  _explodirPEM: function (x, y) {
    const RAIO = 52;
    this.ondas.push({ x: x, y: y, r: 4, maxR: RAIO, t: 0.28, max: 0.28, cor: '#a855f7' });
    this.flashes.push({ x: x, y: y, t: 0.16, cor: '#00f5d4' });
    this.faiscas(x, y, '#a855f7', 16, 110);
    this.faiscas(x, y, '#00f5d4', 10, 95);
    this.tremor = Math.max(this.tremor, 0.22);
    somExplosaoPEM();

    for (const e of this.inimigos) {
      if (!e.vivo || e.intangivel) continue;
      const dx = e._cx() - x, dy = e._cy() - y;
      if (dx * dx + dy * dy <= RAIO * RAIO) {
        e.receberDano(2);
        this.stats.acertos++;
        if (e.vivo) {
          e.atordoar(1.5);
        } else {
          this.stats.inimigos++;
          this.faiscas(e._cx(), e._cy(), e.cfg.cor, e.tipo === 'chefe' ? 40 : 16, 95);
          somInimigoMorre();
        }
      }
    }
  },

  // Troca de arma (teclas 1–4). Armas ainda não liberadas não podem ser escolhidas.
  trocarArma: function (i) {
    const A = ARMAS[i];
    if (!A || this.fase < A.desbloqueio) return false;
    if (!this.jogador.trocarArma(i)) return false;
    this.armaSel = i;
    somTrocaArma();
    return true;
  },

  _aoLevarDano: function (x, y) {
    this.tremor = 0.18;
    this.faiscas(x, y, '#ff3b3b', 8, 70);
    somDanoJogador();
    if (this.jogador.hp <= 0) {
      this.stats.mortes++;
      this.morte = 0.9;                                  // explode e, depois, reinicia a sala
      this.faiscas(this.jogador.x + 5, this.jogador.y + 7, this.cor, 24, 110);
    }
  },

  // ---------- lógica ----------
  atualizar: function (dt) {
    this.tempo += dt;
    this.tremor = Math.max(0, this.tremor - dt);
    this._atualizarParticulas(dt);
    if (!(typeof efeitosLeves !== 'undefined' && efeitosLeves)) Ambiente.atualizar(this.ambiente, dt);
    for (const fl of this.flashes) fl.t -= dt;
    this.flashes = this.flashes.filter(function (fl) { return fl.t > 0; });
    for (const fz of this.feixes) fz.t -= dt;
    this.feixes = this.feixes.filter(function (fz) { return fz.t > 0; });
    for (const od of this.ondas) { od.t -= dt; od.r = od.maxR * (1 - od.t / od.max); }
    this.ondas = this.ondas.filter(function (od) { return od.t > 0; });

    if (this.morte > 0) {                                // jogador destruído: só os efeitos rodam
      this.morte -= dt;
      if (this.morte <= 0 && this.aoMorrer) this.aoMorrer();
      return;
    }

    const j = this.jogador, mapa = this.mapa;
    for (let i = 0; i < SLOTS_ARSENAL; i++) if (Entrada.apertou('arma' + (i + 1))) this.trocarArma(i);
    if (Entrada.apertou('recarregar')) j.iniciarRecarga();

    const estavaRecarregando = j.recarregando > 0;
    j.atualizar(dt, mapa);
    this.camera.seguir(j, dt);
    if (Entrada.segurando('atacar') && j.tentaAtirar()) this._tiroJogador();
    if (!estavaRecarregando && j.recarregando > 0) somRecargaInicio();      // sons da recarga
    if (estavaRecarregando && j.recarregando <= 0) somRecargaFim();

    for (const e of this.inimigos) e.atualizar(dt, mapa, j, this);
    for (const p of this.projeteis) p.atualizar(dt, mapa);

    // pulsos do jogador × inimigos
    for (const p of this.projeteis) {
      if (p.dono !== 'jogador' || p.morto) continue;
      for (const e of this.inimigos) {
        if (!e.vivo || e.intangivel || !sobrepoe(p.caixa(), e.caixa())) continue;
        p.morto = true;
        if (p.tipo === 'pem') {
          this._explodirPEM(p.x + p.l / 2, p.y + p.a / 2);
          break;
        }
        e.receberDano(p.dano);
        this.stats.acertos++;
        this.faiscas(p.x, p.y, e.cfg.cor, 7, 75);
        if (e.vivo) somAcertoInimigo();
        else { this.stats.inimigos++; this.faiscas(e._cx(), e._cy(), e.cfg.cor, e.tipo === 'chefe' ? 40 : 18, 95); somInimigoMorre(); }
        break;
      }
    }
    // tiros inimigos e corpo a corpo × jogador
    for (const p of this.projeteis) {
      if (p.dono !== 'inimigo' || p.morto || !sobrepoe(p.caixa(), j.caixa())) continue;
      if (j.levarDano(p.dano, p.x)) { p.morto = true; this._aoLevarDano(j.x + j.l / 2, j.y + 6); }
    }
    for (const e of this.inimigos) {
      if (!e.vivo || e.intangivel || !sobrepoe(e.caixa(), j.caixa())) continue;
      if (j.levarDano(e.cfg.contato, e._cx())) this._aoLevarDano(j.x + j.l / 2, j.y + 6);
    }

    // limpeza (granada PEM também explode ao bater na parede/chão)
    for (const p of this.projeteis) {
      if (p.bateuParede) {
        if (p.tipo === 'pem') this._explodirPEM(p.x + p.l / 2, p.y + p.a / 2);
        else this.faiscas(p.x, p.y, p.cor, 5, 45);
      }
    }
    this.projeteis = this.projeteis.filter(function (p) { return !p.morto; });
    this.inimigos = this.inimigos.filter(function (e) { return e.vivo; });

    if (!this.salaLimpa && this.totalInimigos > 0 && this.inimigos.length === 0) {
      this.salaLimpa = true;
      if (this.aoSalaLimpa) this.aoSalaLimpa();
    }

    // interação (E)
    this.foco = this._acharFoco();
    if (this.foco && Entrada.apertou('interagir')) {
      if (this.foco.tipo === 'pista') this.lidas.add(this.foco.indice);
      if (this.aoInteragir) this.aoInteragir(this.foco);
    }
  },

  _atualizarParticulas: function (dt) {
    for (const f of this.particulas) { f.vida -= dt; f.vy += 220 * dt; f.x += f.vx * dt; f.y += f.vy * dt; }
    this.particulas = this.particulas.filter(function (f) { return f.vida > 0; });
  },

  // Qual objeto está ao alcance do jogador? (terminal de pista tem prioridade sobre a porta)
  _acharFoco: function () {
    const j = this.jogador;
    const perto = function (o) {
      return j.x < o.x + o.l + 6 && j.x + j.l > o.x - 6 && j.y < o.y + o.a && j.y + j.a > o.y;
    };
    for (const t of this.mapa.terminais) if (perto(t)) return { tipo: 'pista', indice: t.indice };
    const s = this.mapa.saida;                       // área do terminal: a porta + o console ao lado dela
    if (s && perto({ x: s.x - 18, y: s.y, l: s.l + 18, a: s.a })) return { tipo: 'saida' };
    return null;
  },

  // ---------- desenho ----------
  desenhar: function (ctx, debug) {
    const L = LARGURA_JOGO, A = ALTURA_JOGO, cor = this.cor, k = (typeof Tela !== 'undefined' && Tela.k) || 1;
    ctx.setTransform(k, 0, 0, k, 0, 0);                    // desenha em coordenadas do jogo (480×270)
    ctx.imageSmoothingEnabled = false;
    let cx = Math.round(this.camera.x), cy = Math.round(this.camera.y);
    if (this.tremor > 0) {                                  // tremor de tela ao levar dano
      cx += Math.round((Math.random() - 0.5) * 6 * this.tremor / 0.18);
      cy += Math.round((Math.random() - 0.5) * 6 * this.tremor / 0.18);
    }

    ctx.fillStyle = '#05070d';
    ctx.fillRect(0, 0, L, A);
    Cenario.desenhar(ctx, this.cenario, cx, cy, this.tempo);          // fundo em camadas (parallax)

    ctx.save();
    ctx.translate(-cx, -cy);
    this.mapa.desenhar(ctx);
    this._desenharTerminais(ctx);
    this._desenharSaida(ctx);
    if (debug) this._desenharMarcadores(ctx);
    for (const e of this.inimigos) e.desenhar(ctx, this.tempo);
    for (const p of this.projeteis) p.desenhar(ctx);
    for (const fz of this.feixes) {
      const alpha = Math.max(0, fz.t / fz.max);
      ctx.globalAlpha = alpha * 0.45;
      ctx.strokeStyle = fz.cor;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(fz.x1, fz.y1); ctx.lineTo(fz.x2, fz.y2); ctx.stroke();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(fz.x1, fz.y1); ctx.lineTo(fz.x2, fz.y2); ctx.stroke();
    }
    for (const od of this.ondas) {
      ctx.globalAlpha = Math.max(0, od.t / od.max);
      ctx.strokeStyle = od.cor;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(od.x, od.y, od.r, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (this.morte <= 0) this.jogador.desenhar(ctx);
    for (const f of this.particulas) {
      ctx.globalAlpha = Math.max(0, f.vida / f.max);
      ctx.fillStyle = f.cor;
      ctx.fillRect(Math.round(f.x), Math.round(f.y), 2, 2);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    if (typeof efeitosLeves !== 'undefined' && efeitosLeves) {
      Iluminacao.desenharLeve(ctx, this.fase, cor);                    // modo leve: só um tom escuro
    } else {
      Ambiente.desenhar(ctx, this.ambiente, cx, cy, this.tempo);       // poeira, vapor, código caindo, brasas
      Iluminacao.desenhar(ctx, this._luzes(cx, cy), this.fase, cor);   // escuridão + luzes
    }

    // luz de alarme: vermelha enquanto há inimigos, verde quando a sala está limpa
    const pisca = 0.5 + 0.5 * Math.sin(this.tempo * 3);
    ctx.fillStyle = this.salaLimpa ? 'rgba(57,255,20,0.45)' : 'rgba(255,59,59,' + (0.2 + 0.5 * pisca) + ')';
    ctx.fillRect(0, 0, L, 2);

    if (this.jogador.hp > 0 && this.jogador.invuln > 0.75) {          // clarão vermelho ao levar dano
      ctx.fillStyle = 'rgba(255,59,59,' + ((this.jogador.invuln - 0.75) * 0.9) + ')';
      ctx.fillRect(0, 0, L, A);
    }
    this._desenharHUD(ctx);
  },

  // Todas as fontes de luz da cena, em coordenadas de tela
  _luzes: function (cx, cy) {
    const luzes = [], j = this.jogador, mix = PixelArt.misturar.bind(PixelArt);
    const tela = function (x, y) { return { x: x - cx, y: y - cy }; };
    const add = function (x, y, r, a, cor) { const p = tela(x, y); luzes.push({ x: p.x, y: p.y, r: r, a: a, cor: cor }); };

    if (this.morte <= 0) add(j.x + j.l / 2, j.y + j.a / 2 - 1, 100 + 3 * Math.sin(this.tempo * 5), 0.95, mix(this.cor, '#ffffff', 0.55));
    for (const fl of this.flashes) add(fl.x, fl.y, 46, Math.min(1, fl.t * 14), fl.cor);
    for (const p of this.projeteis) add(p.x + p.l / 2, p.y + p.a / 2, p.dono === 'jogador' ? 30 : 24, 0.85, p.cor);
    for (const e of this.inimigos) {
      const r = e.tipo === 'chefe' ? 95 : 32;
      add(e.x + e.l / 2, e.y + e.a / 2, r, (e.tipo === 'chefe' ? 0.8 : 0.55) * (e.alpha === undefined ? 1 : e.alpha), e.cfg.cor);
    }
    for (const t of this.mapa.terminais) add(t.x + 8, t.y + 8, 38, 0.75, this.lidas.has(t.indice) ? '#39ff14' : this.cor);
    const s = this.mapa.saida;
    if (s) {
      add(s.x + 8, s.y + 16, 52, 0.8, this.salaLimpa ? '#39ff14' : '#ff3b3b');
      if (this.portaProgresso > 0) add(s.x + 8, s.y + 16, 40 + 60 * this.portaProgresso, 1, '#b6ffa6');
    }
    for (const l of Cenario.luzesNaTela(this.cenario, cx, cy)) luzes.push({ x: l.x, y: l.y, r: l.r, a: l.a, cor: l.cor });
    return luzes;
  },

  // Avisos centrais no canvas (a barra de munição/HP agora fica no HUD flutuante HTML)
  _desenharHUD: function (ctx) {
    const L = LARGURA_JOGO, j = this.jogador;
    ctx.font = '8px "Courier New", monospace';

    if (this.tempo < 9) {
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(215,227,244,' + Math.min(0.85, (9 - this.tempo) / 2) + ')';
      ctx.fillText('A/D andar · W/Espaço pular · J/clique atirar · 1–4 armas · E usar', L / 2, ALTURA_JOGO - 10);
    }
    ctx.textAlign = 'left';

    // integridade crítica: bordas vermelhas pulsando
    if (j.hp > 0 && j.hp <= 1) {
      const pulso = 0.5 + 0.5 * Math.sin(this.tempo * 6);
      const g = ctx.createRadialGradient(L / 2, ALTURA_JOGO / 2, ALTURA_JOGO * 0.35, L / 2, ALTURA_JOGO / 2, L * 0.62);
      g.addColorStop(0, 'rgba(255,40,40,0)');
      g.addColorStop(1, 'rgba(255,40,40,' + (0.12 + 0.28 * pulso) + ')');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, L, ALTURA_JOGO);
    }

    // jogador destruído: aviso no centro
    if (this.morte > 0) {
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(0, ALTURA_JOGO / 2 - 26, L, 46);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ff3b3b';
      ctx.font = 'bold 14px "Courier New", monospace';
      ctx.fillText('INTEGRIDADE ZERADA', L / 2, ALTURA_JOGO / 2 - 4);
      ctx.fillStyle = 'rgba(215,227,244,0.85)';
      ctx.font = '9px "Courier New", monospace';
      ctx.fillText('reiniciando a sala…  −' + PENALIDADE_MORTE + ' s de oxigênio', L / 2, ALTURA_JOGO / 2 + 12);
      ctx.textAlign = 'left';
    }
  },

  _desenharTerminais: function (ctx) {
    for (const t of this.mapa.terminais) {
      const lida = this.lidas.has(t.indice);
      ctx.drawImage(lida ? this.sprites.terminal.lido : this.sprites.terminal.novo, t.x, t.y);
    }
    if (this.foco && this.foco.tipo === 'pista') {
      const t = this.mapa.terminais[this.foco.indice];
      this._dica(ctx, this.lidas.has(t.indice) ? '[E] reler' : '[E] ler', t.x + t.l / 2, t.y - 4);
    }
  },

  _dica: function (ctx, texto, x, y) {
    const yy = y + Math.sin(this.tempo * 4) * 1.5;
    ctx.font = 'bold 7px "Courier New", monospace';
    const w = Math.max(36, ctx.measureText(texto).width + 10);
    ctx.fillStyle = 'rgba(7, 11, 20, 0.85)';
    ctx.fillRect(Math.round(x - w / 2), Math.round(yy - 10), Math.round(w), 11);
    ctx.strokeStyle = this.cor;
    ctx.lineWidth = 1;
    ctx.strokeRect(Math.round(x - w / 2) + 0.5, Math.round(yy - 10) + 0.5, Math.round(w) - 1, 10);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(texto, x, yy - 2);
    ctx.textAlign = 'left';
  },

  // Só no modo debug (F3): mostra onde cada inimigo nasce
  _desenharMarcadores: function (ctx) {
    ctx.font = '8px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(57,255,20,0.6)';
    for (const i of this.mapa.inimigos) {
      ctx.strokeRect(Math.round(i.x) - 5.5, Math.round(i.y) - 12.5, 11, 12);
      ctx.fillStyle = '#39ff14';
      ctx.fillText(i.letra, i.x, i.y + 8);
    }
    ctx.textAlign = 'left';
  },

  // Porta de correr (duas folhas) com moldura, lâmpada de status e console ao lado
  _desenharSaida: function (ctx) {
    const s = this.mapa.saida;
    if (!s) return;
    const p = this.portaProgresso, limpa = this.salaLimpa, VERDE = '#39ff14';
    const cor = limpa ? VERDE : this.cor;
    const pulso = 0.5 + 0.5 * Math.sin(this.tempo * 4);

    ctx.fillStyle = '#0d1424';                                            // moldura
    ctx.fillRect(s.x - 2, s.y - 2, s.l + 4, s.a + 2);
    ctx.fillStyle = '#22324f';
    ctx.fillRect(s.x - 2, s.y - 2, s.l + 4, 1); ctx.fillRect(s.x - 2, s.y - 2, 1, s.a + 2); ctx.fillRect(s.x + s.l + 1, s.y - 2, 1, s.a + 2);
    ctx.fillStyle = '#05070d';                                            // vão da porta
    ctx.fillRect(s.x, s.y, s.l, s.a);
    if (p > 0) {                                                          // luz verde por trás ao abrir
      ctx.fillStyle = 'rgba(190,255,190,' + (0.2 + 0.6 * p) + ')';
      ctx.fillRect(s.x + 2, s.y, s.l - 4, s.a);
    }

    const w = Math.round(8 * (1 - p));                                    // cada folha encolhe para o lado
    if (w > 0) {
      [[s.x, w], [s.x + s.l - w, w]].forEach(function (f) {
        ctx.fillStyle = '#16213a'; ctx.fillRect(f[0], s.y, f[1], s.a);
        ctx.fillStyle = '#22324f'; ctx.fillRect(f[0], s.y, f[1], 1);
        ctx.fillStyle = '#0a101d'; ctx.fillRect(f[0], s.y + 10, f[1], 1); ctx.fillRect(f[0], s.y + 21, f[1], 1);
        for (let i = 0; i < f[1]; i += 2) { ctx.fillStyle = (i % 4) ? '#05080f' : '#9a7416'; ctx.fillRect(f[0] + i, s.y + s.a - 3, 2, 3); }   // faixa de aviso
      });
      ctx.fillStyle = cor; ctx.globalAlpha = 0.8;
      ctx.fillRect(s.x + 7, s.y + 4, 1, 22);                              // fresta central iluminada
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = limpa ? 'rgba(57,255,20,' + (0.6 + 0.4 * pulso) + ')' : 'rgba(255,59,59,' + (0.5 + 0.5 * pulso) + ')';
    ctx.fillRect(s.x + 5, s.y - 5, 6, 2);                                 // lâmpada de status (vermelha/verde)

    ctx.drawImage(limpa ? this.sprites.console.liberado : this.sprites.console.trancado, s.x - 17, s.y + s.a - 16);   // console

    if (this.foco && this.foco.tipo === 'saida' && !this.portaAbrindo) {
      this._dica(ctx, limpa ? '[E] abrir terminal' : '[E] bloqueado', s.x - 4, s.y - 8);
    }
  },

  desenharDebug: function (ctx, fps, escala) {
    const j = this.jogador;
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(4, 56, 200, 78);
    ctx.fillStyle = '#39ff14';
    ctx.font = '8px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('sala ' + this.fase + '  inimigos ' + this.inimigos.length + '/' + this.totalInimigos + '  tiros ' + this.projeteis.length, 8, 66);
    ctx.fillText('FPS ' + fps + '  escala ' + escala.toFixed(2) + 'x', 8, 76);
    ctx.fillText('x ' + j.x.toFixed(1) + '  y ' + j.y.toFixed(1) + '  hp ' + j.hp + '/' + j.hpMax, 8, 86);
    ctx.fillText('vx ' + j.vx.toFixed(0) + '  vy ' + j.vy.toFixed(0) + '  chão ' + (j.noChao ? 'sim' : 'não'), 8, 96);
    ctx.fillText('câmera ' + Math.round(this.camera.x) + ',' + Math.round(this.camera.y), 8, 106);
    ctx.fillText('bloco ' + Math.floor((j.x + j.l / 2) / 16) + ',' + Math.floor((j.y + j.a / 2) / 16) + '  tiro em ' + Math.max(0, j.recarga).toFixed(2), 8, 116);
    ctx.fillText('[K] mata todos os inimigos (teste)', 8, 126);

    const cx = Math.round(this.camera.x), cy = Math.round(this.camera.y);
    ctx.strokeStyle = '#39ff14';
    ctx.strokeRect(Math.round(j.x) - cx + 0.5, Math.round(j.y) - cy + 0.5, j.l - 1, j.a - 1);
    ctx.strokeStyle = '#ff3b3b';
    for (const e of this.inimigos) ctx.strokeRect(Math.round(e.x) - cx + 0.5, Math.round(e.y) - cy + 0.5, e.l - 1, e.a - 1);
  },

  desenharPausa: function (ctx) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, LARGURA_JOGO, ALTURA_JOGO);
  }
};
