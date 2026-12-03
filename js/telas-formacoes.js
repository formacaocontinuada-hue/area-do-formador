/* Formações: turmas, encontros (assistente), relatório do encontro, atividades a distância, planejamento */
(function (AF) {
  'use strict';
  const { D, esc, iniciais, guia, cartao, painel, linha, lista, pill, botao, link, acoes, campo } = AF;
  const minhas = () => D.turmas.filter((t) => t.formador === AF.formador.id);
  const encontrosDa = (tid) => D.encontros.filter((e) => e.turma === tid).sort((a, b) => a.data.localeCompare(b.data));
  const pessoasDa = (tid) => D.pessoas.filter((p) => AF.estaNa(p, tid));
  const situacaoRel = (e) => e.relatorio && e.relatorio.feito ? pill('pill-ok', 'Relatório feito')
    : (e.data < AF.hoje() ? pill('pill-waiting', 'Falta o relatório') : pill('pill-muted', 'Marcado'));
  const linhaEncontro = (e) => linha('#/encontro/' + e.id, '', e.titulo, esc(AF.dataBR(e.data, true)) + ' · ' + esc(e.inicio) + ' às ' + esc(e.fim) + ' · ' + esc(e.modo), situacaoRel(e));

  /* Formações (início do lugar) */
  AF.TELAS.formacoes = () => {
    const proximos = D.encontros.filter((e) => e.data >= AF.hoje()).sort((a, b) => a.data.localeCompare(b.data));
    const feitos = D.encontros.filter((e) => e.data < AF.hoje()).sort((a, b) => b.data.localeCompare(a.data));
    return {
      titulo: 'Formações', lugar: 'formacoes', caminho: [['Formações']],
      html: guia('area-formador-05', 'Aqui ficam as suas <b>turmas</b>, os <b>encontros</b> e o que vem depois deles. O que você quer fazer?') +
        '<div class="tool-grid">' +
          cartao('#/encontro/novo', 'calendario', 'Marcar um encontro', 'Presencial ou on-line. O Tangará pergunta uma coisa de cada vez.', true) +
          cartao('#/atividades', 'cursos', 'Atividades a distância', 'Leituras e tarefas para fazer em casa, com aviso no e-mail.') +
          cartao('#/planejamento', 'pensando', 'Planejamento do ano', 'As regras do ano e o andamento das suas turmas.') +
        '</div>' +
        painel('Turmas', 'Turmas do grupo', lista(D.turmas.map((t) => linha('#/turma/' + t.id, '', t.nome, esc(t.programa) + ' · ' + pessoasDa(t.id).length + (pessoasDa(t.id).length === 1 ? ' pessoa · ' : ' pessoas · ') + esc(AF.formadorPorId(t.formador).nome),
          t.formador === AF.formador.id ? pill('pill-info', 'Sua turma') : ''))) + acoes(link('#/turma/nova', 'Criar turma'))) +
        painel('Agenda', 'Próximos encontros', lista(proximos.map(linhaEncontro), '<p class="af-quando">Nenhum encontro marcado.</p>')) +
        painel('Já aconteceram', 'Encontros feitos', lista(feitos.map(linhaEncontro), '<p class="af-quando">Nenhum ainda.</p>'))
    };
  };

  /* Turma */
  AF.TELAS.turma = (partes) => {
    if (partes[1] === 'nova') return criarTurma();
    const t = AF.turma(partes[1]);
    if (!t) return { titulo: 'Turma', lugar: 'formacoes', caminho: [['Formações', '#/formacoes'], ['Turma']], html: guia('404', 'Não achei essa turma.') };
    const ps = pessoasDa(t.id); const es = encontrosDa(t.id); const as = D.atividades.filter((a) => a.turma === t.id);
    return {
      titulo: t.nome, lugar: 'formacoes', caminho: [['Formações', '#/formacoes'], [t.nome]],
      html: '<section class="panel"><p class="kicker">' + esc(t.programa) + '</p><h2 class="af-h2">' + esc(t.nome) + '</h2>' +
        '<p class="af-quando">Formadora: ' + esc(AF.formadorPorId(t.formador).nome) + ' · ' + ps.length + (ps.length === 1 ? ' pessoa · ' : ' pessoas · ') + es.length + (es.length === 1 ? ' encontro' : ' encontros') + '</p>' +
        acoes(link('#/encontro/novo/' + t.id, 'Marcar encontro desta turma'), link('#/atividades/nova/' + t.id, 'Nova atividade a distância', 'button-ghost')) + '</section>' +
        painel('Pessoas', 'Quem está na turma', lista(ps.map((p) => linha('#/pessoa/' + p.id, iniciais(p.nome), p.nome, esc(p.cargo) + ' · ' + esc(p.escola))), '<p class="af-quando">Ninguém ainda.</p>') +
          acoes(link('#/turma/nova/' + t.id, 'Pôr ou tirar pessoas', 'button-ghost')), String(ps.length)) +
        painel('Encontros', 'Encontros da turma', lista(es.map(linhaEncontro), '<p class="af-quando">Nenhum encontro ainda.</p>')) +
        painel('A distância', 'Atividades a distância', lista(as.map((a) => linha('', '', a.titulo, 'Prazo ' + esc(AF.dataBR(a.prazo)) + ' · ' + a.horas + ' h · ' + a.entregues + ' de ' + ps.length + ' entregaram')), '<p class="af-quando">Nenhuma atividade.</p>'))
    };
  };

  /* Criar turma (ou pôr/tirar pessoas de uma turma), uma pergunta de cada vez */
  function criarTurma() {
    const partes = location.hash.replace(/^#\/?/, '').split('/');
    const editar = partes[2] ? AF.turma(partes[2]) : null;
    let N = AF.estado.novaTurma;
    const chave = editar ? editar.id : 'nova';
    if (!N || N.chave !== chave) {
      N = AF.estado.novaTurma = editar
        ? { chave, passo: 3, programa: editar.programa, nome: editar.nome, formador: editar.formador, pessoas: pessoasDa(editar.id).map((p) => p.id) }
        : { chave, passo: 0, programa: '', nome: '', formador: AF.formador.id, pessoas: [] };
    }
    const opcao = (campo, v, titulo, sub) => '<button type="button" class="af-opcao' + (N[campo] === v ? ' escolhida' : '') + '" data-acao="turmaEscolher" data-campo="' + campo + '" data-v="' + esc(v) + '"><b>' + esc(titulo) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</button>';
    const TOTAL = 5; let fig = 'pensando', pergunta, conteudo;
    switch (N.passo) {
      case 0: fig = 'area-formador-05'; pergunta = 'A turma é de <b>qual formação</b>?<br><small>A lista vem das formações do seu grupo em ' + D.ano + '.</small>';
        conteudo = '<div class="af-opcoes">' + (D.regras.programas || []).map((pr) => opcao('programa', pr, pr)).join('') + '</div>' +
          campo((D.regras.programas || []).length ? 'Não está na lista? Escreva' : 'Nome da formação ou do programa', '<input type="text" id="tProg" maxlength="80" value="' + esc(D.regras.programas && D.regras.programas.includes(N.programa) ? '' : N.programa) + '" placeholder="Ex.: ProLEEI">') +
          acoes(botao('turmaProgOutro', 'Continuar', 'button-ghost')); break;
      case 1: fig = 'editar-perfil'; pergunta = 'Qual o <b>nome da turma</b>? Pode ser a etapa e o turno, por exemplo "Berçário — manhã".';
        conteudo = campo('Nome da turma', '<input type="text" id="tNome" maxlength="60" value="' + esc(N.nome) + '" placeholder="Ex.: Berçário — manhã">') + acoes(botao('turmaSeguir', 'Continuar')); break;
      case 2: fig = 'area-formador-02'; pergunta = '<b>Quem vai ser a formadora</b> desta turma? Já deixei você marcada.';
        conteudo = '<div class="af-opcoes">' + D.formadores.map((f) => opcao('formador', f.id, f.nome + (f.id === AF.formador.id ? ' (você)' : ''), f.funcao)).join('') + '</div>'; break;
      case 3: fig = 'area-formador-04'; pergunta = (editar ? 'Marque <b>quem fica</b> na turma ' + esc(editar.nome) + '. Desmarque para tirar.' : '<b>Quem participa</b> da turma? Procure pelo nome e vá marcando.') + '<br><small>As pessoas vêm do seu grupo formativo. Uma pessoa pode ficar em mais de uma turma: você decide.</small>';
        conteudo = '<section class="panel"><label class="af-busca"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/></svg>' +
          '<span class="sr-only">Procurar pelo nome ou pela escola</span><input type="search" data-filtra="listaTurma" placeholder="Procurar pelo nome ou pela escola" autocomplete="off"></label>' +
          '<div id="listaTurma" class="af-lista af-marcar">' + D.pessoas.map((p) => {
            const outras = AF.turmasDe(p).filter((x) => !editar || x.id !== editar.id);
            return '<label class="af-linha" data-busca="' + esc((p.nome + ' ' + p.escola).toLowerCase()) + '"><input type="checkbox" data-pessoa="' + p.id + '"' + (N.pessoas.includes(p.id) ? ' checked' : '') + '>' +
              '<span class="af-ini">' + esc(iniciais(p.nome)) + '</span><span><span class="af-nome">' + esc(p.nome) + '</span><span class="af-sub">' + esc(p.cargo) + ' · ' + esc(p.escola) + '</span>' +
              (outras.length ? '<span class="af-sub af-aviso-turma">Já está em ' + esc(outras.map((x) => x.nome).join(', ')) + '. Se marcar, fica também nesta.</span>' : '') + '</span></label>';
          }).join('') + '</div></section>' +
          acoes(botao('turmaSeguir', editar ? 'Continuar' : 'Continuar')); break;
      default: {
        fig = 'concluido'; pergunta = 'Confira e toque em <b>' + (editar ? 'Guardar as mudanças' : 'Criar a turma') + '</b>.';
        const nomes = N.pessoas.map((id) => AF.pessoa(id).nome);
        conteudo = '<section class="panel"><dl class="data-list">' +
          [['Programa', N.programa], ['Turma', N.nome], ['Formadora', AF.formadorPorId(N.formador).nome], ['Pessoas', nomes.length ? nomes.length + ': ' + nomes.join(', ') : 'Ninguém ainda (pode pôr depois)']]
            .map((r) => '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>').join('') + '</dl></section>' +
          acoes(botao('turmaCriar', editar ? 'Guardar as mudanças' : 'Criar a turma'));
      }
    }
    const caminho = editar ? [['Formações', '#/formacoes'], [editar.nome, '#/turma/' + editar.id], ['Pôr ou tirar pessoas']] : [['Formações', '#/formacoes'], ['Criar turma']];
    const voltaMin = editar ? 3 : 0;
    return {
      titulo: editar ? 'Pessoas da turma' : 'Criar turma', lugar: 'formacoes', caminho,
      html: (editar ? '' : '<p class="af-passos">Passo ' + Math.min(N.passo + 1, TOTAL) + ' de ' + TOTAL + ' ' + AF.barra(N.passo + 1, TOTAL) + '</p>') +
        guia(fig, pergunta) + conteudo +
        (N.passo > voltaMin ? acoes(botao('turmaVoltar', '‹ Voltar uma pergunta', 'button-ghost')) : '')
    };
  }
  function lerMarcadas() {
    const N = AF.estado.novaTurma; const caixas = document.querySelectorAll('#listaTurma [data-pessoa]');
    if (caixas.length) N.pessoas = Array.from(caixas).filter((c) => c.checked).map((c) => c.dataset.pessoa);
  }
  AF.ACOES.turmaParaEncontro = (el) => { AF.estado.novaTurma = null; AF.estado.turmaParaEncontro = (el && el.dataset.id) || 'encontro'; location.hash = '#/turma/nova'; };
  AF.ACOES.turmaProgOutro = () => {
    const v = ((document.getElementById('tProg') || {}).value || '').trim();
    if (!v) { AF.aviso('Escreva o nome da formação ou do programa.'); return; }
    const N = AF.estado.novaTurma; N.programa = v; N.passo++; AF.desenhar();
  };
  AF.ACOES.turmaEscolher = (el) => { const N = AF.estado.novaTurma; N[el.dataset.campo] = el.dataset.v; N.passo++; AF.desenhar(); };
  AF.ACOES.turmaVoltar = () => { lerMarcadas(); const N = AF.estado.novaTurma; N.passo = Math.max(0, N.passo - 1); AF.desenhar(); };
  AF.ACOES.turmaSeguir = () => {
    const N = AF.estado.novaTurma;
    if (N.passo === 1) {
      const nome = document.getElementById('tNome').value.trim();
      if (!nome) { AF.aviso('Escreva o nome da turma.'); return; }
      if (D.turmas.some((t) => t.nome.toLowerCase() === nome.toLowerCase() && t.programa === N.programa)) { AF.aviso('Já existe uma turma com esse nome neste programa.'); return; }
      N.nome = nome;
    }
    if (N.passo === 3) lerMarcadas();
    N.passo++; AF.desenhar();
  };
  AF.ACOES.turmaCriar = () => {
    const N = AF.estado.novaTurma;
    let t = N.chave !== 'nova' ? AF.turma(N.chave) : null;
    if (!t) { t = { id: AF.novoId('t'), nome: N.nome, programa: N.programa, formador: N.formador }; D.turmas.push(t); }
    D.pessoas.forEach((p) => {
      p.turmas = (p.turmas || []).filter((x) => x !== t.id);
      if (N.pessoas.includes(p.id)) p.turmas.push(t.id);
    });
    AF.registrar((N.chave === 'nova' ? 'criou a turma ' : 'mudou as pessoas da turma ') + t.nome + ' (' + N.pessoas.length + ' pessoas)');
    AF.estado.novaTurma = null;
    if (N.chave === 'nova' && AF.estado.turmaParaEncontro) {
      const volta = AF.estado.turmaParaEncontro; AF.estado.turmaParaEncontro = false; AF.estado.novo = null;
      if (volta === 'atividade') { AF.aviso('Turma criada! Agora vamos criar a atividade.'); location.hash = '#/atividades/nova/' + t.id; return; }
      AF.aviso('Turma criada! Agora vamos marcar o encontro.'); location.hash = '#/encontro/novo/' + t.id; return;
    }
    AF.aviso(N.chave === 'nova' ? 'Turma criada!' : 'Mudanças guardadas.');
    location.hash = '#/turma/' + t.id;
  };

  /* Encontro */
  AF.TELAS.encontro = (partes) => {
    if (partes[1] === 'novo') return assistente(partes[2]);
    const e = AF.encontro(partes[1]);
    if (!e) return { titulo: 'Encontro', lugar: 'formacoes', caminho: [['Formações', '#/formacoes'], ['Encontro']], html: guia('404', 'Não achei esse encontro.') };
    const t = AF.turma(e.turma); const total = pessoasDa(t.id).length;
    const passou = e.data < AF.hoje();
    return {
      titulo: 'Encontro', lugar: 'formacoes', caminho: [['Formações', '#/formacoes'], [t.nome, '#/turma/' + t.id], [e.titulo]],
      html: (passou && !(e.relatorio && e.relatorio.feito) ? guia('atencao', 'Este encontro já aconteceu e <b>falta o relatório</b>. Leva poucos minutos.') : '') +
        '<section class="panel"><p class="kicker">' + esc(t.programa) + ' · ' + esc(t.nome) + '</p><h2 class="af-h2">' + esc(e.titulo) + '</h2>' +
        '<dl class="data-list"><div><dt>Dia</dt><dd>' + esc(AF.dataBR(e.data, true)) + '</dd></div><div><dt>Horário</dt><dd>' + esc(e.inicio) + ' às ' + esc(e.fim) + '</dd></div>' +
        '<div><dt>Como</dt><dd>' + esc(e.modo) + '</dd></div><div><dt>Onde</dt><dd>' + esc(e.local) + '</dd></div>' +
        '<div><dt>Presenças</dt><dd>' + e.presentes.length + ' de ' + total + ' ' + AF.barra(e.presentes.length, total) + '</dd></div>' +
        '<div><dt>Relatório</dt><dd>' + situacaoRel(e) + '</dd></div></dl></section>' +
        '<div class="tool-grid">' +
          cartao('#/presenca/' + e.id, 'qr-code', 'Registrar presença', 'Ler o QR do crachá das pessoas da turma.', !passou) +
          cartao('#/relatorio/' + e.id, 'relatorios', 'Relatório do encontro', e.relatorio && e.relatorio.feito ? 'Feito. Toque para ver.' : 'No modelo pronto da coordenação.', passou && !(e.relatorio && e.relatorio.feito)) +
        '</div>'
    };
  };

  /* Assistente: marcar um encontro, uma pergunta de cada vez */
  const PASSOS = 6;
  function assistente(prefTurma) {
    let N = AF.estado.novo;
    if (!N || N.pref !== (prefTurma || '')) {
      N = AF.estado.novo = { pref: prefTurma || '', passo: prefTurma ? 1 : 0, turma: prefTurma || '', modo: '', data: '', inicio: '13:00', fim: '17:00', local: '', titulo: '' };
    }
    const t = N.turma ? AF.turma(N.turma) : null;
    const horas = []; for (let h = 7; h <= 21; h++) { horas.push(String(h).padStart(2, '0') + ':00'); if (h < 21) horas.push(String(h).padStart(2, '0') + ':30'); }
    const sel = (id, v) => '<select id="' + id + '">' + horas.map((h) => '<option' + (h === v ? ' selected' : '') + '>' + h + '</option>').join('') + '</select>';
    const opcao = (campo, v, titulo, sub) => '<button type="button" class="af-opcao' + (N[campo] === v ? ' escolhida' : '') + '" data-acao="novoEscolher" data-campo="' + campo + '" data-v="' + esc(v) + '"><b>' + esc(titulo) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</button>';
    const lugares = [...new Set(D.pessoas.map((p) => p.escola))].concat(['Auditório da SEMEC']);
    const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
    let pergunta, conteudo, fig = 'pensando';

    switch (N.passo) {
      case 0: fig = 'area-formador-04'; pergunta = 'Para <b>qual turma</b> é o encontro?';
        if (!D.turmas.length) {
          fig = 'area-formador-05'; pergunta = 'O encontro é sempre de uma <b>turma</b>, e o seu grupo ainda não tem nenhuma.<br><small>Crie a turma primeiro (leva um minuto). Depois eu volto aqui com ela já escolhida.</small>';
          conteudo = acoes(botao('turmaParaEncontro', 'Criar a turma agora'), link('#/formacoes', 'Agora não', 'button-ghost')); break;
        }
        conteudo = '<div class="af-opcoes">' + D.turmas.map((x) => opcao('turma', x.id, x.nome, x.programa + (x.formador === AF.formador.id ? ' · sua turma' : ''))).join('') + '</div>' +
          acoes(botao('turmaParaEncontro', '+ Criar outra turma', 'button-ghost')); break;
      case 1: fig = 'area-formador-05'; pergunta = 'Vai ser <b>presencial</b> ou <b>on-line</b>?';
        conteudo = '<div class="af-opcoes">' + opcao('modo', 'Presencial', 'Presencial', 'Todo mundo no mesmo lugar') + opcao('modo', 'On-line', 'On-line', 'Pelo Google Meet') + '</div>'; break;
      case 2: fig = 'calendario'; pergunta = 'Em <b>que dia</b>?';
        conteudo = campo('Dia do encontro', '<input type="date" id="novoData" value="' + esc(N.data) + '" min="' + AF.hoje() + '">') + acoes(botao('novoSeguir', 'Continuar')); break;
      case 3: fig = 'prazo'; pergunta = 'Que <b>horas</b> começa e que horas termina?';
        conteudo = '<div class="af-dois">' + campo('Começa', sel('novoInicio', N.inicio)) + campo('Termina', sel('novoFim', N.fim)) + '</div>' + acoes(botao('novoSeguir', 'Continuar')); break;
      case 4: fig = N.modo === 'On-line' ? 'comunicado' : 'area-formador-03';
        pergunta = N.modo === 'On-line' ? 'Qual o <b>link da reunião</b>? Se ainda não tiver, pode deixar em branco.' : '<b>Onde</b> vai ser?';
        conteudo = (N.modo === 'On-line'
          ? campo('Link do Google Meet', '<input type="url" id="novoLocal" placeholder="https://meet.google.com/..." value="' + esc(N.local.startsWith('http') ? N.local : '') + '">', 'O link vai no e-mail de aviso para a turma.')
          : campo('Lugar', '<select id="novoLocal">' + lugares.map((l) => '<option' + (l === N.local ? ' selected' : '') + '>' + esc(l) + '</option>').join('') + '</select>')) +
          acoes(botao('novoSeguir', 'Continuar')); break;
      case 5: fig = 'editar-perfil'; pergunta = 'Que <b>nome</b> damos ao encontro? Deixei uma sugestão, pode mudar.';
        if (!N.titulo && t && N.data) N.titulo = 'Encontro de ' + MESES[Number(N.data.slice(5, 7)) - 1] + ' — ' + t.nome.split(' — ')[0];
        conteudo = campo('Nome do encontro', '<input type="text" id="novoTitulo" maxlength="80" value="' + esc(N.titulo) + '">') + acoes(botao('novoSeguir', 'Continuar')); break;
      default: fig = 'concluido'; pergunta = 'Confira se está tudo certo e toque em <b>Marcar o encontro</b>.';
        conteudo = '<section class="panel"><dl class="data-list">' +
          [['Turma', t ? t.nome : ''], ['Como', N.modo], ['Dia', AF.dataBR(N.data, true)], ['Horário', N.inicio + ' às ' + N.fim], ['Onde', N.local || 'Link a definir'], ['Nome', N.titulo]]
            .map((r) => '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>').join('') + '</dl></section>' +
          acoes(botao('novoMarcar', 'Marcar o encontro')) + '<p class="af-quando">As pessoas da turma recebem o aviso no e-mail.</p>';
    }
    return {
      titulo: 'Marcar um encontro', lugar: 'formacoes', caminho: [['Formações', '#/formacoes'], ['Marcar um encontro']],
      html: '<p class="af-passos">Passo ' + Math.min(N.passo + 1, PASSOS + 1) + ' de ' + (PASSOS + 1) + ' ' + AF.barra(N.passo + 1, PASSOS + 1) + '</p>' +
        guia(fig, pergunta) + conteudo +
        (N.passo > 0 ? acoes(botao('novoVoltar', '‹ Voltar uma pergunta', 'button-ghost')) : '')
    };
  }
  AF.ACOES.novoEscolher = (el) => {
    const N = AF.estado.novo; N[el.dataset.campo] = el.dataset.v;
    if (el.dataset.campo === 'modo') N.local = el.dataset.v === 'On-line' ? '' : N.local;
    N.passo++; AF.desenhar();
  };
  AF.ACOES.novoVoltar = () => { AF.estado.novo.passo = Math.max(0, AF.estado.novo.passo - 1); AF.desenhar(); };
  AF.ACOES.novoSeguir = () => {
    const N = AF.estado.novo; const v = (id) => (document.getElementById(id) || {}).value || '';
    if (N.passo === 2) { if (!v('novoData')) { AF.aviso('Escolha o dia.'); return; } N.data = v('novoData'); N.titulo = ''; }
    if (N.passo === 3) { if (v('novoFim') <= v('novoInicio')) { AF.aviso('O fim precisa ser depois do começo.'); return; } N.inicio = v('novoInicio'); N.fim = v('novoFim'); }
    if (N.passo === 4) N.local = N.modo === 'On-line' ? (v('novoLocal').trim() || 'Google Meet (o link vai no e-mail)') : v('novoLocal');
    if (N.passo === 5) { if (!v('novoTitulo').trim()) { AF.aviso('Escreva um nome para o encontro.'); return; } N.titulo = v('novoTitulo').trim(); }
    N.passo++; AF.desenhar();
  };
  AF.ACOES.novoMarcar = () => {
    const N = AF.estado.novo; const id = AF.novoId('e');
    D.encontros.push({ id, turma: N.turma, titulo: N.titulo, data: N.data, inicio: N.inicio, fim: N.fim, modo: N.modo, local: N.local, presentes: [], relatorio: null });
    AF.registrar('marcou o encontro ' + N.titulo);
    AF.estado.novo = null;
    AF.aviso(AF.modoTeste === false ? 'Encontro marcado!' : 'Encontro marcado! No teste o e-mail de aviso não é enviado.');
    location.hash = '#/encontro/' + id;
  };

  /* Relatório do encontro (modelo da coordenação) */
  const PERGUNTAS = [
    ['trabalhado', 'O que foi trabalhado no encontro', 'Tema, objetivos e atividades realizadas.'],
    ['participacao', 'Como o grupo participou', 'Interesse, falas, dúvidas e o que chamou a atenção.'],
    ['encaminhamentos', 'Encaminhamentos', 'O que fica combinado para o próximo encontro.']
  ];
  AF.TELAS.relatorio = (partes) => {
    const e = AF.encontro(partes[1]);
    if (!e) return { titulo: 'Relatório', lugar: 'formacoes', caminho: [['Formações', '#/formacoes'], ['Relatório']], html: guia('404', 'Não achei esse encontro.') };
    const t = AF.turma(e.turma); const total = pessoasDa(t.id).length;
    const R = e.relatorio || (e.relatorio = { feito: false, texto: {}, foto: '' });
    R.texto = R.texto || {};
    const cab = '<section class="panel"><p class="kicker">Relatório do encontro</p><h2 class="af-h2">' + esc(e.titulo) + '</h2>' +
      '<dl class="data-list"><div><dt>Turma</dt><dd>' + esc(t.nome) + ' · ' + esc(t.programa) + '</dd></div><div><dt>Dia e horário</dt><dd>' + esc(AF.dataBR(e.data, true)) + ' · ' + esc(e.inicio) + ' às ' + esc(e.fim) + '</dd></div>' +
      '<div><dt>Onde</dt><dd>' + esc(e.modo) + ' · ' + esc(e.local) + '</dd></div><div><dt>Presenças</dt><dd>' + e.presentes.length + ' de ' + total + ' (vem do registro de presença)</dd></div>' +
      '<div><dt>Formadora</dt><dd>' + esc(AF.formadorPorId(t.formador).nome) + '</dd></div></dl></section>';
    const caminho = [['Formações', '#/formacoes'], [e.titulo, '#/encontro/' + e.id], ['Relatório']];
    if (R.feito) {
      return {
        titulo: 'Relatório do encontro', lugar: 'formacoes', caminho,
        html: guia('concluido', 'Relatório <b>concluído</b>. A coordenação já consegue ver.') + cab +
          PERGUNTAS.map((q) => painel('Relatório', q[1], '<p>' + esc(R.texto[q[0]] || '—') + '</p>')).join('') +
          (R.foto ? painel('Registro', 'Foto do grupo', '<img class="af-foto-grupo" src="' + R.foto + '" alt="Foto do grupo no encontro">') : '') +
          acoes(botao('teste', 'Baixar em PDF', 'button-primary', ' data-t="pdf"'), botao('editarRelatorio', 'Corrigir o relatório', 'button-ghost'))
      };
    }
    return {
      titulo: 'Relatório do encontro', lugar: 'formacoes', caminho,
      html: guia('relatorios', 'Este é o <b>modelo da coordenação</b>. A parte de cima já vem preenchida. Escreva com calma: dá para <b>guardar</b> e terminar depois.') + cab +
        '<section class="panel af-form">' +
        PERGUNTAS.map((q) => campo(q[1], '<textarea id="r_' + q[0] + '" rows="4" placeholder="' + esc(q[2]) + '">' + esc(R.texto[q[0]] || '') + '</textarea>')).join('') +
        campo('Foto do grupo', '<input type="file" accept="image/*" data-muda="fotoRelatorio">', 'Tire uma foto do grupo ou escolha da galeria.') +
        (R.foto ? '<img class="af-foto-grupo" src="' + R.foto + '" alt="Foto do grupo escolhida">' : '') +
        '<p class="af-quando">A assinatura de presença é o próprio registro pelo QR do crachá.</p>' +
        '<label class="check"><input type="checkbox" id="r_confirmo"><span>Confirmo que as informações estão corretas.</span></label>' +
        acoes(botao('concluirRelatorio', 'Concluir o relatório'), botao('guardarRelatorio', 'Guardar e terminar depois', 'button-ghost')) + '</section>'
    };
  };
  function lerTextos(e) { PERGUNTAS.forEach((q) => { const el = document.getElementById('r_' + q[0]); if (el) e.relatorio.texto[q[0]] = el.value.trim(); }); }
  const encontroDaTela = () => AF.encontro(location.hash.split('/')[2]);
  AF.ACOES.guardarRelatorio = () => { const e = encontroDaTela(); lerTextos(e); AF.aviso('Guardado. Você pode terminar depois.'); };
  AF.ACOES.concluirRelatorio = () => {
    const e = encontroDaTela(); lerTextos(e);
    if (!e.relatorio.texto.trabalhado) { AF.aviso('Escreva pelo menos o que foi trabalhado.'); return; }
    if (!document.getElementById('r_confirmo').checked) { AF.aviso('Marque que confirma as informações.'); return; }
    e.relatorio.feito = true; AF.registrar('concluiu o relatório de ' + e.titulo); window.scrollTo(0, 0); AF.desenhar();
  };
  AF.ACOES.editarRelatorio = () => { encontroDaTela().relatorio.feito = false; AF.desenhar(); };
  AF.MUDANCAS.fotoRelatorio = (input) => {
    const e = encontroDaTela(); lerTextos(e);
    const f = input.files && input.files[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => { e.relatorio.foto = r.result; AF.desenhar(true); }; r.readAsDataURL(f);
  };

  /* Atividades a distância */
  AF.TELAS.atividades = (partes) => {
    if (partes[1] === 'nova') return novaAtividade(partes[2]);
    return {
      titulo: 'Atividades a distância', lugar: 'formacoes', caminho: [['Formações', '#/formacoes'], ['Atividades a distância']],
      html: guia('cursos', 'Atividades para as pessoas fazerem fora do encontro. Elas recebem o <b>aviso no e-mail</b> e a carga horária entra no certificado, se a regra do ano permitir.') +
        acoes(link('#/atividades/nova', 'Nova atividade')) +
        painel('A distância', 'Atividades', lista(D.atividades.map((a) => {
          const t = AF.turma(a.turma); const tot = pessoasDa(t.id).length;
          return linha('#/turma/' + t.id, '', a.titulo, esc(t.nome) + ' · prazo ' + esc(AF.dataBR(a.prazo)) + ' · ' + a.horas + ' h',
            '<span class="af-sub">' + a.entregues + ' de ' + tot + ' entregaram ' + AF.barra(a.entregues, tot) + '</span>');
        }), guia('sem-resultados', 'Nenhuma atividade ainda.')))
    };
  };
  function novaAtividade(tid) {
    if (!D.turmas.length) return {
      titulo: 'Nova atividade', lugar: 'formacoes', caminho: [['Formações', '#/formacoes'], ['Atividades a distância', '#/atividades'], ['Nova']],
      html: guia('area-formador-05', 'A atividade é sempre de uma <b>turma</b>, e o seu grupo ainda não tem nenhuma.<br><small>Crie a turma primeiro (leva um minuto). Depois eu volto aqui com ela já escolhida.</small>') +
        acoes(botao('turmaParaEncontro', 'Criar a turma agora', '', ' data-id="atividade"'), link('#/atividades', 'Agora não', 'button-ghost'))
    };
    return {
      titulo: 'Nova atividade', lugar: 'formacoes', caminho: [['Formações', '#/formacoes'], ['Atividades a distância', '#/atividades'], ['Nova']],
      html: guia('comunicado', 'Preencha e toque em <b>Criar</b>. As pessoas da turma recebem o aviso no e-mail.') +
        '<section class="panel af-form">' +
        campo('Turma', '<select id="aTurma">' + D.turmas.map((t) => '<option value="' + t.id + '"' + (t.id === tid ? ' selected' : '') + '>' + esc(t.nome) + '</option>').join('') + '</select>') +
        campo('Nome da atividade', '<input type="text" id="aTitulo" maxlength="80" placeholder="Ex.: Leitura sobre o brincar">') +
        campo('O que a pessoa precisa fazer', '<textarea id="aOrientacao" rows="4" placeholder="Explique em poucas linhas."></textarea>') +
        '<div class="af-dois">' + campo('Prazo', '<input type="date" id="aPrazo" min="' + AF.hoje() + '">') + campo('Carga horária', '<input type="number" id="aHoras" min="1" max="20" value="2">') + '</div>' +
        '<label class="check"><input type="checkbox" id="aAvisar" checked><span>Avisar as pessoas por e-mail<small>Professores recebem no e-mail @professor (obrigatório a partir de 2027). Quem não tem esse e-mail vê a atividade pela escola.</small></span></label>' +
        acoes(botao('criarAtividade', 'Criar atividade'), link('#/atividades', 'Cancelar', 'button-ghost')) + '</section>'
    };
  }
  AF.ACOES.criarAtividade = () => {
    const v = (id) => document.getElementById(id).value.trim();
    if (!v('aTitulo') || !v('aPrazo')) { AF.aviso('Preencha o nome e o prazo.'); return; }
    D.atividades.push({ id: AF.novoId('a'), turma: v('aTurma'), titulo: v('aTitulo'), orientacao: v('aOrientacao'), prazo: v('aPrazo'), horas: Number(v('aHoras')) || 1, entregues: 0 });
    AF.registrar('criou a atividade a distância ' + v('aTitulo'));
    AF.aviso(document.getElementById('aAvisar').checked ? (AF.modoTeste === false ? 'Atividade criada.' : 'Atividade criada. No teste o e-mail não é enviado.') : 'Atividade criada.');
    location.hash = '#/atividades';
  };

  /* Planejamento do ano */
  AF.TELAS.planejamento = () => {
    const R = D.regras;
    return {
      titulo: 'Planejamento do ano', lugar: 'formacoes', caminho: [['Formações', '#/formacoes'], ['Planejamento do ano']],
      html: guia('pensando', 'As <b>regras de ' + D.ano + '</b> são definidas pela coordenação, na Área do Administrador. Aqui você consulta e acompanha o andamento das turmas.') +
        painel('Regras de ' + D.ano, 'O que conta em cada certificado', R.certificados.map((c) =>
          '<div class="af-regra"><h3>' + esc(c.nome) + '</h3><dl class="data-list"><div><dt>O que soma</dt><dd>' + esc(c.soma) + '</dd></div><div><dt>Carga</dt><dd>' + esc(c.carga) + '</dd></div>' +
          '<div><dt>Quem gera</dt><dd>' + esc(c.quem) + '</dd></div><div><dt>Quando</dt><dd>' + esc(c.quando) + '</dd></div></dl></div>').join('')) +
        painel('Andamento', 'Suas turmas', lista(D.turmas.map((t) => {
          const es = encontrosDa(t.id); const feitos = es.filter((e) => e.data < AF.hoje()).length; const faltaRel = es.filter((e) => e.data < AF.hoje() && !(e.relatorio && e.relatorio.feito)).length;
          const prev = R.encontrosPrevistos;
          return linha('#/turma/' + t.id, '', t.nome, (prev ? es.length + ' de ' + prev + ' encontros previstos' : es.length + (es.length === 1 ? ' encontro marcado' : ' encontros marcados')) + ' · ' + feitos + ' já aconteceram',
            (prev ? '<span class="af-sub">' + AF.barra(es.length, prev) + '</span>' : '') + (faltaRel ? pill('pill-waiting', faltaRel + ' relatório' + (faltaRel > 1 ? 's' : '') + ' faltando') : ''));
        }), '<p class="af-quando">Nenhuma turma ainda. <a href="#/turma/nova">Criar turma</a></p>'))
    };
  };

  /* Calendário e planner (tela em agenda.js, igual à da Escola): encontros das suas turmas, eventos e datas da rede */
  AF.agendaChave = () => 'af-' + (AF.acesso ? AF.acesso.ilha : '') + '-' + (AF.formador ? AF.formador.id : '');
  AF.agendaFontes = () => D.encontros.filter((e) => { const t = AF.turma(e.turma); return t && t.formador === AF.formador.id; })
      .map((e) => ({ data: e.data, inicio: e.inicio, fim: e.fim, titulo: e.titulo, tipo: 'Encontro', onde: e.local, href: '#/encontro/' + e.id }))
    .concat(D.eventos.map((v) => ({ data: v.data, titulo: v.nome, tipo: 'Evento', onde: v.local, href: '#/evento/' + v.id })))
    .concat((D.calendario || []).map((c) => ({ data: c.data, titulo: c.o, tipo: c.tipo })));
  AF.agendaTarefasIniciais = () => AF.modoTeste === false ? [] : [
    { texto: 'Mandar o relatório do encontro de dezembro', data: '2026-12-15' },
    { texto: 'Conferir a presença antes de gerar os certificados', data: '' }
  ];
})(window.AF);
