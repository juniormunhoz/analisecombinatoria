/* =========================================================
   2. DADOS DAS SALAS (rooms.js)
   Cada sala possui a quantidade exata de objetos do tipo
   'desafio' correspondente ao número de acertos exigidos.
   Tipos de objeto:
   - 'desafio' → abre uma questão combinatória
   - 'pista'   → mostra uma dica teórica na caixa de mensagens
   - 'porta'   → mostra o status da fechadura
   ========================================================= */
const SALAS = [
  {
    nome: 'Sala de Triagem',
    nivel: 'Nível Fácil',
    tema: 'Princípio Fundamental da Contagem (PFC)',
    descricao: 'Luzes de emergência piscam em vermelho. Macas reviradas e um terminal ligado... A porta exige 1 código de acesso.',
    objetos: [
      { icone: '📋', nome: 'Prancheta', tipo: 'pista', texto: 'Anotação do Dr. Hall: "Quando uma decisão é tomada em ETAPAS independentes, MULTIPLIQUE as opções de cada etapa. É o Princípio Fundamental da Contagem!"' },
      { icone: '💻', nome: 'Terminal de Triagem', tipo: 'desafio' },
      { icone: '🚪', nome: 'Porta da Sala', tipo: 'porta' }
    ]
  },
  {
    nome: 'Sala de Servidores',
    nivel: 'Nível Básico',
    tema: 'Permutação Simples e com Repetição',
    descricao: 'O zumbido dos servidores é forte e o ar está quente. Dois equipamentos pedem autenticação. São necessários 2 códigos.',
    objetos: [
      { icone: '🗄️', nome: 'Rack de Servidores', tipo: 'desafio' },
      { icone: '📝', nome: 'Post-it', tipo: 'pista', texto: 'Post-it no monitor: "Permutar = reorganizar TODOS os elementos → n!. Se houver letras repetidas, divida pelos fatoriais de cada repetição: n! / (a! · b! · ...)"' },
      { icone: '📟', nome: 'Painel de Diagnóstico', tipo: 'desafio' },
      { icone: '🚪', nome: 'Porta Blindada', tipo: 'porta' }
    ]
  },
  {
    nome: 'Cofre de Credenciais',
    nivel: 'Nível Intermediário',
    tema: 'Arranjo Simples',
    descricao: 'Uma sala estreita com arquivos metálicos. Dois dispositivos de segurança guardam a saída. São necessários 2 códigos.',
    objetos: [
      { icone: '🗝️', nome: 'Quadro de Chaves', tipo: 'pista', texto: 'Gravado no quadro: "Se a ORDEM importa (cargos, posições, senhas, pódios), é ARRANJO: A(n,p) = n! / (n − p)!"' },
      { icone: '🔐', nome: 'Cofre Digital', tipo: 'desafio' },
      { icone: '🪪', nome: 'Leitor Biométrico', tipo: 'desafio' },
      { icone: '🚪', nome: 'Porta do Cofre', tipo: 'porta' }
    ]
  },
  {
    nome: 'Laboratório de Criptografia',
    nivel: 'Nível Avançado',
    tema: 'Combinação Simples',
    descricao: 'Telas exibem cifras numéricas em cascata. Três módulos criptográficos controlam a trava da porta. São necessários 3 códigos.',
    objetos: [
      { icone: '📖', nome: 'Caderno do Cientista', tipo: 'pista', texto: 'Página aberta: "Se a ORDEM NÃO importa (grupos, equipes, comissões, conexões), é COMBINAÇÃO: C(n,p) = n! / (p! · (n − p)!)"' },
      { icone: '🧮', nome: 'Máquina Enigma', tipo: 'desafio' },
      { icone: '📡', nome: 'Decodificador de Rede', tipo: 'desafio' },
      { icone: '🔑', nome: 'Matriz de Chaves', tipo: 'desafio' },
      { icone: '🚪', nome: 'Porta Criptografada', tipo: 'porta' }
    ]
  },
  {
    nome: 'Núcleo Central',
    nivel: 'Nível Difícil',
    tema: 'Restrições e Integração de Conceitos',
    descricao: 'O reator quântico pulsa no centro. Quatro travas de segurança precisam ser desativadas antes que o oxigênio acabe! São necessários 4 códigos.',
    objetos: [
      { icone: '📡', nome: 'Painel de Lasers', tipo: 'pista', texto: 'Aviso de segurança: "Estratégias: 1) comece pela RESTRIÇÃO; 2) elementos juntos formam um BLOCO; 3) use o COMPLEMENTAR (total − casos proibidos); 4) divida em CASOS se necessário."' },
      { icone: '⚛️', nome: 'Reator Quântico', tipo: 'desafio' },
      { icone: '🖥️', nome: 'Console de Controle', tipo: 'desafio' },
      { icone: '🔋', nome: 'Trava de Contenção', tipo: 'desafio' },
      { icone: '🚨', nome: 'Painel de Oxigênio', tipo: 'desafio' },
      { icone: '🚪', nome: 'Saída de Emergência', tipo: 'porta' }
    ]
  }
];
