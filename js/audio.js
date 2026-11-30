/* =========================================================
   MÓDULO DE ÁUDIO (Web Audio API)
   Sons sintetizados diretamente pelo navegador via osciladores,
   sem necessidade de arquivos de áudio externos (.mp3/.wav).
   ---------------------------------------------------------
   Funções públicas:
     iniciarAudio()          — inicia/retoma o AudioContext
     alternarSom()           — liga/desliga tudo
     definirVolume(v)        — define volume global (0.0 a 1.0)
     tocarNota(...)          — toca uma nota sintetizada
     iniciarMusicaAmbiente(fase) — inicia loop de música por fase
     pararMusicaAmbiente()   — para o loop
     somClique / somAcerto / somErro / somPorta / somVitoria /
     somDerrota / somBip / somTerminal / somTransicao /
     somTiro / somAcertoInimigo / somInimigoMorre /
     somDanoJogador / somTiroRajada / somRecargaInicio /
     somRecargaFim / somTrocaArma
   ========================================================= */

let audioCtx = null;    // contexto de áudio (criado após 1º clique)
let somAtivo = true;    // estado do som (ligado/mudo)
let volumeGlobal = 0.6; // volume global: 0.0 (silêncio) a 1.0 (máximo)

// Nós de música ambiente: um oscilador de drone + um pad suave
let musicaOscs = [];    // array de osciladores em uso
let musicaGanhos = [];  // array de GainNodes da música
let musicaAtiva = false;

/* ----------------------------------------------------------
   1. INICIALIZAÇÃO DO CONTEXTO
   ---------------------------------------------------------- */

// Inicia ou retoma o AudioContext após o primeiro clique do usuário
// (navegadores exigem interação antes de tocar qualquer som)
function iniciarAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

/* ----------------------------------------------------------
   2. VOLUME GLOBAL
   ---------------------------------------------------------- */

// Define o volume global (0.0 a 1.0) e salva no localStorage
function definirVolume(v) {
  volumeGlobal = Math.max(0, Math.min(1, v));
  if (_musicaAudioEl) _musicaAudioEl.volume = volumeGlobal * 0.45;
  // Ajusta em tempo real os ganhos da música ambiente
  musicaGanhos.forEach(function (g) {
    if (audioCtx) {
      g.gain.setTargetAtTime((g._volAlvo || 0.03) * volumeGlobal, audioCtx.currentTime, 0.2);
    }
  });
  try { localStorage.setItem('enigma-volume', volumeGlobal.toFixed(2)); } catch (e) { /* sem storage: tudo bem */ }
  atualizarSlidersVolume();
}

// Carrega o volume salvo na última visita
function carregarVolumeSalvo() {
  let salvo = null;
  try { salvo = parseFloat(localStorage.getItem('enigma-volume')); } catch (e) { /* ignora */ }
  if (!isNaN(salvo) && salvo >= 0 && salvo <= 1) {
    volumeGlobal = salvo;
  }
  atualizarSlidersVolume();
}

// Sincroniza todos os sliders de volume na página
function atualizarSlidersVolume() {
  document.querySelectorAll('.slider-volume').forEach(function (sl) {
    sl.value = volumeGlobal;
  });
  document.querySelectorAll('.label-volume').forEach(function (el) {
    el.textContent = Math.round(volumeGlobal * 100) + '%';
  });
}

/* ----------------------------------------------------------
   3. NOTA SIMPLES
   ---------------------------------------------------------- */

// Toca uma nota: frequência em Hz, duração em segundos, tipo de onda e volume
// O volume passado aqui é multiplicado pelo volumeGlobal
function tocarNota(frequencia, duracao, tipo, volume, atraso) {
  if (!somAtivo || !audioCtx) return;

  const v = (volume || 0.2) * volumeGlobal;
  if (v <= 0) return;

  const inicio = audioCtx.currentTime + (atraso || 0);
  const oscilador = audioCtx.createOscillator();
  const ganho = audioCtx.createGain();

  oscilador.type = tipo || 'sine';
  oscilador.frequency.setValueAtTime(frequencia, inicio);

  // Volume decai suavemente até zero (evita cliques digitais)
  ganho.gain.setValueAtTime(v, inicio);
  ganho.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);

  oscilador.connect(ganho);
  ganho.connect(audioCtx.destination);

  oscilador.start(inicio);
  oscilador.stop(inicio + duracao);
}

/* ----------------------------------------------------------
   4. MÚSICA DE FUNDO DINÂMICA (3 TRILHAS SYNTHWAVE / CYBERPUNK)
   Alterna automaticamente conforme a progressão:
     - Trilha 1 (Fases 1–2): Synthwave investigativo
     - Trilha 2 (Fases 3–4): Cyberpunk tenso
     - Trilha 3 (Fase 5 / Boss): Clímax no Núcleo
   Opcional: se quiser usar arquivos .mp3/.ogg próprios, preencha
   os caminhos em MUSICA_ARQUIVOS (ex: 'assets/audio/trilha1.mp3').
   ---------------------------------------------------------- */
const MUSICA_ARQUIVOS = {
  1: '', // Trilha 1 (Fases 1-2)
  2: '', // Trilha 2 (Fases 3-4)
  3: ''  // Trilha 3 (Fase 5 / Boss)
};

const TRILHAS_SYNTH = {
  1: { // Fases 1–2: Synthwave atmosférico (Am)
    bpm: 105,
    baixo: [110, 110, 130.8, 110, 98, 98, 110, 130.8],
    arp:   [220, 261.6, 329.6, 392, 329.6, 261.6, 440, 329.6],
    corte: 520,
    vol:   0.045
  },
  2: { // Fases 3–4: Cyberpunk tenso (F#m)
    bpm: 124,
    baixo: [92.5, 92.5, 110, 92.5, 82.4, 82.4, 123.5, 110],
    arp:   [185, 220, 277.2, 329.6, 277.2, 220, 370, 277.2],
    corte: 740,
    vol:   0.05
  },
  3: { // Fase 5 / Boss: Clímax urgente (Em)
    bpm: 138,
    baixo: [82.4, 82.4, 98, 82.4, 123.5, 110, 98, 73.4],
    arp:   [164.8, 246.9, 329.6, 392, 493.9, 392, 329.6, 246.9],
    corte: 960,
    vol:   0.055
  }
};

let _musicaTimer = null;
let _musicaStep = 0;
let _musicaAudioEl = null;
let _musicaPausada = false;

function _trilhaDaFase(fase) {
  if (fase <= 2) return 1;
  if (fase <= 4) return 2;
  return 3;
}

// Inicia a música ambiente para a fase indicada (1 a 5)
function iniciarMusicaAmbiente(fase) {
  pararMusicaAmbiente();
  if (!somAtivo) return;
  _musicaPausada = false;

  const idTrilha = _trilhaDaFase(fase);
  const arquivo = MUSICA_ARQUIVOS[idTrilha];

  // Se houver arquivo .mp3/.ogg configurado, toca em loop
  if (arquivo) {
    _musicaAudioEl = new Audio(arquivo);
    _musicaAudioEl.loop = true;
    _musicaAudioEl.volume = volumeGlobal * 0.45;
    _musicaAudioEl.play().catch(function () { /* aguarda interação */ });
    musicaAtiva = true;
    return;
  }

  if (!audioCtx) return;
  const cfg = TRILHAS_SYNTH[idTrilha];
  musicaAtiva = true;
  _musicaStep = 0;

  // Drone de base suave
  const osc1 = audioCtx.createOscillator();
  const g1 = audioCtx.createGain();
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(cfg.baixo[0] / 2, audioCtx.currentTime);
  g1.gain.setValueAtTime(0, audioCtx.currentTime);
  g1.gain.linearRampToValueAtTime(cfg.vol * 0.55 * volumeGlobal, audioCtx.currentTime + 1.2);
  g1._volAlvo = cfg.vol * 0.55;
  osc1.connect(g1);
  g1.connect(audioCtx.destination);
  osc1.start();
  musicaOscs.push(osc1);
  musicaGanhos.push(g1);

  // Sequenciador Synthwave (baixo + arpejo filtrado)
  const passoMs = Math.round((60 / cfg.bpm / 2) * 1000);
  _musicaTimer = setInterval(function () {
    if (!somAtivo || !audioCtx || _musicaPausada || volumeGlobal <= 0) return;
    const t = audioCtx.currentTime;
    const i = _musicaStep % cfg.baixo.length;

    // Baixo pulsante (sawtooth com filtro passa-baixa)
    const oscB = audioCtx.createOscillator();
    const filt = audioCtx.createBiquadFilter();
    const gB = audioCtx.createGain();
    oscB.type = 'sawtooth';
    oscB.frequency.setValueAtTime(cfg.baixo[i], t);
    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(cfg.corte, t);
    gB.gain.setValueAtTime(cfg.vol * volumeGlobal, t);
    gB.gain.exponentialRampToValueAtTime(0.0001, t + passoMs / 1000 * 0.9);
    oscB.connect(filt); filt.connect(gB); gB.connect(audioCtx.destination);
    oscB.start(t); oscB.stop(t + passoMs / 1000);

    // Arpejo cyberpunk (a cada 2 passos ou todos na trilha 3)
    if (idTrilha === 3 || _musicaStep % 2 === 0) {
      const oscA = audioCtx.createOscillator();
      const gA = audioCtx.createGain();
      oscA.type = 'triangle';
      oscA.frequency.setValueAtTime(cfg.arp[i], t);
      gA.gain.setValueAtTime(cfg.vol * 0.5 * volumeGlobal, t);
      gA.gain.exponentialRampToValueAtTime(0.0001, t + passoMs / 1000 * 1.1);
      oscA.connect(gA); gA.connect(audioCtx.destination);
      oscA.start(t); oscA.stop(t + passoMs / 1000 * 1.15);
    }

    _musicaStep++;
  }, passoMs);
}

// Para toda a música ambiente
function pararMusicaAmbiente() {
  if (_musicaTimer) { clearInterval(_musicaTimer); _musicaTimer = null; }
  if (_musicaAudioEl) {
    try { _musicaAudioEl.pause(); _musicaAudioEl.currentTime = 0; } catch (e) { /* ignora */ }
    _musicaAudioEl = null;
  }
  if (!audioCtx) { musicaOscs = []; musicaGanhos = []; musicaAtiva = false; return; }
  musicaGanhos.forEach(function (g) {
    try { g.gain.setTargetAtTime(0, audioCtx.currentTime, 0.2); } catch (e) { /* já parado */ }
  });
  const oscs = musicaOscs.slice();
  setTimeout(function () {
    oscs.forEach(function (o) { try { o.stop(); } catch (e) { /* já parado */ } });
  }, 500);
  musicaOscs = [];
  musicaGanhos = [];
  musicaAtiva = false;
}

// Pausa/retoma a música sem perder o estado
function pausarMusicaAmbiente(parado) {
  _musicaPausada = parado;
  if (_musicaAudioEl) {
    if (parado) _musicaAudioEl.pause();
    else _musicaAudioEl.play().catch(function () {});
  }
  musicaGanhos.forEach(function (g) {
    if (!audioCtx) return;
    g.gain.setTargetAtTime(parado ? 0 : (g._volAlvo || 0.03) * volumeGlobal, audioCtx.currentTime, 0.25);
  });
}

/* ----------------------------------------------------------
   5. EFEITOS SONOROS
   ---------------------------------------------------------- */

function somClique() {
  tocarNota(650, 0.07, 'square', 0.06);
}

function somAcerto() {
  tocarNota(523,  0.15, 'triangle', 0.25, 0);
  tocarNota(659,  0.15, 'triangle', 0.22, 0.09);
  tocarNota(784,  0.15, 'triangle', 0.22, 0.18);
  tocarNota(1047, 0.35, 'triangle', 0.25, 0.27);
  _tocarRuido(0.05, 'highpass', 2600, 0.04, 0.27);
}

function somErro() {
  _tocarSweep(240, 140, 0.22, 'sawtooth', 0.16);
  _tocarSweep(170, 95, 0.35, 'square', 0.14, 0.18);
  _tocarRuido(0.14, 'bandpass', 600, 0.10, 0.02);
}

function somPorta() {
  tocarNota(90,   0.2,  'square', 0.25, 0);
  tocarNota(60,   0.3,  'square', 0.25, 0.15);
  tocarNota(784,  0.2,  'sine',   0.2,  0.5);
  tocarNota(988,  0.2,  'sine',   0.2,  0.6);
  tocarNota(1319, 0.5,  'sine',   0.2,  0.7);
}

function somVitoria() {
  const notas = [523, 659, 784, 1047, 784, 1047];
  notas.forEach(function (freq, i) {
    tocarNota(freq, 0.3, 'triangle', 0.25, i * 0.15);
  });
}

function somDerrota() {
  const notas = [392, 330, 262, 196];
  notas.forEach(function (freq, i) {
    tocarNota(freq, 0.45, 'sawtooth', 0.15, i * 0.3);
  });
}

function somBip() {
  tocarNota(1000, 0.06, 'square', 0.08);
}

// Som ao apertar E no terminal (beep eletrônico duplo)
function somTerminal() {
  tocarNota(880, 0.05, 'square', 0.07, 0);
  tocarNota(1100, 0.08, 'square', 0.07, 0.07);
}

// Som de whoosh ao entrar em nova sala
function somTransicao() {
  tocarNota(200, 0.6, 'sine', 0.12, 0);
  tocarNota(400, 0.4, 'sine', 0.08, 0.2);
  tocarNota(800, 0.3, 'sine', 0.05, 0.5);
}

// Som pneumático das portas da cutscene abrindo/fechando
function somCutscenePorta(abrindo) {
  if (abrindo) {
    tocarNota(85,  0.35, 'sawtooth', 0.10, 0);
    tocarNota(140, 0.40, 'triangle', 0.10, 0.08);
    tocarNota(520, 0.18, 'sine',     0.08, 0.32);
  } else {
    tocarNota(160, 0.28, 'triangle', 0.10, 0);
    tocarNota(75,  0.35, 'sawtooth', 0.12, 0.12);
  }
}

// Bip discreto de telemetria / digitação em cutscenes
function somLogTerminal() {
  tocarNota(1200, 0.025, 'square', 0.025);
}

/* ----------------------------------------------------------
   6. SOM / MUDO
   ---------------------------------------------------------- */

function alternarSom() {
  somAtivo = !somAtivo;
  iniciarAudio();
  if (somAtivo) {
    somClique();
    // Retoma a música se o jogo estiver ativo
    if (musicaAtiva || musicaOscs.length === 0) {
      // A fase atual é gerenciada pelo game.js; aqui apenas sinalizamos
      document.dispatchEvent(new CustomEvent('enigma:retomar-musica'));
    }
  } else {
    pararMusicaAmbiente();
  }
  atualizarBotoesSom();
}

function atualizarBotoesSom() {
  document.querySelectorAll('.btn-som').forEach(function (botao) {
    botao.textContent = somAtivo ? '🔊 Som' : '🔇 Mudo';
  });
}

/* ----------------------------------------------------------
   7. EFEITOS DE COMBATE & MOVIMENTAÇÃO (SINTETIZADOR PROCEDURAL)
   Combina osciladores com pitch drop + white noise filtrado
   ---------------------------------------------------------- */

// Gera um burst curto de ruído branco filtrado (peso metálico/percussivo)
function _tocarRuido(duracao, tipoFiltro, freqFiltro, volume, atraso) {
  if (!somAtivo || !audioCtx) return;
  const v = (volume || 0.1) * volumeGlobal;
  if (v <= 0) return;

  const inicio = audioCtx.currentTime + (atraso || 0);
  const tamanho = Math.max(1, Math.floor(audioCtx.sampleRate * duracao));
  const buffer = audioCtx.createBuffer(1, tamanho, audioCtx.sampleRate);
  const dados = buffer.getChannelData(0);
  for (let i = 0; i < tamanho; i++) dados[i] = Math.random() * 2 - 1;

  const fonte = audioCtx.createBufferSource();
  fonte.buffer = buffer;

  const filtro = audioCtx.createBiquadFilter();
  filtro.type = tipoFiltro || 'bandpass';
  filtro.frequency.setValueAtTime(freqFiltro || 1200, inicio);

  const ganho = audioCtx.createGain();
  ganho.gain.setValueAtTime(v, inicio);
  ganho.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);

  fonte.connect(filtro);
  filtro.connect(ganho);
  ganho.connect(audioCtx.destination);
  fonte.start(inicio);
  fonte.stop(inicio + duracao);
}

// Oscilador com queda rápida de frequência (pitch drop)
function _tocarSweep(freqIni, freqFim, duracao, tipo, volume, atraso) {
  if (!somAtivo || !audioCtx) return;
  const v = (volume || 0.15) * volumeGlobal;
  if (v <= 0) return;

  const inicio = audioCtx.currentTime + (atraso || 0);
  const osc = audioCtx.createOscillator();
  const ganho = audioCtx.createGain();
  osc.type = tipo || 'sawtooth';
  osc.frequency.setValueAtTime(Math.max(20, freqIni), inicio);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqFim), inicio + duracao);

  ganho.gain.setValueAtTime(v, inicio);
  ganho.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);

  osc.connect(ganho);
  ganho.connect(audioCtx.destination);
  osc.start(inicio);
  osc.stop(inicio + duracao);
}

// Pistola de Pulso (Slot 1)
function somTiro() {
  _tocarSweep(960, 210, 0.09, 'square', 0.08);
  _tocarSweep(480, 140, 0.07, 'sawtooth', 0.05, 0.01);
  _tocarRuido(0.045, 'highpass', 1800, 0.06);
}

// Escopeta / Rajada Dispersa (Slot 2)
function somTiroRajada() {
  _tocarSweep(260, 55, 0.16, 'sawtooth', 0.14);
  _tocarSweep(180, 45, 0.14, 'square', 0.09, 0.01);
  _tocarRuido(0.14, 'bandpass', 950, 0.16);
}

// Railgun / Feixe Laser (Slot 3)
function somTiroRailgun() {
  _tocarSweep(1900, 190, 0.24, 'sawtooth', 0.13);
  _tocarSweep(900, 90, 0.22, 'square', 0.08, 0.02);
  _tocarRuido(0.18, 'highpass', 2400, 0.11);
}

// Lançador PEM (Slot 4 - disparo e explosão elétrica)
function somDisparoPEM() {
  _tocarSweep(220, 65, 0.14, 'triangle', 0.14);
  _tocarRuido(0.09, 'lowpass', 700, 0.11);
}

function somExplosaoPEM() {
  _tocarSweep(160, 32, 0.34, 'sawtooth', 0.18);
  _tocarSweep(1100, 260, 0.22, 'square', 0.07, 0.03);
  _tocarRuido(0.28, 'lowpass', 1100, 0.20);
}

// Impacto metálico nos inimigos
function somAcertoInimigo() {
  _tocarSweep(420, 110, 0.06, 'sawtooth', 0.08);
  _tocarRuido(0.04, 'highpass', 2000, 0.07);
}

function somInimigoMorre() {
  _tocarSweep(280, 48, 0.26, 'sawtooth', 0.14);
  _tocarRuido(0.22, 'bandpass', 750, 0.15, 0.02);
}

function somDanoJogador() {
  _tocarSweep(190, 52, 0.25, 'sawtooth', 0.16);
  _tocarRuido(0.18, 'lowpass', 900, 0.14);
}

// Pulo e aterrissagem
function somPulo() {
  _tocarSweep(210, 460, 0.09, 'triangle', 0.07);
}

function somAterrissagem() {
  _tocarSweep(130, 55, 0.06, 'triangle', 0.06);
  _tocarRuido(0.04, 'lowpass', 500, 0.04);
}

function somRecargaInicio() {
  tocarNota(500, 0.05, 'square', 0.05);
  tocarNota(330, 0.07, 'square', 0.05, 0.08);
}

function somRecargaFim() {
  tocarNota(330, 0.05, 'square', 0.06);
  tocarNota(660, 0.09, 'square', 0.06, 0.07);
}

function somTrocaArma() {
  tocarNota(420, 0.05, 'triangle', 0.08);
  tocarNota(560, 0.06, 'triangle', 0.08, 0.05);
}
