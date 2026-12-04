/*
  AJUDA RÁPIDA — o Tangará no cantinho da tela.
  Respostas prontas, escritas pela equipe (sem inteligência artificial):
  funciona sem internet e nenhum dado sai do aparelho.
  Para mudar uma resposta, é só editar a lista PERGUNTAS.
*/
(function (AF) {
  'use strict';
  const { esc, mascote } = AF;
  const CONTATO = 'https://formacaocontinuada-hue.github.io/central-certificados-semec/entrar-em-contato.html?de=formador';

  // lugares: em quais telas a pergunta aparece primeiro
  const PERGUNTAS = [
    { id: 'presenca', p: 'Como registro a presença?', lugares: ['inicio', 'presenca'], chaves: 'presenca registrar qr cracha ler camera frequencia chamada',
      r: '<ol><li>Toque em <b>Registrar presença</b>.</li><li>Escolha o encontro ou o evento.</li><li>Toque em <b>Ler o QR do crachá</b> e aponte a câmera.</li><li>Confira a foto e o nome e toque em <b>Sim, confirmar presença</b>.</li></ol>', ir: '#/presenca' },
    { id: 'gerar', p: 'Como gero os certificados?', lugares: ['gerar', 'eventos'], chaves: 'gerar certificado certificados emitir gerar encaminhar enviar servidores revisar',
      r: '<p>Em <b>Gerar certificados</b>. Quando a formação ou o evento estiver pronto, toque em <b>Revisar e gerar</b> e siga 3 passos:</p><ol><li>Revisar as informações (nome, carga, período, verso).</li><li>Revisar as pessoas.</li><li>Gerar e encaminhar aos servidores.</li></ol>', ir: '#/gerar' },
    { id: 'agenda', p: 'Como uso o calendário e o planner?', lugares: ['calendario', 'inicio'], chaves: 'calendario agenda planner tarefa google datas pdf lembrete',
      r: '<p>Em <b>Calendário e planner</b> ficam as datas que vêm. Toque em <b>Pôr no Google Agenda</b> para guardar uma data na sua agenda. No planner, escreva a tarefa e marque quando fizer.</p>', ir: '#/calendario' },
    { id: 'funcoes', p: 'Onde fica o Tangará Sorteia e a Calculadora?', lugares: ['funcoes', 'inicio'], chaves: 'sorteia sorteio bingo calculadora funcoes adicionais ferramentas extras',
      r: '<p>No menu ☰, em <b>Funções adicionais</b>. Cada ferramenta abre nesta mesma aba: para voltar, use o botão <b>Voltar</b> dela.</p>', ir: '#/funcoes' },
    { id: 'cracha', p: 'A pessoa esqueceu o crachá', lugares: ['presenca'], chaves: 'esqueceu cracha sem cracha manual documento rg cnh identidade',
      r: '<ol><li>Na tela do encontro, toque em <b>Esqueceu o crachá?</b></li><li>Peça um <b>documento com foto</b>.</li><li>Procure o nome, escolha o documento e marque que conferiu a foto.</li></ol><p>Sem documento, o registro manual não pode ser feito.</p>', ir: '#/presenca' },
    { id: 'internet', p: 'Estou sem internet. E agora?', lugares: ['presenca'], chaves: 'sem internet offline conexao caiu rede wifi dados',
      r: '<p>Pode continuar registrando normalmente. As presenças ficam <b>guardadas no aparelho</b> e vão sozinhas quando a internet voltar.</p><p>Só não feche o navegador antes disso.</p>' },
    { id: 'encontro', p: 'Como marco um encontro?', lugares: ['inicio', 'formacoes'], chaves: 'marcar encontro agendar criar encontro data horario reuniao',
      r: '<p>Toque em <b>Marcar um encontro</b>. Eu pergunto uma coisa de cada vez: turma, presencial ou on-line, dia, horário, lugar e nome. No fim, é só conferir.</p>', ir: '#/encontro/novo' },
    { id: 'turma', p: 'Como crio uma turma?', lugares: ['formacoes', 'grupo'], chaves: 'criar turma nova turma cadastrar turma programa',
      r: '<ol><li>Vá em <b>Formações</b>.</li><li>Em <b>Turmas do grupo</b>, toque em <b>Criar turma</b>.</li><li>Responda: programa, nome, formadora e quem participa.</li></ol>', ir: '#/turma/nova' },
    { id: 'trocar', p: 'Como troco alguém de turma?', lugares: ['grupo', 'formacoes'], chaves: 'trocar turma mudar turma tirar turma duas turmas outra turma mover',
      r: '<ol><li>Em <b>Meu grupo</b>, toque no nome da pessoa.</li><li>Em <b>Pôr em outra turma</b>, escolha a turma.</li><li>Para <b>trocar</b>, marque "Sair das outras turmas". Sem marcar, ela fica nas duas.</li></ol>', ir: '#/grupo' },
    { id: 'relatorio', p: 'Como faço o relatório do encontro?', lugares: ['inicio', 'formacoes'], chaves: 'relatorio encontro registro foto grupo ata',
      r: '<ol><li>Abra o encontro (em <b>Formações</b> ou no aviso do Início).</li><li>Toque em <b>Relatório do encontro</b>.</li><li>A parte de cima já vem pronta. Escreva o que foi trabalhado e ponha a foto do grupo.</li><li>Dá para <b>guardar e terminar depois</b>.</li></ol>', ir: '#/formacoes' },
    { id: 'atividade', p: 'Como crio uma atividade a distância?', lugares: ['formacoes'], chaves: 'atividade distancia assincrona tarefa leitura casa email professor',
      r: '<p>Em <b>Formações</b>, toque em <b>Atividades a distância</b> e depois em <b>Nova atividade</b>. As pessoas recebem o aviso no e-mail.</p>', ir: '#/atividades/nova' },
    { id: 'evento', p: 'Como organizo um evento?', lugares: ['inicio', 'eventos'], chaves: 'evento seminario semana pedagogica palestra organizar inscricao vagas',
      r: '<p>Em <b>Eventos</b>, toque em <b>Novo evento</b>. Depois o evento vira uma <b>lista de tarefas em ordem</b>: planejamento, material, inscrições, presença, conferência e certificados. A próxima tarefa já aparece aberta.</p>', ir: '#/eventos' },
    { id: 'material', p: 'Como peço material para a logística?', lugares: ['inicio', 'eventos', 'material', 'equipe'], chaves: 'material logistica pedido 1doc memorando lia compra licitacao',
      r: '<ol><li>Toque em <b>Pedir material</b>.</li><li>Diga para quê, até quando precisa e os itens.</li><li>Eu escrevo o pedido formal. Toque em <b>Copiar o texto</b>.</li><li>Siga o passo a passo do <b>1Doc</b> e anote o número do memorando.</li></ol>', ir: '#/material' },
    { id: 'correcao', p: 'A escola pediu correção de um certificado', lugares: ['inicio', 'grupo'], chaves: 'correcao corrigir certificado pedido escola errado horas carga reemitir',
      r: '<p>O pedido aparece no <b>Início</b>, em "Para resolver", e na página da pessoa. Toque em <b>Ver e responder</b> e escolha <b>Corrigir</b> ou <b>Não procede</b>.</p>', ir: '#/inicio' },
    { id: 'meuscert', p: 'Onde vejo os meus certificados?', lugares: ['perfil'], chaves: 'meus certificados baixar certificado meu historico cpf aniversario',
      r: '<p>Toque na sua bolinha lá em cima (<b>Meu perfil</b>) e depois em <b>Meus certificados</b>. Vou pedir o CPF e o dia e mês do aniversário, só ali.</p>', ir: '#/meus-certificados' },
    { id: 'foto', p: 'Como troco a minha foto?', lugares: ['perfil'], chaves: 'foto trocar foto perfil imagem capa cor',
      r: '<p>Em <b>Meu perfil</b>, na parte <b>Personalizar</b>, escolha a foto. Ali também dá para mudar a cor da capa e escrever uma frase.</p>', ir: '#/perfil' },
    { id: 'quem', p: 'Não sou eu que estou usando', lugares: ['inicio', 'perfil'], chaves: 'trocar usuario nao sou eu outra pessoa sair entrar nome errado',
      r: '<p>Abra o menu ☰ e toque em <b>Trocar de formador</b>. Depois é só tocar no seu nome.</p>' },
    { id: 'codigo', p: 'O código de entrada não chegou', lugares: ['inicio', 'perfil'], chaves: 'codigo entrar entrada login acesso email nao chegou spam senha aparelho',
      r: '<ol><li>O código vai para o <b>e-mail institucional da ilha</b>, não para o seu e-mail pessoal.</li><li>Olhe também a caixa de <b>spam</b>.</li><li>Toque em <b>Mandar de novo</b>.</li></ol><p>Depois de entrar, o aparelho fica lembrado por 30 dias. Em computador emprestado, use <b>Sair deste aparelho</b> no menu ☰.</p>' },
    { id: 'dados', p: 'Um dado meu está errado', lugares: ['perfil'], chaves: 'dado errado nome errado cargo lotacao email corrigir meus dados',
      r: '<p>Fale com o <a href="' + CONTATO + '">Contato Administrativo do Portal SEMEC</a>. Lá você explica o que está errado.</p>' }
  ];

  const tirarAcentos = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function procurar(texto) {
    const palavras = tirarAcentos(texto).split(/[^a-z0-9]+/).filter((w) => w.length > 2);
    if (!palavras.length) return [];
    return PERGUNTAS.map((q) => {
      const alvo = tirarAcentos(q.p + ' ' + q.chaves);
      return { q, pontos: palavras.reduce((s, w) => s + (alvo.includes(w) ? 1 : 0), 0) };
    }).filter((x) => x.pontos > 0).sort((a, b) => b.pontos - a.pontos).slice(0, 3).map((x) => x.q);
  }

  /* Montagem */
  const botao = document.createElement('button');
  botao.className = 'af-robo'; botao.type = 'button'; botao.setAttribute('aria-expanded', 'false'); botao.setAttribute('aria-controls', 'afAjuda');
  botao.innerHTML = '<img src="' + mascote('ajuda') + '" alt=""><span>Ajuda</span>';
  const janela = document.createElement('section');
  janela.className = 'af-ajuda'; janela.id = 'afAjuda'; janela.hidden = true; janela.setAttribute('role', 'dialog'); janela.setAttribute('aria-label', 'Ajuda do Tangará');
  document.body.append(botao, janela);

  let conversa = []; // [{ quem: 'eu'|'tangara', html }]
  const lugarAtual = () => { const a = document.querySelector('#menu-lateral [aria-current="page"]'); return a ? a.dataset.lugar : 'inicio'; };

  function sugestoes(lista) {
    return '<div class="af-ajuda-sugestoes">' + lista.map((q) => '<button type="button" data-pergunta="' + q.id + '">' + esc(q.p) + '</button>').join('') + '</div>';
  }
  function desenhar() {
    const daTela = PERGUNTAS.filter((q) => q.lugares.includes(lugarAtual())).slice(0, 4);
    const inicio = '<div class="af-msg tangara"><img src="' + mascote('ajuda') + '" alt=""><div>Oi! Sou o Tangará. Toque numa dúvida ou escreva com as suas palavras.</div></div>' +
      sugestoes(daTela.length ? daTela : PERGUNTAS.slice(0, 4));
    janela.innerHTML =
      '<header><img src="' + mascote('ajuda') + '" alt=""><div><strong>Tangará ajuda</strong><span>Respostas rápidas</span></div>' +
      '<button type="button" class="af-ajuda-fechar" aria-label="Fechar a ajuda">×</button></header>' +
      '<div class="af-ajuda-corpo" id="afAjudaCorpo">' + inicio +
        conversa.map((m) => m.quem === 'eu' ? '<div class="af-msg eu"><div>' + esc(m.html) + '</div></div>'
          : '<div class="af-msg tangara"><img src="' + mascote('ajuda') + '" alt=""><div>' + m.html + '</div></div>').join('') +
      '</div>' +
      '<form class="af-ajuda-form"><label class="sr-only" for="afPergunta">Escreva sua dúvida</label>' +
      '<input id="afPergunta" type="text" autocomplete="off" placeholder="Escreva sua dúvida…"><button type="submit">Enviar</button></form>' +
      '<p class="af-ajuda-todas"><button type="button" data-todas>Ver todas as dúvidas</button> · <a href="' + CONTATO + '">Falar com uma pessoa</a></p>';
    const corpo = document.getElementById('afAjudaCorpo'); corpo.scrollTop = corpo.scrollHeight;
  }
  function responder(q) {
    conversa.push({ quem: 'eu', html: q.p });
    conversa.push({ quem: 'tangara', html: q.r + (q.ir ? '<a class="af-msg-ir" href="' + q.ir + '" data-ir>Me leve lá ›</a>' : '') });
    desenhar();
  }
  function abrir() { janela.hidden = false; botao.setAttribute('aria-expanded', 'true'); botao.hidden = true; desenhar(); document.getElementById('afPergunta').focus(); }
  function fechar() { janela.hidden = true; botao.hidden = false; botao.setAttribute('aria-expanded', 'false'); botao.focus(); }

  botao.addEventListener('click', abrir);
  janela.addEventListener('click', (ev) => {
    if (ev.target.closest('.af-ajuda-fechar')) { fechar(); return; }
    const s = ev.target.closest('[data-pergunta]');
    if (s) { responder(PERGUNTAS.find((q) => q.id === s.dataset.pergunta)); return; }
    if (ev.target.closest('[data-todas]')) { conversa.push({ quem: 'tangara', html: 'Estas são todas as dúvidas que eu sei responder:' + sugestoes(PERGUNTAS) }); desenhar(); return; }
    if (ev.target.closest('[data-ir]')) { if (window.matchMedia('(max-width: 719px)').matches) fechar(); }
  });
  janela.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const campo = document.getElementById('afPergunta'); const t = campo.value.trim(); if (!t) return;
    const achou = procurar(t);
    conversa.push({ quem: 'eu', html: t });
    if (achou.length) {
      const q = achou[0];
      conversa.push({ quem: 'tangara', html: q.r + (q.ir ? '<a class="af-msg-ir" href="' + q.ir + '" data-ir>Me leve lá ›</a>' : '') +
        (achou.length > 1 ? '<p class="af-msg-mais">Era outra coisa?</p>' + sugestoes(achou.slice(1)) : '') });
    } else {
      conversa.push({ quem: 'tangara', html: 'Não entendi bem. Tente com outras palavras, toque em <b>Ver todas as dúvidas</b> ou <a href="' + CONTATO + '">fale com o Contato Administrativo do Portal SEMEC</a>.' });
    }
    desenhar(); document.getElementById('afPergunta').focus();
  });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !janela.hidden) fechar(); });
  window.addEventListener('hashchange', () => { if (!janela.hidden) desenhar(); });
})(window.AF);
