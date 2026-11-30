/* =========================================================
   data/cutscenes.js — Roteiro modular de Cutscenes (Outlast / SOMA)
   ---------------------------------------------------------
   Edite facilmente as falas, títulos, câmeras e efeitos de tensão
   de cada fase sem precisar mexer na lógica do jogo.

   Campos de cada cena:
     camera    : código exibido no canto da câmera (ex: 'CAM-01 // TRIAGEM')
     tag       : etiqueta de status acima do título
     titulo    : título principal da transmissão
     subtitulo : linha técnica (nível, códigos necessários, etc.)
     falas     : array de legendas exibidas uma por vez (máquina de escrever)
     tensao    : true = ativa flashes de estática e aberração cromática
     extra     : (opcional) aviso de novo equipamento desbloqueado
   ========================================================= */

const CUTSCENES = {
  // Cena de abertura ao iniciar a partida
  intro: {
    camera: 'CAM-00 // RECEPÇÃO',
    tag: 'ARQUIVO CORROMPIDO // PROTOCOLO DE CONTENÇÃO',
    titulo: 'OPERAÇÃO ENIGMA',
    subtitulo: '5 SETORES LACRADOS · 12 CÓDIGOS DE ANÁLISE COMBINATÓRIA',
    tensao: true,
    falas: [
      'ALERTA: O computador quântico entrou em colapso. Todas as 5 câmaras foram seladas.',
      'Para escapar do complexo, você precisa quebrar 12 senhas lógicas antes que o oxigênio (30:00) ou suas 5 vidas acabem.',
      'Neutralize as defesas de cada setor e acesse o terminal da porta. Iniciando transmissão na Sala 01...'
    ]
  },

  // Transições entre fases (índice 0 = 1→2, índice 1 = 2→3, índice 2 = 3→4, índice 3 = 4→5)
  transicoes: [
    {
      camera: 'CAM-02 // SERVIDORES',
      tag: 'SETOR 01 DESBLOQUEADO',
      titulo: 'ACESSANDO SETOR 02',
      subtitulo: 'SALA DE SERVIDORES — NÍVEL: BÁSICO // 2 CÓDIGOS NECESSÁRIOS',
      tensao: false,
      falas: [
        'Trava da Triagem liberada. Os racks quânticos superaquecem no corredor adiante.',
        'Novo desafio: resolva 2 códigos de Análise Combinatória para destravar a saída.'
      ]
    },
    {
      camera: 'CAM-03 // COFRE',
      tag: 'SETOR 02 DESBLOQUEADO',
      titulo: 'ACESSANDO SETOR 03',
      subtitulo: 'COFRE DE DADOS — NÍVEL: INTERMEDIÁRIO // 2 CÓDIGOS NECESSÁRIOS',
      tensao: true,
      falas: [
        'Sinal instável... Você atravessou os servidores e alcançou o Cofre blindado.',
        'Os sensores detectam permutações e arranjos na fechadura. Decifre 2 códigos para avançar.'
      ]
    },
    {
      camera: 'CAM-04 // CRIPTO',
      tag: 'SETOR 03 DESBLOQUEADO',
      titulo: 'ACESSANDO SETOR 04',
      subtitulo: 'SALA DE CRIPTOGRAFIA — NÍVEL: AVANÇADO // 3 CÓDIGOS NECESSÁRIOS',
      tensao: true,
      falas: [
        'AVISO: Interferência severa no setor de criptografia. O oxigênio continua caindo.',
        'Aqui a ordem não importa — combinações complexas protegem a porta. Quebre 3 códigos.'
      ]
    },
    {
      camera: 'CAM-05 // NÚCLEO',
      tag: 'SETOR 04 DESBLOQUEADO',
      titulo: 'ACESSANDO SETOR 05',
      subtitulo: 'NÚCLEO CENTRAL — NÍVEL: MESTRE // 4 CÓDIGOS NECESSÁRIOS',
      tensao: true,
      falas: [
        'Você chegou ao coração do Laboratório Quântico. O reator está à beira da ruptura.',
        'Quebre os últimos 4 códigos combinatórios para abrir a escotilha de emergência!'
      ]
    }
  ],

  // Cena final após completar a Fase 5
  final: {
    camera: 'CAM-EXT // SUPERFÍCIE',
    tag: 'SETOR 05 DESBLOQUEADO // EVACUAÇÃO',
    titulo: 'ESCOTILHA ABERTA',
    subtitulo: 'TODAS AS 12 TRAVAS QUÂNTICAS FORAM DESARMADAS',
    tensao: false,
    falas: [
      'Contenção encerrada! A escotilha pneumática se abre para o ar livre.',
      'Transmissão finalizada com sucesso. Agente a salvo.'
    ]
  }
};
