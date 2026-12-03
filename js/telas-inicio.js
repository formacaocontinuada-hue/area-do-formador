/* Entrada, Início, Meu grupo e página da pessoa */
(function (AF) {
  'use strict';
  const { D, esc, iniciais, mascote, guia, cartao, painel, linha, lista, pill, acoes, link, PORTAL } = AF;
  AF.estado.grupo = { filtro: 'todos', termo: '' };

  /* ENTRADA (igual em todas as áreas):
     1) escolhe a ilha  2) recebe um código no e-mail da ilha  3) "Quem está usando?"
     O aparelho fica lembrado por 30 dias. Não depende da conta do Chrome. */
  const DIAS_LEMBRAR = 30;
  AF.estado.entrada = { passo: 'ilha', ilha: '' };
  function casca(fig, kicker, titulo, corpo) {
    return '<div class="auth-shell"><section class="auth-intro"><span class="auth-brand"><img src="' + PORTAL + 'assets/marca/brasao-tangara.webp" alt="Brasão de Tangará da Serra">' +
      '<span><strong>Prefeitura Municipal de Tangará da Serra</strong><small>SEMEC — Secretaria Municipal de Educação</small></span></span>' +
      '<p class="auth-kicker">Portal SEMEC</p><h2>Área do Formador</h2></section>' +
      '<section class="auth-card" aria-labelledby="entrada-titulo"><img class="auth-mascot" src="' + mascote(fig) + '" alt="">' +
      '<p class="auth-kicker">' + esc(kicker) + '</p><h1 id="entrada-titulo">' + titulo + '</h1>' + corpo + '</section></div>';
  }
  AF.TELAS.entrada = () => {
    const E = AF.estado.entrada;
    if (AF.acesso) {
      return { entrada: true, titulo: 'Quem está usando?', html: casca('boas-vindas', AF.acesso.nome, 'Quem está usando?',
        '<p>Toque no seu nome. Este aparelho vai lembrar de você.</p>' +
        '<div class="af-nomes">' + D.formadores.map((f) => '<button type="button" data-acao="entrar" data-id="' + esc(f.id) + '"><span class="af-ini">' + esc(iniciais(f.nome)) + '</span>' + esc(f.nome) + '</button>').join('') + '</div>' +
        '<p class="af-entrada-rodape"><button class="af-link" type="button" data-acao="sairAparelho">Não é esta ilha? Entrar com outra</button></p>') };
    }
    if (E.passo === 'codigo') {
      const ilha = D.ilhas.find((i) => i.id === E.ilha);
      return { entrada: true, titulo: 'Código de acesso', html: casca('comunicado', ilha.nome, 'Digite o código',
        '<p>Mandei um <b>código de 6 números</b> para o e-mail da ilha:<br><b>' + esc(ilha.email) + '</b></p>' +
        '<label class="field af-codigo-campo"><span>Código</span><input id="eCodigo" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000"></label>' +
        '<button class="auth-submit" type="button" data-acao="conferirCodigo">Entrar</button>' +
        '<p class="af-quando">Não chegou? Olhe também a caixa de spam. <button class="af-link" type="button" data-acao="reenviarCodigo">Mandar de novo</button></p>' +
        '<p class="af-teste">No teste, o código é <b>123456</b>.</p>' +
        '<p class="af-entrada-rodape"><button class="af-link" type="button" data-acao="voltarIlha">‹ Escolher outra ilha</button></p>') };
    }
    return { entrada: true, titulo: 'Entrada', html: casca('login', 'Bem-vinda!', 'Qual é a sua ilha formativa?',
      '<p>Escolha a sua ilha. Vamos mandar um código para o e-mail institucional dela.</p>' +
      '<div class="af-nomes">' + D.ilhas.map((i) => '<button type="button" data-acao="escolherIlha" data-id="' + i.id + '"><span><b>' + esc(i.nome) + '</b>' + (i.detalhe ? '<small>' + esc(i.detalhe) + '</small>' : '') + '</span></button>').join('') + '</div>') };
  };
  AF.ACOES.escolherIlha = (el) => { AF.estado.entrada = { passo: 'codigo', ilha: el.dataset.id }; AF.desenhar(); setTimeout(() => { const c = document.getElementById('eCodigo'); if (c) c.focus(); }, 50); };
  AF.ACOES.voltarIlha = () => { AF.estado.entrada = { passo: 'ilha', ilha: '' }; AF.desenhar(); };
  AF.ACOES.reenviarCodigo = () => AF.aviso('Mandei um código novo. No teste, continua 123456.');
  AF.ACOES.conferirCodigo = () => {
    const v = document.getElementById('eCodigo').value.replace(/\D/g, '');
    if (v.length !== 6) { AF.aviso('O código tem 6 números.'); return; }
    if (v !== '123456') { AF.aviso('Código errado. Confira no e-mail e tente de novo.'); return; }
    const ilha = D.ilhas.find((i) => i.id === AF.estado.entrada.ilha);
    AF.acesso = { ilha: ilha.id, nome: ilha.nome, ate: Date.now() + DIAS_LEMBRAR * 864e5 };
    AF.gravar('af-acesso', AF.acesso); D.ilha = ilha.nome;
    AF.estado.entrada = { passo: 'ilha', ilha: '' }; AF.desenhar();
  };
  AF.ACOES.sairAparelho = () => { AF.gravar('af-acesso', null); AF.gravar('af-formador', null); AF.acesso = null; AF.formador = null; location.hash = '#/inicio'; AF.desenhar(); };

  AF.TELAS.inicio = () => {
    const hora = new Date().getHours();
    const saud = hora < 12 ? 'Bom dia' : (hora < 18 ? 'Boa tarde' : 'Boa noite');
    const pedidos = D.pessoas.filter((p) => p.pedido);
    const semRelatorio = D.encontros.filter((e) => e.data < AF.hoje() && !(e.relatorio && e.relatorio.feito));
    const proximos = D.encontros.filter((e) => e.data >= AF.hoje()).sort((a, b) => a.data.localeCompare(b.data));
    return {
      titulo: 'Início do Formador', lugar: 'inicio', caminho: [],
      html: (AF.ehAniversario(AF.formador.id)
          ? '<div class="af-aniver">' + guia(AF.figAniversario(AF.formador.id), '<b>Feliz aniversário, ' + esc(AF.formador.nome.split(' ')[0]) + '! 🎉</b> A Secretaria Municipal de Educação deseja um dia muito especial, com saúde, alegria e muitas conquistas. Obrigado por tudo o que você faz pela formação da nossa Rede!') + '</div>'
          : guia(hora < 12 ? 'bom-dia' : (hora < 18 ? 'boa-tarde' : 'boa-noite'), '<b>' + saud + ', ' + esc(AF.formador.nome.split(' ')[0]) + '!</b> O que você quer fazer hoje? Toque num dos cartões. O menu ☰ lá em cima também leva a todos os lugares.')) +
        '<div class="tool-grid">' +
          cartao('#/presenca', 'qr-code', 'Registrar presença', 'Ler o QR do crachá no encontro ou no evento.', true) +
          cartao('#/correcoes', 'comunicado', 'Correções', AF.correcoesAbertas() ? AF.correcoesAbertas() + (AF.correcoesAbertas() === 1 ? ' pedido aguardando' : ' pedidos aguardando') + ' o seu grupo.' : 'Pedidos das escolas para o seu grupo.', AF.correcoesAbertas() > 0) +
          cartao('#/encontro/novo', 'area-formador-05', 'Marcar um encontro', 'O Tangará pergunta uma coisa de cada vez.') +
          cartao('#/grupo', 'area-formador-04', 'Ver meu grupo', 'As pessoas das suas formações, com certificados e presenças.') +
          cartao('#/eventos', 'gerar-evento', 'Organizar um evento', 'Seminário, semana pedagógica e outros eventos.') +
          cartao('#/material', 'documentos', 'Pedir material', 'Pedido para a logística, pronto para o 1Doc.') +
          cartao('#/gerar', 'certificados-gerados', 'Gerar certificados', 'Revisar e encaminhar os certificados aos servidores.') +
          cartao('#/calendario', 'calendario', 'Calendário e planner', 'As datas que vêm e as suas tarefas.') +
        '</div>' +
        (pedidos.length || semRelatorio.length ? painel('Precisa de você', 'Para resolver',
          pedidos.map((p) => '<div class="af-pedido"><p><b>' + esc(p.escola) + '</b> pediu correção para <b>' + esc(p.nome) + '</b>: "' + esc(p.pedido) + '"</p>' +
            '<span class="af-quando">Pedido de correção · hoje</span>' + acoes(link('#/pessoa/' + p.id, 'Ver e responder')) + '</div>').join('') +
          semRelatorio.map((e) => '<div class="af-pedido"><p>Falta o <b>relatório do encontro</b> "' + esc(e.titulo) + '" (' + AF.dataBR(e.data) + ').</p>' +
            acoes(link('#/relatorio/' + e.id, 'Fazer o relatório')) + '</div>').join(''),
          (pedidos.length + semRelatorio.length) + ' ' + (pedidos.length + semRelatorio.length > 1 ? 'itens' : 'item')) : '') +
        painel('Agenda', 'Próximos encontros', lista(proximos.map((e) => linha('#/encontro/' + e.id, '', e.titulo,
          esc(AF.dataBR(e.data, true)) + ' · ' + esc(e.inicio) + ' às ' + esc(e.fim) + ' · ' + esc(e.modo === 'On-line' ? 'On-line' : e.local))),
          guia('pensando', 'Nenhum encontro marcado. <a href="#/encontro/novo">Marcar um encontro</a>.')))
    };
  };

  AF.TELAS.grupo = () => {
    const { filtro, termo: t } = AF.estado.grupo;
    const termo = (t || '').trim().toLowerCase();
    const ok = (p) => (filtro === 'todos' || (filtro === 'pedido' && p.pedido) || (filtro === 'fora' && !p.emFormacao)) &&
      (!termo || p.nome.toLowerCase().includes(termo) || p.escola.toLowerCase().includes(termo));
    const achadas = D.pessoas.filter(ok);
    const chip = (v, txt) => '<button class="af-chip" type="button" data-acao="filtroGrupo" data-v="' + v + '" aria-pressed="' + (filtro === v) + '">' + txt + '</button>';
    return {
      titulo: 'Meu grupo', lugar: 'grupo', caminho: [['Meu grupo']],
      html: guia('area-formador-03', 'Aqui estão as <b>' + D.pessoas.length + ' pessoas</b> do seu grupo formativo em ' + D.ano + '. Toque num nome para ver os certificados e as presenças.') +
        '<section class="panel"><label class="af-busca"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/></svg>' +
          '<span class="sr-only">Procurar pelo nome ou pela escola</span><input id="busca" data-busca-grupo type="search" placeholder="Procurar pelo nome ou pela escola" value="' + esc(t || '') + '" autocomplete="off"></label>' +
        '<div class="af-chips">' + chip('todos', 'Todos') + chip('pedido', 'Com pedido') + chip('fora', 'Sem formação') + '</div></section>' +
        painel(D.ilha, 'Pessoas do grupo', lista(achadas.map((p) => linha('#/pessoa/' + p.id, iniciais(p.nome), p.nome, esc(p.cargo) + ' · ' + esc(p.escola),
          p.pedido ? pill('pill-waiting', 'Pedido de correção') : (!p.emFormacao ? pill('pill-muted', 'Sem formação este ano') : ''))),
          guia('sem-resultados', 'Não achei ninguém assim. Confira a escrita ou toque em <b>Todos</b>.')), achadas.length + ' de ' + D.pessoas.length) +
        redeHtml(termo) +
        '<p class="af-quando">Para trocar alguém de turma, toque no nome. Para criar uma turma, vá em <a href="#/formacoes">Formações</a>.</p>'
    };
  };
  /* Na rede toda: todas as equipes veem todos os certificados, para ajudar umas às outras nas correções */
  function redeHtml(termo) {
    if (!AF.buscarRede) return '';
    const G = AF.estado.grupo;
    if (termo.split(/\s+/).filter((w) => w.length >= 2).length < 2) {
      return painel('Rede toda', 'Procurar na rede toda', '<p class="af-quando">Para ver os certificados de <b>qualquer servidor da rede</b> (de outra equipe também), digite <b>nome e sobrenome</b> na busca acima.</p>');
    }
    if (G.redeTermo !== termo) { AF.buscarRede(termo); return painel('Rede toda', 'Na rede toda', '<p class="af-quando">Procurando na rede toda…</p>'); }
    const doGrupo = new Set(D.pessoas.map((p) => p.id));
    const fora = (D.rede || []).filter((p) => !doGrupo.has(p.id));
    return painel('Rede toda', 'Na rede toda', lista(fora.map((p) => linha('#/pessoa/' + p.id, iniciais(p.nome), p.nome, esc(p.cargo || '') + (p.escola ? ' · ' + esc(p.escola) : ''),
      pill('pill-info', p.certificados.length + (p.certificados.length === 1 ? ' certificado' : ' certificados')))),
      '<p class="af-quando">' + (G.redeErro ? esc(G.redeErro) : 'Ninguém mais com esse nome na rede.') + '</p>'), String(fora.length));
  }

  AF.TELAS.pessoa = (partes) => {
    const p = AF.pessoa(partes[1]);
    if (!p) return { titulo: 'Pessoa', lugar: 'grupo', caminho: [['Meu grupo', '#/grupo'], ['Pessoa']], html: guia('404', 'Não encontrei essa pessoa. Volte para <a href="#/grupo">Meu grupo</a>.') };
    const certs = p.certificados.length ? p.certificados.map((c) =>
      AF.certLinha({ titulo: c.evento, meta: c.data + ' · ' + c.horas + (p.rede && c.responsavel ? ' · ' + c.responsavel : ''),
        botoes: [{ acao: 'teste', txt: 'Ver', extra: ' data-t="abrir" data-id="' + esc(c.id || '') + '"' }, { acao: 'teste', txt: 'Baixar', extra: ' data-t="baixar" data-id="' + esc(c.id || '') + '"' }, { acao: 'teste', txt: 'Corrigir', extra: ' data-t="corrigir"' }] })).join('')
      : guia('certificados-emitido', esc(p.nome.split(' ')[0]) + ' ainda não tem certificado em ' + D.ano + '.');
    return {
      titulo: p.nome.split(' ')[0], lugar: 'grupo', caminho: [['Meu grupo', '#/grupo'], [p.nome]],
      html: '<section class="panel"><div class="af-pessoa-topo"><span class="af-ini grande">' + esc(iniciais(p.nome)) + '</span><div><h2>' + esc(p.nome) + '</h2><p>' + esc(p.cargo) + ' · ' + esc(p.escola) + '</p></div></div>' +
          '<div class="af-trocar-turma"><p class="af-rotulo">Turmas</p>' +
          lista(AF.turmasDe(p).map((t) => '<div class="af-linha"><span><a class="af-nome" href="#/turma/' + t.id + '">' + esc(t.nome) + '</a><span class="af-sub">' + esc(t.programa) + '</span></span>' +
            '<button class="af-link af-tirar" type="button" data-acao="tirarTurma" data-t="' + t.id + '">Tirar desta turma</button></div>'), '<p class="af-quando">Sem turma no momento.</p>') +
          (D.turmas.some((t) => !AF.estaNa(p, t.id)) ? AF.campo('Pôr em outra turma', '<select id="pTurma"><option value="">Escolha a turma…</option>' + D.turmas.filter((t) => !AF.estaNa(p, t.id)).map((t) => '<option value="' + t.id + '">' + esc(t.nome) + ' · ' + esc(t.programa) + '</option>').join('') + '</select>') +
          '<label class="check"><input type="checkbox" id="pSair"' + (AF.turmasDe(p).length ? '' : ' disabled') + '><span>Sair das outras turmas (trocar de turma)<small>Sem marcar, a pessoa fica nas duas.</small></span></label>' +
          acoes(AF.botao('porTurma', 'Pôr na turma', 'button-ghost')) : '') + '</div></section>' +
        (p.pedido ? guia('atencao', 'A escola pediu uma correção. Confira e escolha <b>Corrigir</b> ou <b>Não procede</b>.') + '<div class="af-pedido"><p><b>Pedido da escola</b><br>"' + esc(p.pedido) + '"</p>' +
          acoes(AF.botao('teste', 'Corrigir', 'button-primary', ' data-t="corrigir"'), AF.botao('teste', 'Não procede', 'button-ghost', ' data-t="naoprocede"')) + '</div>' : '') +
        painel('Certificados', 'Certificados de ' + D.ano, '<div class="af-cl-lista">' + certs + '</div>', p.certificados.length ? String(p.certificados.length) : '') +
        painel('Presenças', 'Encontros em que esteve', p.presencas.length ? lista(p.presencas.map((x) => '<div class="af-linha">' + pill('pill-ok', 'Presente') + '<span>' + esc(x) + '</span></div>'))
          : guia('presenca', 'Nenhuma presença registrada este ano.'))
    };
  };

  /* ações */
  AF.ACOES.entrar = (el) => {
    AF.formador = D.formadores.find((x) => x.id === el.dataset.id);
    AF.gravar('af-formador', AF.formador);
    location.hash = '#/inicio'; AF.desenhar();
  };
  AF.ACOES.porTurma = () => {
    const p = AF.pessoa(location.hash.split('/')[2]); const t = AF.turma(document.getElementById('pTurma').value);
    if (!t) { AF.aviso('Escolha a turma na lista.'); return; }
    const sair = document.getElementById('pSair').checked;
    p.turmas = sair ? [t.id] : (p.turmas || []).concat(t.id);
    AF.registrar((sair ? 'passou ' : 'pôs ') + p.nome + (sair ? ' para a turma ' : ' também na turma ') + t.nome);
    AF.aviso(p.nome.split(' ')[0] + (sair ? ' agora está só na turma ' : ' agora está também na turma ') + t.nome + '.'); AF.desenhar(true);
  };
  AF.ACOES.tirarTurma = (el) => {
    const p = AF.pessoa(location.hash.split('/')[2]); const t = AF.turma(el.dataset.t);
    p.turmas = (p.turmas || []).filter((x) => x !== t.id); AF.registrar('tirou ' + p.nome + ' da turma ' + t.nome);
    AF.aviso(p.nome.split(' ')[0] + ' saiu da turma ' + t.nome + '. Continua no seu grupo.'); AF.desenhar(true);
  };
  AF.ACOES.filtroGrupo = (el) => { AF.estado.grupo.filtro = el.dataset.v; AF.desenhar(true); };
  AF.ACOES.teste = (el) => AF.aviso({
    abrir: 'No teste o certificado não abre: os dados são de exemplo.', baixar: 'No teste o certificado não baixa: os dados são de exemplo.',
    corrigir: 'Corrigir chega quando ligarmos o Apps Script.', naoprocede: 'Responder pedidos chega quando ligarmos o Apps Script.'
  }[el.dataset.t] || 'Chega quando ligarmos o Apps Script.');
  AF.AREA = 'formador'; // Funções adicionais: tela em funcoes.js, igual à da Escola
})(window.AF);
