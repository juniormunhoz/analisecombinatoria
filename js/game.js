/* =========================================================
   OPERAÇÃO ENIGMA: A FUGA DO LABORATÓRIO QUÂNTICO
   game.js — Estado da partida, HUD, desafios e progressão
   ---------------------------------------------------------
   Os outros arquivos (carregados antes no index.html):
     config.js ........ constantes
     data/ ............ questions.js (banco) e rooms.js (salas)
     audio.js ......... sons (Web Audio)
     engine/ .......... input.js, loop.js, tela.js, mundo.js
     ui/gabarito.js ... modal do banco de questões
   ========================================================= */

/* =========================================================
   3. VARIÁVEIS DE ESTADO DA PARTIDA
   ========================================================= */
let faseAtual = 1;              // fase em que o jogador está (1 a 5)
let acertosFase = 0;            // acertos na fase atual
let acertosTotais = 0;          // acertos somados de todas as fases (meta: 12)
let vidas = VIDAS_INICIAIS;     // vidas restantes (5 a 0)
let tempoRestante = TEMPO_INICIAL; // cronômetro regressivo em segundos
let questoesUsadas = [];        // guarda os IDs das questões já jogadas na partida
let questaoAtual = null;        // questão aberta no momento
let questaoRespondida = false;  // impede cliques múltiplos na mesma questão
let ultimaRespostaCerta = false;// lembra se a última resposta foi certa
let botaoDesafioAtual = null;   // guarda o elemento <button> do objeto de desafio clicado
let intervaloCronometro = null; // referência do setInterval do relógio
let jogoAtivo = false;          // true enquanto a partida está em andamento
let emTransicao = false;        // true durante a animação de troca de sala
let pausado = false;           // true enquanto o jogo está pausado (Esc / P)
let modoDebug = false;         // F3 mostra FPS e posição


/* =========================================================
   5. FUNÇÕES UTILITÁRIAS
   ========================================================= */

// Formata segundos em texto "mm:ss" (ex: 125 -> "02:05")
function formatarTempo(segundos) {
  const minutos = Math.floor(segundos / 60);
  const resto = segundos % 60;
  return String(minutos).padStart(2, '0') + ':' + String(resto).padStart(2, '0');
}

// Embaralha alternativas usando o algoritmo Fisher-Yates
function embaralhar(lista) {
  const copia = lista.slice();
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = copia[i];
    copia[i] = copia[j];
    copia[j] = temp;
  }
  return copia;
}

// Sorteia questão da fase que ainda NÃO foi usada na partida
function sortearQuestao(fase) {
  let disponiveis = QUESTOES.filter(function (q) {
    return q.fase === fase && !questoesUsadas.includes(q.id);
  });

  // Se por acaso acabarem as inéditas, libera as da fase novamente
  if (disponiveis.length === 0) {
    questoesUsadas = questoesUsadas.filter(function (id) {
      return Math.floor(id / 100) !== fase;
    });
    disponiveis = QUESTOES.filter(function (q) {
      return q.fase === fase;
    });
  }

  const indice = Math.floor(Math.random() * disponiveis.length);
  const sorteada = disponiveis[indice];
  questoesUsadas.push(sorteada.id);
  return sorteada;
}

// Reinicia uma animação CSS no elemento
function reiniciarAnimacao(elemento, classe) {
  elemento.classList.remove(classe);
  void elemento.offsetWidth;
  elemento.classList.add(classe);
}


/* =========================================================
   6. TELAS, MODAIS E HUD
   ========================================================= */

function mostrarTela(idTela) {
  document.querySelectorAll('.tela').forEach(function (tela) {
    tela.classList.remove('ativa');
  });
  document.getElementById(idTela).classList.add('ativa');
}

function abrirModal(idModal) {
  document.getElementById(idModal).classList.add('aberto');
}

function fecharModal(idModal) {
  document.getElementById(idModal).classList.remove('aberto');
}

function atualizarHUD() {
  document.getElementById('hud-fase').textContent = faseAtual + '/' + TOTAL_FASES;
  document.getElementById('hud-acertos-fase').textContent = acertosFase + '/' + ACERTOS_POR_FASE[faseAtual - 1];
  document.getElementById('hud-acertos-totais').textContent = acertosTotais + '/' + TOTAL_ACERTOS;

  let coracoes = '';
  for (let i = 0; i < VIDAS_INICIAIS; i++) {
    coracoes += (i < vidas) ? '❤️' : '🖤';
  }
  document.getElementById('hud-vidas').textContent = coracoes;

  atualizarCronometro();
}

function atualizarCronometro() {
  const elemento = document.getElementById('hud-tempo');
  elemento.textContent = formatarTempo(tempoRestante);
  elemento.classList.toggle('tempo-critico', tempoRestante <= 60);
}

let _balaoTimer = null;
function mostrarMensagem(texto) {
  const caixa = document.getElementById('mensagem-sala');
  const balao = document.getElementById('balao-narrativa');
  if (!caixa) return;
  caixa.textContent = texto;
  if (balao) {
    balao.classList.add('visivel');
    clearTimeout(_balaoTimer);
    _balaoTimer = setTimeout(function () {
      balao.classList.remove('visivel');
    }, 6500);
  }
}


/* =========================================================
   7. SALA (desenhada em CANVAS)
   Antes: botões clicáveis. Agora: um mundo 2D com personagem.
   Cada sala tem o seu mapa em data/mapas.js. As pistas de rooms.js
   aparecem nos terminais (marcador T) espalhados pelo mapa.
   ========================================================= */

function carregarSala() {
  const sala = SALAS[faseAtual - 1];
  botaoDesafioAtual = null;

  document.getElementById('tela-jogo').className = 'tela ativa fase-' + faseAtual;
  document.getElementById('sala-nivel').textContent = 'Fase ' + faseAtual + ' • ' + sala.nivel + ' • ' + sala.tema;
  document.getElementById('sala-nome').textContent = sala.nome;

  atualizarCadeados();
  // Avisa quando uma arma nova é liberada nesta sala
  const nova = ARMAS.filter(function (a) { return a.desbloqueio === faseAtual && faseAtual > 1; })[0];
  mostrarMensagem(sala.descricao + (nova ? '\n🔓 Nova arma: ' + nova.nome + ' (tecla ' + (ARMAS.indexOf(nova) + 1) + ')' : ''));
  assinaturaHUD = '';
  assinaturaArsenal = '';
  Mundo.carregar(faseAtual);   // monta o mapa da sala no canvas (usa a cor --cor-fase)
  Tela.ajustar();              // o título acabou de mudar: recalcula o tamanho do canvas
  iniciarMusicaAmbiente(faseAtual);

  reiniciarAnimacao(document.getElementById('sala'), 'animar-entrada');
}

function atualizarCadeados() {
  const necessarios = ACERTOS_POR_FASE[faseAtual - 1];
  let html = '';
  for (let i = 0; i < necessarios; i++) {
    html += (i < acertosFase) ? '<span class="cadeado aberto">🔓</span>' : '<span class="cadeado">🔒</span>';
  }
  document.getElementById('cadeados').innerHTML = html;
}


/* =========================================================
   8. DESAFIOS (QUESTÕES E RESOLUÇÃO)
   ========================================================= */

// O módulo do terminal muda a cada código (usa os nomes dos "desafios" de rooms.js)
function objetoDoTerminal() {
  const modulos = SALAS[faseAtual - 1].objetos.filter(function (o) { return o.tipo === 'desafio'; });
  return modulos[Math.min(acertosFase, modulos.length - 1)] || { icone: '🖥️', nome: 'Terminal de acesso' };
}

// Chamado quando o jogador aperta E no terminal (com a sala limpa)
function abrirTerminal() {
  if (!jogoAtivo || emTransicao) return;
  abrirDesafio(objetoDoTerminal());
}

function abrirDesafio(objeto) {
  if (questaoAtual === null) {
    questaoAtual = sortearQuestao(faseAtual);
    exibirQuestao(questaoAtual, objeto);
  }
  abrirModal('modal-questao');
}

function exibirQuestao(questao, objeto) {
  questaoRespondida = false;

  document.getElementById('questao-origem').textContent = '🖥️ Terminal de acesso • ' + objeto.icone + ' ' + objeto.nome + ' — código ' + (acertosFase + 1) + ' de ' + ACERTOS_POR_FASE[faseAtual - 1];
  document.getElementById('questao-tema').textContent = questao.tema;
  document.getElementById('questao-enunciado').textContent = questao.enunciado;

  const container = document.getElementById('questao-alternativas');
  container.innerHTML = '';
  const letras = ['A', 'B', 'C', 'D'];

  embaralhar(questao.alternativas).forEach(function (alternativa, i) {
    const botao = document.createElement('button');
    botao.className = 'alternativa';
    botao.textContent = letras[i] + ') ' + alternativa;
    botao.dataset.valor = alternativa;
    botao.addEventListener('click', function () {
      responder(botao);
    });
    container.appendChild(botao);
  });

  document.getElementById('questao-feedback').classList.add('oculto');
  document.getElementById('btn-continuar').classList.add('oculto');
  document.getElementById('btn-fechar-questao').classList.remove('oculto');
}

function responder(botaoEscolhido) {
  if (questaoRespondida || !jogoAtivo) return;
  questaoRespondida = true;

  const acertou = botaoEscolhido.dataset.valor === questaoAtual.respostaCorreta;
  ultimaRespostaCerta = acertou;

  document.querySelectorAll('.alternativa').forEach(function (botao) {
    botao.disabled = true;
    if (botao.dataset.valor === questaoAtual.respostaCorreta) {
      botao.classList.add('correta');
    }
  });

  const feedback = document.getElementById('questao-feedback');
  let titulo = '';

  if (acertou) {
    acertosFase++;
    acertosTotais++;

    // Marca o objeto físico da sala como RESOLVIDO
    if (botaoDesafioAtual) {
      botaoDesafioAtual.classList.add('resolvido');
    }

    somAcerto();
    feedback.className = 'feedback sucesso';
    titulo = '✅ CÓDIGO ACEITO! Uma trava da porta foi liberada.';
  } else {
    vidas--;
    botaoEscolhido.classList.add('errada');
    somErro();
    reiniciarAnimacao(document.getElementById('caixa-questao'), 'glitch');   // tremida com troca de cor
    feedback.className = 'feedback erro';
    titulo = '❌ CÓDIGO INVÁLIDO! Você perdeu 1 vida. Veja a resolução:';
  }

  feedback.innerHTML =
    '<strong>' + titulo + '</strong>' +
    '<p class="resolucao">📐 ' + questaoAtual.resolucao + '</p>';

  const botaoContinuar = document.getElementById('btn-continuar');
  if (vidas <= 0) {
    botaoContinuar.textContent = 'Ver resultado ➜';
  } else if (acertosFase >= ACERTOS_POR_FASE[faseAtual - 1]) {
    botaoContinuar.textContent = '🚪 Abrir a porta';
  } else {
    botaoContinuar.textContent = 'Continuar ➜';
  }

  botaoContinuar.classList.remove('oculto');
  document.getElementById('btn-fechar-questao').classList.add('oculto');

  atualizarHUD();
  atualizarCadeados();
}

function continuarAposResposta() {
  if (!questaoRespondida || emTransicao) return;   // evita duplo clique / Enter repetido
  questaoRespondida = false;
  somClique();

  const faltam = ACERTOS_POR_FASE[faseAtual - 1] - acertosFase;

  // 1) Zerou as vidas -> Derrota
  if (vidas <= 0) {
    fecharModal('modal-questao');
    questaoAtual = null;
    fimDeJogo(false, 'vidas');
    return;
  }

  // 2) Completou os códigos da sala -> a porta abre
  if (faltam <= 0) {
    fecharModal('modal-questao');
    questaoAtual = null;
    destrancarPorta();
    return;
  }

  // 3) Ainda faltam códigos: o terminal já mostra a próxima questão (o painel continua aberto)
  mostrarMensagem(ultimaRespostaCerta
    ? '🔓 Trava liberada! Faltam ' + faltam + ' código(s).'
    : '⚠️ Código inválido! O terminal gerou um novo desafio. Faltam ' + faltam + ' código(s).');
  questaoAtual = sortearQuestao(faseAtual);
  exibirQuestao(questaoAtual, objetoDoTerminal());
}


/* =========================================================
   9. PROGRESSÃO: CUTSCENES, PORTAS, VITÓRIA E DERROTA
   ========================================================= */

let _cutsceneTimers = [];
let _cutsceneInterval = null;
let _cutsceneRelogio = null;
let _cutsceneMeio = null;
let _cutsceneFim = null;
let _cutsceneAtiva = false;
let _cutsceneFalas = [];
let _cutsceneFalaIdx = 0;
let _cutsceneDigitando = false;

function encerrarCutscene() {
  _cutsceneTimers.forEach(clearTimeout);
  _cutsceneTimers = [];
  if (_cutsceneInterval) { clearInterval(_cutsceneInterval); _cutsceneInterval = null; }
  if (_cutsceneRelogio) { clearInterval(_cutsceneRelogio); _cutsceneRelogio = null; }
  _cutsceneMeio = null;
  _cutsceneFim = null;
  _cutsceneAtiva = false;
  _cutsceneFalas = [];
  _cutsceneFalaIdx = 0;
  _cutsceneDigitando = false;
  const el = document.getElementById('cutscene');
  if (el) {
    el.className = 'cutscene';
    el.setAttribute('aria-hidden', 'true');
  }
}

// Aborta toda a transmissão imediatamente (ESC / botão)
function abortarCutscene() {
  if (!_cutsceneAtiva) return;
  const meio = _cutsceneMeio;
  const fim = _cutsceneFim;
  encerrarCutscene();
  somClique();
  if (meio) meio();
  if (fim) fim();
}

// Digita uma fala específica na legenda inferior
function _digitarFalaAtual() {
  if (_cutsceneInterval) { clearInterval(_cutsceneInterval); _cutsceneInterval = null; }
  const logEl = document.getElementById('cutscene-log');
  const texto = _cutsceneFalas[_cutsceneFalaIdx] || '';
  logEl.textContent = '';
  _cutsceneDigitando = true;
  let i = 0;
  _cutsceneInterval = setInterval(function () {
    if (i < texto.length) {
      logEl.textContent += texto.charAt(i);
      if (i % 4 === 0) somLogTerminal();
      i++;
    } else {
      clearInterval(_cutsceneInterval);
      _cutsceneInterval = null;
      _cutsceneDigitando = false;
    }
  }, 24);
}

// Avança para a próxima fala ou completa a fala atual (clique / Espaço / Enter)
function avancarCutscene() {
  if (!_cutsceneAtiva) return;
  const el = document.getElementById('cutscene');
  if (!el.classList.contains('mostra-texto')) return;

  if (_cutsceneDigitando) {
    if (_cutsceneInterval) { clearInterval(_cutsceneInterval); _cutsceneInterval = null; }
    document.getElementById('cutscene-log').textContent = _cutsceneFalas[_cutsceneFalaIdx] || '';
    _cutsceneDigitando = false;
    return;
  }

  somClique();
  _cutsceneFalaIdx++;
  if (_cutsceneFalaIdx < _cutsceneFalas.length) {
    _digitarFalaAtual();
    return;
  }

  // Última fala concluída: abre as portas e encerra
  el.classList.remove('mostra-texto');
  el.classList.remove('fechada');
  el.classList.add('aberta');
  somCutscenePorta(true);

  _cutsceneTimers.push(setTimeout(function () {
    const fim = _cutsceneFim;
    encerrarCutscene();
    if (fim) fim();
  }, 600));
}

function _atualizarRelogioCorrompido() {
  const el = document.getElementById('cutscene-relogio');
  if (!el) return;
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  const gl = Math.random() < 0.2 ? '██' : ss;
  el.textContent = '20██-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') + ' // ' + hh + ':' + mm + ':' + gl;
}

// Executa uma cutscene modular no estilo câmera Outlast / SOMA
function executarCutscene(opcoes) {
  encerrarCutscene();
  _cutsceneAtiva = true;
  _cutsceneMeio = opcoes.aoMeio || null;
  _cutsceneFim = opcoes.aoFim || null;
  _cutsceneFalas = (opcoes.falas && opcoes.falas.length) ? opcoes.falas.slice() : [opcoes.log || ''];
  _cutsceneFalaIdx = 0;

  const el = document.getElementById('cutscene');
  const extraEl = document.getElementById('cutscene-extra');

  document.getElementById('cutscene-cam').textContent = opcoes.camera || 'CAM-01';
  document.getElementById('cutscene-tag').textContent = opcoes.tag || '';
  document.getElementById('cutscene-titulo').textContent = opcoes.titulo || '';
  document.getElementById('cutscene-subtitulo').textContent = opcoes.subtitulo || '';
  document.getElementById('cutscene-log').textContent = '';

  if (opcoes.extra) {
    extraEl.textContent = opcoes.extra;
    extraEl.classList.remove('oculto');
  } else {
    extraEl.textContent = '';
    extraEl.classList.add('oculto');
  }

  el.className = 'cutscene ativa ' + (opcoes.classeFase || 'fase-1') + (opcoes.tensao ? ' tensao' : '');
  el.setAttribute('aria-hidden', 'false');
  void el.offsetWidth;

  _atualizarRelogioCorrompido();
  _cutsceneRelogio = setInterval(_atualizarRelogioCorrompido, 500);

  // 1) Portas fecham
  el.classList.add('fechada');
  somCutscenePorta(false);

  // 2) No meio (portas já fechadas): troca a sala e inicia a primeira fala
  _cutsceneTimers.push(setTimeout(function () {
    if (!_cutsceneAtiva) return;
    if (_cutsceneMeio) { _cutsceneMeio(); _cutsceneMeio = null; }
    el.classList.add('mostra-texto');
    _digitarFalaAtual();
  }, 500));
}

function destrancarPorta() {
  emTransicao = true;
  somPorta();

  Mundo.abrirPorta();      // animação da porta abrindo dentro do canvas
  mostrarMensagem('✅ ACESSO LIBERADO! A porta pneumática se abre com um chiado...');

  setTimeout(function () {
    if (!jogoAtivo) return;

    if (faseAtual === TOTAL_FASES) {
      const cenaFinal = CUTSCENES.final;
      executarCutscene({
        classeFase: 'fase-5',
        camera: cenaFinal.camera,
        tag: cenaFinal.tag,
        titulo: cenaFinal.titulo,
        subtitulo: cenaFinal.subtitulo,
        falas: cenaFinal.falas,
        tensao: cenaFinal.tensao,
        aoFim: function () {
          if (jogoAtivo) fimDeJogo(true);
        }
      });
      return;
    }

    const proximaFase = faseAtual + 1;
    const cena = CUTSCENES.transicoes[faseAtual - 1] || {};
    const novaArma = ARMAS.filter(function (a) { return a.desbloqueio === proximaFase; })[0];

    somTransicao();
    executarCutscene({
      classeFase: 'fase-' + proximaFase,
      camera: cena.camera || ('CAM-0' + proximaFase),
      tag: cena.tag || ('SETOR 0' + faseAtual + ' DESBLOQUEADO'),
      titulo: cena.titulo || ('ACESSANDO SETOR 0' + proximaFase),
      subtitulo: cena.subtitulo || SALAS[proximaFase - 1].nome,
      falas: cena.falas,
      tensao: cena.tensao,
      extra: novaArma ? '🔓 NOVO EQUIPAMENTO LIBERADO: ' + novaArma.icone + ' ' + novaArma.nome : '',
      aoMeio: function () {
        if (!jogoAtivo) return;
        faseAtual = proximaFase;
        acertosFase = 0;
        carregarSala();
        atualizarHUD();
      },
      aoFim: function () {
        if (!jogoAtivo) return;
        emTransicao = false;
      }
    });
  }, 1200);
}

function estatisticasDeCombate() {
  const s = Mundo.stats;
  const precisao = s.disparos > 0 ? Math.round(100 * s.acertos / s.disparos) + '%' : '—';
  return [
    ['👾 Inimigos derrotados', s.inimigos],
    ['🎯 Precisão dos tiros', precisao],
    ['💀 Integridade zerada', s.mortes + (s.mortes === 1 ? ' vez' : ' vezes')]
  ];
}

function fimDeJogo(vitoria, motivo) {
  jogoAtivo = false;
  emTransicao = false;
  Loop.parar();
  clearInterval(intervaloCronometro);
  pararMusicaAmbiente();
  fecharModal('modal-questao');
  fecharModal('modal-pausa');
  encerrarCutscene();

  const tempoGasto = formatarTempo(TEMPO_INICIAL - tempoRestante);
  const erros = VIDAS_INICIAIS - vidas;

  if (vitoria) {
    somVitoria();
    montarEstatisticas('estatisticas-vitoria', [
      ['🚪 Fases Concluídas', TOTAL_FASES + '/' + TOTAL_FASES],
      ['✅ Acertos', acertosTotais + '/' + TOTAL_ACERTOS],
      ['❌ Total de Erros', erros],
      ['⏱️ Tempo Total de Fuga', tempoGasto],
      ['🫁 Oxigênio restante', formatarTempo(tempoRestante)],
      ['❤️ Vidas restantes', vidas]
    ].concat(estatisticasDeCombate()));
    mostrarTela('tela-vitoria');
  } else {
    somDerrota();
    const codigoMotivo = (motivo === 'tempo')
      ? '⚠ MOTIVO: TEMPO ESGOTADO (OXIGÊNIO 00:00)'
      : '⚠ MOTIVO: LIMITE DE ERROS ATINGIDO (0 VIDAS)';
    const textoMotivo = (motivo === 'tempo')
      ? 'O suprimento de oxigênio chegou a zero! As câmaras de contenção selaram o complexo.'
      : 'Você atingiu o limite máximo de 5 erros! O sistema de segurança bloqueou o laboratório definitivamente.';
    document.getElementById('derrota-codigo-motivo').textContent = codigoMotivo;
    document.getElementById('motivo-derrota').textContent = textoMotivo;
    montarEstatisticas('estatisticas-derrota', [
      ['🚪 Setor alcançado', faseAtual + '/' + TOTAL_FASES + ' — ' + SALAS[faseAtual - 1].nome],
      ['✅ Códigos resolvidos', acertosTotais + '/' + TOTAL_ACERTOS],
      ['⏱️ Tempo gasto', tempoGasto],
      ['❌ Erros cometidos', erros]
    ].concat(estatisticasDeCombate()));
    mostrarTela('tela-derrota');
  }
}

function montarEstatisticas(idLista, linhas) {
  let html = '';
  linhas.forEach(function (linha) {
    html += '<li><span>' + linha[0] + '</span><strong>' + linha[1] + '</strong></li>';
  });
  document.getElementById(idLista).innerHTML = html;
}

function iniciarPartida(faseInicial) {
  iniciarAudio();
  somClique();

  const faseAlvo = (typeof faseInicial === 'number' && faseInicial >= 1 && faseInicial <= TOTAL_FASES) ? faseInicial : 1;
  faseAtual = faseAlvo;
  acertosFase = 0;
  acertosTotais = 0;
  for (let i = 0; i < faseAlvo - 1; i++) acertosTotais += ACERTOS_POR_FASE[i];
  vidas = VIDAS_INICIAIS;
  tempoRestante = TEMPO_INICIAL;
  questoesUsadas = [];
  questaoAtual = null;
  questaoRespondida = false;
  botaoDesafioAtual = null;
  jogoAtivo = true;
  emTransicao = false;
  pausado = false;
  // No Modo Dev, já equipa a arma mais recente liberada naquela fase
  let melhorArma = 0;
  ARMAS.forEach(function (a, idx) { if (faseAlvo >= a.desbloqueio) melhorArma = idx; });
  Mundo.armaSel = melhorArma;
  Mundo.zerarStats();
  fecharModal('modal-pausa');
  fecharModal('modal-dev');

  mostrarTela('tela-jogo');
  Tela.iniciar();          // precisa rodar com a tela do jogo já visível
  carregarSala();
  atualizarHUD();
  iniciarCronometro();
  Loop.iniciar(atualizarJogo, desenharJogo);

  if (faseAlvo === 1) {
    // Cutscene de abertura modular (Outlast / SOMA)
    emTransicao = true;
    const intro = CUTSCENES.intro;
    executarCutscene({
      classeFase: 'fase-1',
      camera: intro.camera,
      tag: intro.tag,
      titulo: intro.titulo,
      subtitulo: intro.subtitulo,
      falas: intro.falas,
      tensao: intro.tensao,
      aoFim: function () {
        if (jogoAtivo) emTransicao = false;
      }
    });
  }
}


/* =========================================================
   10. CRONÔMETRO
   Pausa automaticamente quando 'emTransicao' ou 'pausado' for true.
   ========================================================= */
function iniciarCronometro() {
  clearInterval(intervaloCronometro);
  intervaloCronometro = setInterval(function () {
    // Não desconta tempo enquanto o jogador assiste à transição da porta
    if (emTransicao || pausado) return;

    tempoRestante--;
    atualizarCronometro();

    if (tempoRestante > 0 && tempoRestante <= 10) {
      somBip();
    }

    if (tempoRestante <= 0) {
      fimDeJogo(false, 'tempo');
    }
  }, 1000);
}


/* =========================================================
   LOOP DO JOGO (Etapa 1)
   atualizarJogo  → lógica, chamada 60x por segundo (dt fixo)
   desenharJogo   → desenho, chamada a cada quadro do monitor
   ========================================================= */
// HUD flutuante sobre o canvas: integridade, inimigos, terminais e módulos.
let assinaturaHUD = '';
function atualizarHUDCombate() {
  const j = Mundo.jogador;
  if (!j || !Mundo.mapa) return;
  const total = Mundo.totalInimigos, vivos = Mundo.inimigos.length;
  const pistasLidas = Mundo.lidas ? Mundo.lidas.size : 0;
  const totalPistas = Mundo.mapa.terminais ? Mundo.mapa.terminais.length : 0;
  const modulos = ARMAS.filter(function (a) { return faseAtual >= a.desbloqueio; }).length;
  const assinatura = [j.hp, j.hpMax, vivos, total, Mundo.salaLimpa, pistasLidas, totalPistas, modulos].join('|');
  if (assinatura === assinaturaHUD) return;
  assinaturaHUD = assinatura;

  let blocos = '';
  for (let i = 0; i < j.hpMax; i++) blocos += '<span class="hp-seg' + (i < j.hp ? ' cheio' : '') + '"></span>';
  const hp = document.getElementById('hud-hp');
  hp.innerHTML = blocos;
  hp.classList.toggle('hp-baixo', j.hp > 0 && j.hp <= 2);

  const el = document.getElementById('hud-inimigos');
  el.classList.toggle('limpa', total > 0 && Mundo.salaLimpa);
  el.textContent = total === 0 ? '—' : (Mundo.salaLimpa ? '✔ limpa' : vivos + '/' + total);

  const elTerm = document.getElementById('hud-terminais-progresso');
  if (elTerm) elTerm.textContent = pistasLidas + '/' + totalPistas;

  const elItens = document.getElementById('hud-itens-resumo');
  if (elItens) elItens.textContent = modulos + '/' + SLOTS_ARSENAL + ' armas';
}

// Ícone da arma em pixel art (cria o PNG uma vez por arma e por cor de sala)
const iconesArsenal = {};
function iconeDaArma(arma) {
  const chave = arma.id + Mundo.cor;
  if (iconesArsenal[chave] === undefined) {
    const cv = Mundo.sprites && Mundo.sprites.armaIcone[arma.id];
    iconesArsenal[chave] = (cv && typeof cv.toDataURL === 'function') ? cv.toDataURL() : '';
  }
  return iconesArsenal[chave]
    ? '<img class="slot-icone-img" alt="' + arma.nome + '" src="' + iconesArsenal[chave] + '">'
    : '<span class="slot-icone">' + arma.icone + '</span>';
}

// Painel lateral do Arsenal: mostra as armas, a munição e a recarga.
// Só mexe no HTML quando algo muda (não a cada quadro).
let assinaturaArsenal = '';
function atualizarArsenal() {
  const j = Mundo.jogador;
  if (!j) return;
  const A = ARMAS[j.arma];
  const prog = j.recarregando > 0 ? Math.round((1 - j.recarregando / A.recarga) * 20) : -1;
  const assinatura = [j.arma, j.municao.join(','), prog, faseAtual].join('|');
  if (assinatura === assinaturaArsenal) return;
  assinaturaArsenal = assinatura;

  let html = '';
  for (let i = 0; i < SLOTS_ARSENAL; i++) {
    const arma = ARMAS[i];
    const tecla = '<span class="slot-tecla">' + (i + 1) + '</span>';
    if (!arma) {
      html += '<div class="slot bloqueada" title="Em breve">' + tecla + '<span class="slot-icone">🔒</span><span class="slot-municao">em breve</span></div>';
    } else if (faseAtual < arma.desbloqueio) {
      html += '<div class="slot bloqueada" title="Libera na sala ' + arma.desbloqueio + '">' + tecla + '<span class="slot-icone">🔒</span><span class="slot-municao">sala ' + arma.desbloqueio + '</span></div>';
    } else {
      const equipada = i === j.arma, recarregando = equipada && j.recarregando > 0;
      html += '<div class="slot' + (equipada ? ' equipado' : '') + (recarregando ? ' recarregando' : '') + '" title="' + arma.nome + '">' + tecla +
              iconeDaArma(arma) +
              '<span class="slot-municao">' + (recarregando ? 'recarregando' : j.municao[i] + '/' + arma.carregador) + '</span>' +
              (recarregando ? '<span class="slot-barra" style="width:' + (prog * 5) + '%"></span>' : '') + '</div>';
    }
  }
  document.getElementById('slots-arsenal').innerHTML = html;
  document.getElementById('dica-arsenal').textContent = A.nome + ' · R recarregar · 1–4 trocar';
}

// ---------- Efeitos visuais: completos ou leves ----------
// Leves = sem iluminação dinâmica, sem partículas de clima e sem o efeito de monitor.
// Serve para celulares e computadores mais fracos. Fica salvo no navegador.
let efeitosLeves = false;
let tempoComFpsBaixo = 0;

function atualizarBotaoEfeitos() {
  const botao = document.getElementById('btn-efeitos');
  if (botao) botao.textContent = efeitosLeves ? '⚡ Efeitos leves (clique para os completos)' : '✨ Efeitos completos (clique para reduzir)';
  const botaoConfig = document.getElementById('btn-efeitos-config');
  if (botaoConfig) botaoConfig.textContent = efeitosLeves ? '⚡ Efeitos leves' : '✨ Efeitos completos';
}

function definirEfeitos(leves) {
  efeitosLeves = leves;
  document.body.classList.toggle('efeitos-leves', leves);
  try { localStorage.setItem('enigma-efeitos', leves ? 'leve' : 'completo'); } catch (e) { /* sem armazenamento: tudo bem */ }
  atualizarBotaoEfeitos();
}

// Se o jogo ficar lento por alguns segundos, reduz os efeitos sozinho
function vigiarDesempenho(dt) {
  if (efeitosLeves || Loop.fps <= 0 || Mundo.tempo < 3) { tempoComFpsBaixo = 0; return; }
  tempoComFpsBaixo = Loop.fps < 40 ? tempoComFpsBaixo + dt : Math.max(0, tempoComFpsBaixo - dt);
  if (tempoComFpsBaixo > 4) {
    definirEfeitos(true);
    tempoComFpsBaixo = 0;
    mostrarMensagem('⚡ O jogo estava lento: reduzi os efeitos visuais. Dá para mudar no menu de pausa (Esc).');
  }
}

function modalAberto() {
  return document.querySelector('.modal.aberto') !== null;
}

function atualizarStatsPausa() {
  const lista = document.getElementById('stats-pausa');
  if (!lista) return;
  const sala = SALAS[faseAtual - 1];
  const linhas = [
    ['🚪 Sala', faseAtual + '/' + TOTAL_FASES + ' — ' + sala.nome],
    ['✅ Códigos', acertosTotais + '/' + TOTAL_ACERTOS],
    ['🫁 Oxigênio', formatarTempo(tempoRestante)],
    ['👾 Inimigos derrotados', Mundo.stats.inimigos]
  ];
  lista.innerHTML = linhas.map(function (l) {
    return '<li><span>' + l[0] + '</span><strong>' + l[1] + '</strong></li>';
  }).join('');
}

function alternarPausa() {
  if (!jogoAtivo || emTransicao) return;
  pausado = !pausado;
  Entrada.limpar();
  somClique();
  if (pausado) {
    pausarMusicaAmbiente(true);
    atualizarStatsPausa();
    pedirConfirmacaoSaida(false);
    abrirModal('modal-pausa');
  } else {
    fecharModal('modal-pausa');
    if (somAtivo) iniciarMusicaAmbiente(faseAtual);
  }
}

// Pausa só se ainda não estiver pausado (usado quando a aba perde o foco)
function pausarJogo() {
  if (jogoAtivo && !pausado && !emTransicao) alternarPausa();
}

// "Sair para o menu" pede confirmação em 2 cliques (sem janelas do navegador)
function pedirConfirmacaoSaida(ativa) {
  const botao = document.getElementById('btn-sair-menu');
  botao.textContent = ativa ? '⚠️ Clique de novo para confirmar (perde a partida)' : '🏠 Sair para o menu';
  botao.classList.toggle('btn-perigo', ativa);
  botao.dataset.confirmar = ativa ? '1' : '';
}

function sairParaMenu() {
  jogoAtivo = false;
  emTransicao = false;
  pausado = false;
  Loop.parar();
  clearInterval(intervaloCronometro);
  pararMusicaAmbiente();
  fecharModal('modal-pausa');
  fecharModal('modal-questao');
  encerrarCutscene();
  mostrarTela('tela-inicial');
}

function atualizarJogo(dt) {
  if (Entrada.apertou('debug')) modoDebug = !modoDebug;
  if (Entrada.apertou('pausa')) alternarPausa();
  if (modoDebug && Entrada.apertou('proxSala') && !pausado && !emTransicao) {
    faseAtual = faseAtual % TOTAL_FASES + 1;   // atalho de teste: pula para a próxima sala
    acertosFase = 0;
    carregarSala();
    atualizarHUD();
  }
  if (modoDebug && Entrada.apertou('matarTodos')) {
    for (const e of Mundo.inimigos) e.hp = 0, e.vivo = false;   // atalho de teste: limpa a sala
  }
  if (pausado) return;
  vigiarDesempenho(dt);
  Mundo.animarPorta(dt);                     // a porta continua abrindo durante a transição
  if (emTransicao || modalAberto()) return;

  Mundo.atualizar(dt);
}

function desenharJogo() {
  atualizarArsenal();
  atualizarHUDCombate();
  Mundo.desenhar(Tela.ctx, modoDebug);

  if (modoDebug) {
    Mundo.desenharDebug(Tela.ctx, Loop.fps, Tela.escala);
  }
  if (pausado) {
    Mundo.desenharPausa(Tela.ctx);
  }
}

// Pausa sozinho (e abre o menu) se o jogador trocar de aba/janela
document.addEventListener('visibilitychange', function () {
  if (document.hidden) pausarJogo();
});



/* =========================================================
   12. EVENTOS DE CLIQUE (INICIALIZAÇÃO)
   ========================================================= */
document.getElementById('btn-iniciar').addEventListener('click', iniciarPartida);

document.querySelectorAll('.btn-som').forEach(function (botao) {
  botao.addEventListener('click', function () { alternarSom(); botao.blur(); });   // blur: a barra de espaço não reativa o botão
});

document.getElementById('btn-pausa').addEventListener('click', function () {
  alternarPausa();
  this.blur();
});
document.getElementById('btn-continuar-jogo').addEventListener('click', alternarPausa);
document.getElementById('btn-efeitos').addEventListener('click', function () {
  definirEfeitos(!efeitosLeves);
  somClique();
});
document.getElementById('btn-efeitos-config').addEventListener('click', function () {
  iniciarAudio();
  definirEfeitos(!efeitosLeves);
  somClique();
});
document.getElementById('btn-config').addEventListener('click', function () {
  iniciarAudio();
  somClique();
  abrirModal('modal-config');
});
document.getElementById('btn-fechar-config').addEventListener('click', function () {
  somClique();
  fecharModal('modal-config');
});
function abrirCreditos() {
  iniciarAudio();
  somClique();
  mostrarTela('tela-creditos');
  reiniciarAnimacao(document.getElementById('creditos-rolagem'), 'rolando');
}

document.getElementById('btn-creditos').addEventListener('click', abrirCreditos);
document.querySelectorAll('.btn-ver-creditos').forEach(function (btn) {
  btn.addEventListener('click', abrirCreditos);
});
document.getElementById('btn-voltar-creditos').addEventListener('click', function () {
  somClique();
  mostrarTela('tela-inicial');
});

function montarModoDev() {
  const cont = document.getElementById('dev-lista-fases');
  if (!cont) return;
  cont.innerHTML = '';
  SALAS.forEach(function (sala, idx) {
    const n = idx + 1;
    const armas = ARMAS.filter(function (a) { return n >= a.desbloqueio; }).map(function (a) { return a.icone + ' ' + a.nome; }).join(' · ');
    const btn = document.createElement('button');
    btn.className = 'btn dev-fase-btn';
    btn.innerHTML = '<strong>FASE ' + n + ' — ' + sala.nome + '</strong><small>' + sala.nivel + ' · Armas: ' + armas + '</small>';
    btn.addEventListener('click', function () { iniciarPartida(n); });
    cont.appendChild(btn);
  });
}
montarModoDev();

document.getElementById('btn-modo-dev').addEventListener('click', function () {
  iniciarAudio();
  somClique();
  abrirModal('modal-dev');
});
document.getElementById('btn-fechar-dev').addEventListener('click', function () {
  somClique();
  fecharModal('modal-dev');
});
document.getElementById('btn-pular-cutscene').addEventListener('click', function (e) {
  e.stopPropagation();
  abortarCutscene();
});
document.getElementById('cutscene').addEventListener('click', function () {
  avancarCutscene();
});
document.addEventListener('keydown', function (e) {
  if (!_cutsceneAtiva) return;
  if (e.code === 'Escape') {
    e.preventDefault();
    e.stopPropagation();
    abortarCutscene();
  } else if (e.code === 'Space' || e.code === 'Enter') {
    e.preventDefault();
    e.stopPropagation();
    avancarCutscene();
  }
}, true);
document.querySelectorAll('.slider-volume').forEach(function (slider) {
  slider.addEventListener('input', function () {
    iniciarAudio();
    definirVolume(parseFloat(this.value));
  });
});
document.addEventListener('enigma:retomar-musica', function () {
  if (jogoAtivo && !pausado) {
    iniciarMusicaAmbiente(faseAtual);
  }
});
document.getElementById('btn-sair-menu').addEventListener('click', function () {
  somClique();
  if (this.dataset.confirmar === '1') sairParaMenu();
  else pedirConfirmacaoSaida(true);
});

document.getElementById('btn-gabarito').addEventListener('click', function () {
  iniciarAudio();
  somClique();
  abrirModal('modal-gabarito');
});

document.getElementById('btn-fechar-gabarito').addEventListener('click', function () {
  somClique();
  fecharModal('modal-gabarito');
});

document.getElementById('btn-expandir').addEventListener('click', function () {
  somClique();
  alternarGabarito();
});

document.getElementById('btn-fechar-questao').addEventListener('click', function () {
  somClique();
  fecharModal('modal-questao');
  mostrarMensagem('⏳ O código continua pendente. Volte ao terminal (E) quando estiver pronto.');
});

document.getElementById('btn-continuar').addEventListener('click', continuarAposResposta);

document.querySelectorAll('.btn-reiniciar').forEach(function (botao) {
  botao.addEventListener('click', iniciarPartida);
});

document.querySelectorAll('.btn-menu').forEach(function (botao) {
  botao.addEventListener('click', function () {
    somClique();
    mostrarTela('tela-inicial');
  });
});

montarGabarito();
atualizarBotoesSom();

// ---------- Eventos do mundo 2D ----------

// Interação com terminais (E): pistas funcionam; a porta ganha o terminal de questões na Etapa 5.
Mundo.aoInteragir = function (foco) {
  somTerminal();
  const sala = SALAS[faseAtual - 1];

  if (foco.tipo === 'pista') {
    const pista = sala.objetos.filter(function (o) { return o.tipo === 'pista'; })[foco.indice];
    if (pista) mostrarMensagem(pista.icone + ' ' + pista.nome + ' — ' + pista.texto);
    return;
  }

  if (!Mundo.salaLimpa) {
    const restam = Mundo.inimigos.length;
    mostrarMensagem('⚠️ Terminal bloqueado: ainda há ' + restam + ' inimigo' + (restam === 1 ? '' : 's') + ' ativo' + (restam === 1 ? '' : 's') + ' nesta sala.');
    return;
  }
  abrirTerminal();                                 // sala limpa: abre o painel de questões
};

// Último inimigo derrotado
Mundo.aoSalaLimpa = function () {
  somAcerto();
  mostrarMensagem('✅ Sala limpa! Todas as defesas foram desativadas. Vá até o terminal, ao lado da porta no fim da sala, e aperte E.');
};

// Integridade zerada: a sala recomeça e o oxigênio diminui (as vidas das questões NÃO mudam)
Mundo.aoMorrer = function () {
  tempoRestante = Math.max(0, tempoRestante - PENALIDADE_MORTE);
  atualizarCronometro();
  const relogio = document.getElementById('hud-tempo');
  relogio.dataset.pen = '−' + PENALIDADE_MORTE + ' s';
  reiniciarAnimacao(relogio, 'penalidade');            // o oxigênio pisca e mostra "−30 s"
  if (tempoRestante <= 0) {
    fimDeJogo(false, 'tempo');
    return;
  }
  Mundo.reiniciarSala();
  mostrarMensagem('💀 Integridade zerada! Sistema reiniciado na entrada da sala. −' + PENALIDADE_MORTE + ' s de oxigênio.');
};

// Atalhos de teclado no painel de questões: A–D ou 1–4 escolhem; Enter/Espaço continua; Esc fecha
document.addEventListener('keydown', function (e) {
  if (!document.getElementById('modal-questao').classList.contains('aberto')) return;
  e.stopPropagation();   // o jogo (Entrada) não deve ver teclas usadas no painel: Esc fechar não pode pausar
  const indice = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3, KeyA: 0, KeyB: 1, KeyC: 2, KeyD: 3 }[e.code];

  if (!questaoRespondida && indice !== undefined) {
    const botoes = document.querySelectorAll('#questao-alternativas .alternativa');
    if (botoes[indice]) { e.preventDefault(); botoes[indice].click(); }
  } else if (questaoRespondida && (e.code === 'Enter' || e.code === 'Space')) {
    if (e.target && e.target.tagName === 'BUTTON' && !e.target.disabled) return;   // o próprio botão já reage
    e.preventDefault();
    document.getElementById('btn-continuar').click();
  } else if (!questaoRespondida && e.code === 'Escape') {
    document.getElementById('btn-fechar-questao').click();
  }
});

// Menu de pausa: Esc ou P continuam o jogo
document.addEventListener('keydown', function (e) {
  if (!document.getElementById('modal-pausa').classList.contains('aberto')) return;
  e.stopPropagation();
  if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); alternarPausa(); }
});

// Modais informativos (Configurações, Dev e Gabarito) e Tela de Créditos: Esc fecha/volta
document.addEventListener('keydown', function (e) {
  if (e.code !== 'Escape') return;
  if (document.getElementById('modal-config').classList.contains('aberto')) {
    somClique();
    fecharModal('modal-config');
  } else if (document.getElementById('modal-dev').classList.contains('aberto')) {
    somClique();
    fecharModal('modal-dev');
  } else if (document.getElementById('modal-gabarito').classList.contains('aberto')) {
    somClique();
    fecharModal('modal-gabarito');
  } else if (document.getElementById('tela-creditos').classList.contains('ativa')) {
    somClique();
    mostrarTela('tela-inicial');
  }
});

// Fecha modais de Configurações, Dev e Gabarito ao clicar fora da caixa
['modal-config', 'modal-dev', 'modal-gabarito'].forEach(function (id) {
  document.getElementById(id).addEventListener('click', function (e) {
    if (e.target === this) {
      somClique();
      fecharModal(id);
    }
  });
});

// Lê a escolha de efeitos e o volume salvos na última vez
(function () {
  let salvo = null;
  try { salvo = localStorage.getItem('enigma-efeitos'); } catch (e) { /* ignora */ }
  definirEfeitos(salvo === 'leve');
  carregarVolumeSalvo();
})();
