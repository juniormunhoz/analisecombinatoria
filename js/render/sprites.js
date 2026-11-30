/* =========================================================
   render/sprites.js — Monta todos os quadros de animação
   ---------------------------------------------------------
   Roda UMA vez por cor de sala (o resultado fica em cache) e
   devolve canvases prontos para desenhar com drawImage:
   rápido e sem desenhar pixel por pixel a cada quadro.
   Cada sprite tem versão para a direita (d) e para a esquerda (e).
   ========================================================= */
const Sprites = {
  _cache: {},

  obter: function (corSala) {
    if (!this._cache[corSala]) this._cache[corSala] = this._montar(corSala);
    return this._cache[corSala];
  },

  _montar: function (corSala) {
    const P = PixelArt, pal = P.paleta(corSala);
    const branca = {};                                   // paleta "silhueta branca" para o flash de dano
    Object.keys(pal).concat(['E', 'e', 'F']).forEach(function (k) { branca[k] = '#ffffff'; });
    const lado = function (cv) { return { d: cv, e: P.espelhar(cv) }; };
    const S = {};

    // ---------- personagem: 14×16 ----------
    const J = ARTE.jogador;
    const corpo = P.criar(J.corpo, pal), corpoFlash = P.criar(J.corpo, branca);
    const pernasCv = function (m, p) { return P.criar(m, p); };
    const quadro = function (pernas, dy, flash) {
      return P.compor(14, 16, [[flash ? corpoFlash : corpo, 0, dy], [pernasCv(pernas, flash ? branca : pal), 0, 11]]);
    };
    const anim = { parado: [J.pernas.parado, J.pernas.parado], corre: J.pernas.corre, pulo: [J.pernas.pulo], queda: [J.pernas.queda] };
    S.jogador = {};
    Object.keys(anim).forEach(function (nome) {
      S.jogador[nome] = anim[nome].map(function (pernas, i) {
        const dy = (nome === 'parado' && i === 1) ? 1 : 0;      // respiração: sobe e desce 1 px
        return { normal: lado(quadro(pernas, dy, false)), flash: lado(quadro(pernas, dy, true)) };
      });
    });

    // ---------- armas ----------
    S.armas = {};
    Object.keys(ARTE.armas).forEach(function (id) {
      S.armas[id] = lado(P.criar(ARTE.armas[id], pal));
    });
    S.armaIcone = {};                                    // ícones para o painel do Arsenal (sem espelhar)
    ['pulso', 'rajada', 'railgun', 'pem'].forEach(function (id) { S.armaIcone[id] = S.armas[id].d; });

    // ---------- projéteis ----------
    S.proj = { pulso: lado(P.criar(ARTE.projeteis.pulso, pal)), rajada: lado(P.criar(ARTE.projeteis.rajada, pal)) };

    // ---------- inimigos ----------
    const cores = {};
    Object.keys(CFG_INIMIGO).forEach(function (t) { cores[t] = CFG_INIMIGO[t].cor; });
    const paletaDe = function (cor, flash) {
      if (flash) return branca;
      const p = Object.assign({}, pal);
      p.E = cor; p.e = P.escurecer(cor, 0.55); p.F = P.clarear(cor, 0.55);
      return p;
    };
    const sim = function (def, cor, flash) { return P.criar(P.simetrico(def.metade), paletaDe(cor, flash)); };
    const comPernas = function (def, i, cor, flash) {
      const p = paletaDe(cor, flash), h = def.corpo.length;
      return P.compor(def.corpo[0].length, h + def.pernas[i].length, [[P.criar(def.corpo, p), 0, 0], [P.criar(def.pernas[i], p), 0, h]]);
    };
    S.ini = {};
    [false, true].forEach(function (flash) {
      const k = flash ? 'flash' : 'normal';
      const set = function (nome, valor) { (S.ini[nome] = S.ini[nome] || {})[k] = valor; };
      set('drone', sim(ARTE.inimigos.drone, cores.drone, flash));
      set('sentinela', [0, 1].map(function (i) { return lado(comPernas(ARTE.inimigos.sentinela, i, cores.sentinela, flash)); }));
      set('guarda', [0, 1].map(function (i) { return lado(comPernas(ARTE.inimigos.guarda, i, cores.guarda, flash)); }));
      set('torreta', { base: sim(ARTE.inimigos.torreta.base, cores.torreta, flash), cano: lado(P.criar(ARTE.inimigos.torreta.cano, paletaDe(cores.torreta, flash))) });
      set('glitch', sim(ARTE.inimigos.glitch, cores.glitch, flash));
      set('saltador', { chao: sim(ARTE.inimigos.saltador.chao, cores.saltador, flash), agachado: sim(ARTE.inimigos.saltador.agachado, cores.saltador, flash), ar: sim(ARTE.inimigos.saltador.ar, cores.saltador, flash) });
      set('chefe', { f1: sim(ARTE.inimigos.chefe, '#00e5ff', flash), f2: sim(ARTE.inimigos.chefe, '#ff3b3b', flash) });
    });
    // sentinela em ALERTA: o visor fica vermelho
    S.ini.sentinelaAlerta = [0, 1].map(function (i) { return lado(comPernas(ARTE.inimigos.sentinela, i, '#ff3b3b', false)); });

    // ---------- objetos ----------
    S.terminal = { novo: P.criar(ARTE.props.terminal, pal) };
    const palLido = Object.assign({}, pal, { A: '#39ff14', a: '#1f8a10', B: '#b6ffa6' });
    S.terminal.lido = P.criar(ARTE.props.terminal, palLido);
    // console ao lado da porta: vermelho = trancado, verde = liberado
    S.console = {
      trancado: P.criar(ARTE.props.terminal, Object.assign({}, pal, { A: '#ff3b3b', a: '#8a1a24', B: '#ff9a9a' })),
      liberado: P.criar(ARTE.props.terminal, palLido)
    };
    return S;
  }
};
