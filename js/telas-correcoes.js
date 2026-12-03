/*
  CORREÇÕES — os pedidos que as escolas fazem e que são do seu grupo.
  O grupo confere e decide aqui mesmo: corrigir (inclusive o verso), não procede ou passar para o administrador.
  Ao corrigir, o certificado novo sai sozinho em até 5 minutos e a escola vê a resposta.
  Etapa II e certificado de coordenador ficam com o administrador (aqui só dá para acompanhar).
*/
(function (AF) {
  'use strict';
  const { D, esc, guia, painel, lista, pill, botao, link, acoes, campo } = AF;
  D.correcoes = D.correcoes || []; D.fichas = D.fichas || {};
  AF.estado.corFiltro = 'aguardando';
  AF.estado.cor = null; // { id, decisao, ref, achados }

  const corSit = { ABERTO: 'pill-waiting', EM_REEMISSAO: 'pill-info', RESOLVIDO: 'pill-ok', NAO_PROCEDE: 'pill-muted' };
  const aguardando = (x) => x.situacao === 'ABERTO' && !x.encaminhado && !x.soAdmin && !x.ajuda;
  AF.correcoesAbertas = () => (D.correcoesAbertas !== undefined && !D._corCarregadas ? D.correcoesAbertas : D.correcoes.filter(aguardando).length);

  // Modo teste: responde na hora com os dados de exemplo. Com o Apps Script, o api.js troca por chamadas de verdade.
  AF.corFazer = AF.corFazer || function (acao, dados) {
    const x = D.correcoes.find((c) => c.id === dados.id); const f = D.fichas[dados.id];
    if (acao === 'decidir') {
      const sit = dados.decisao === 'CORRIGIR' ? 'EM_REEMISSAO' : (dados.decisao === 'NAO_PROCEDE' ? 'NAO_PROCEDE' : 'ABERTO');
      [x, f].forEach((o) => { if (o) { o.situacao = sit; o.situacaoNome = { EM_REEMISSAO: 'Corrigido, reemitindo', NAO_PROCEDE: 'Não procede', ABERTO: 'Passado ao administrador' }[sit]; o.resposta = dados.resposta; if (dados.decisao === 'ADMIN') o.encaminhado = true; if (f) f.podeDecidir = false; } });
      return Promise.resolve({ mensagem: 'No teste nada é gravado. De verdade: ' + (sit === 'EM_REEMISSAO' ? 'o certificado novo sai em até 5 minutos.' : 'a escola já vê a resposta.') });
    }
    if (acao === 'reabrir') { [x, f].forEach((o) => { if (o) { o.situacao = 'ABERTO'; o.situacaoNome = 'Aguardando avaliação'; } }); if (f) { f.podeDecidir = true; f.podeCorrigirDeNovo = false; } return Promise.resolve(f); }
    if (acao === 'buscarBase') return Promise.resolve({ pessoas: (D.pessoas || []).filter((p) => p.nome.toLowerCase().includes(String(dados.termo).toLowerCase().split(' ')[0])).map((p) => ({ ref: 'ID:' + p.id, nome: p.nome, unidade: p.escola, cargo: p.cargo })) });
    if (acao === 'anexo') { AF.aviso('No teste não há lista anexada de verdade.'); return Promise.reject(new Error('')); }
    return Promise.resolve({});
  };
  AF.corCarregar = AF.corCarregar || ((id) => Promise.resolve(id ? D.fichas[id] : null));

  /* ===== Lista ===== */
  AF.TELAS.correcoes = () => {
    const F = AF.estado.corFiltro;
    const filtros = { aguardando, palestras: (x) => x.ajuda && x.situacao === 'ABERTO', reemissao: (x) => x.situacao === 'EM_REEMISSAO', respondidos: (x) => ['RESOLVIDO', 'NAO_PROCEDE'].includes(x.situacao) || x.encaminhado || x.soAdmin, todos: () => true };
    const mostra = D.correcoes.filter(filtros[F]);
    const chip = (v, t) => '<button class="af-chip" type="button" data-acao="filtroCor" data-v="' + v + '" aria-pressed="' + (F === v) + '">' + t + ' (' + D.correcoes.filter(filtros[v]).length + ')</button>';
    return {
      titulo: 'Correções', lugar: 'correcoes', caminho: [['Correções']],
      html: guia('comunicado', 'Aqui chegam os <b>pedidos das escolas</b> para as formações do seu grupo. Em <b>Palestras: ajudar</b> ficam os pedidos das palestras de todas as equipes, para quem puder ajudar. Abra o pedido, confira e decida: <b>corrigir</b> (o certificado sai de novo em até 5 minutos, com o verso certo), <b>não procede</b> ou <b>passar para o administrador</b>.') +
        (D._corCarregando ? guia('sincronizando', 'Buscando os pedidos…') : '') +
        '<div class="af-chips">' + chip('aguardando', 'Aguardando') + chip('palestras', 'Palestras: ajudar') + chip('reemissao', 'Reemitindo') + chip('respondidos', 'Respondidos') + chip('todos', 'Todos') + '</div>' +
        painel('Pedidos', F === 'aguardando' ? 'Aguardando o seu grupo' : 'Pedidos do grupo',
          lista(mostra.map((x) => '<a class="af-linha" href="#/correcao/' + esc(x.id) + '"><span><span class="af-nome">' + esc(x.pessoa) + ' — ' + esc(x.tipoNome) + '</span>' +
            '<span class="af-sub">' + esc(x.formacao) + (x.evento ? ' · ' + esc(x.evento) : '') + '</span>' +
            '<span class="af-sub">' + esc(x.quemPediu) + ' · ' + esc(x.data) + (x.lote ? ' · ' + esc(x.lote) : '') + (x.temAnexo ? ' · 📎 lista anexada' : '') + '</span>' +
            (x.erro ? '<span class="af-sub af-erro-txt">' + esc(x.erro) + '</span>' : '') +
            (x.ajuda ? pill('pill-info', 'Ajuda · de ' + x.responsavel) : '') +
            pill(corSit[x.situacao] || 'pill-muted', x.encaminhado ? 'Com o administrador' : x.situacaoNome) + '</span><span aria-hidden="true">›</span></a>'),
            '<p class="af-quando">Nenhum pedido aqui.</p>'), String(mostra.length)) +
        '<p class="af-quando">Por proteção de dados, o CPF não aparece. Quando a escola informa o CPF, o Portal só diz qual pessoa do cadastro confere.</p>'
    };
  };
  AF.ACOES.filtroCor = (el) => { AF.estado.corFiltro = el.dataset.v; AF.desenhar(true); };

  /* ===== Um pedido ===== */
  AF.TELAS.correcao = (partes) => {
    const id = partes[1]; const f = D.fichas[id];
    const caminho = [['Correções', '#/correcoes'], [id || 'Pedido']];
    if (!f) return { titulo: 'Pedido', lugar: 'correcoes', caminho, html: guia('sincronizando', 'Abrindo o pedido…') };
    if (!AF.estado.cor || AF.estado.cor.id !== id) AF.estado.cor = { id, decisao: '', ref: '', achados: [] };
    const S = AF.estado.cor;
    const pedido = '<dl class="data-list">' + [['Quem pediu', f.quemPediu + ' · ' + f.data], ['O que está errado', f.tipoNome], ['Formação', f.formacao], ['Evento', f.evento],
      ['Valor certo', f.tipo !== 'FALTA' ? f.valor : ''], ['Explicação', f.descricao], ['Pedido', f.id + (f.lote ? ' · ' + f.lote : '')]]
      .filter((x) => x[1]).map((x) => '<div><dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd></div>').join('') + '</dl>' +
      (f.temAnexo ? acoes(botao('verAnexo', '📎 Ver a lista anexada', 'button-ghost', ' data-id="' + esc(f.id) + '"')) : '');
    const cert = f.certificado
      ? '<p><b>' + esc(f.certificado.formacao) + '</b> · ' + esc(f.certificado.ch) + ' · ' + esc(f.certificado.data) + ' · ' + esc(f.certificado.id) + '</p>' +
        (f.certificado.temPdf ? acoes(botao('teste', 'Ver o certificado', 'button-ghost', ' data-t="abrir" data-id="' + esc(f.certificado.id) + '"')) : '')
      : '<p>Ainda não tem certificado. Para gerar, escolha abaixo quem é a pessoa no cadastro.</p>';
    const verso = f.verso && f.verso.length ? '<ul class="af-construcao">' + f.verso.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '<p class="af-quando">Nada no verso ainda.</p>';
    return {
      titulo: 'Pedido ' + f.id, lugar: 'correcoes', caminho,
      html: guia(f.podeDecidir ? 'pensando' : 'informacao', f.podeDecidir ? 'Confira o pedido, o certificado de hoje e o verso. Depois decida lá embaixo.' : (f.aviso || 'Este pedido já foi decidido.')) +
        (f.ajuda ? '<p class="af-quando"><b>Você está ajudando:</b> esta palestra é de <b>' + esc(f.responsavel) + '</b>. Todas as equipes podem resolver os pedidos das palestras; fica registrado quem decidiu.</p>' : '') +
        (f.erro ? '<section class="af-aviso-vermelho"><p class="kicker">Não deu para aplicar</p><p>' + esc(f.erro) + '</p></section>' : '') +
        painel('O pedido', f.pessoa, pedido, f.situacaoNome) +
        painel('Hoje', 'Certificado de hoje', cert) +
        painel('Verso', f.etapa1 ? 'Eventos da Etapa I em que a pessoa está' : (f.proleei ? 'Atividades do ProLEEI marcadas' : 'O que está no certificado'), verso) +
        (f.resposta ? painel('Resposta', 'O que foi respondido', '<p>' + esc(f.resposta) + '</p>' + (f.decididoPor ? '<p class="af-quando">' + esc(f.decididoPor) + ' · ' + esc(f.decididoEm || '') + '</p>' : '')) : '') +
        (f.podeDecidir ? formulario(f, S) : '') +
        (f.podeCorrigirDeNovo ? painel('Corrigir de novo', 'O certificado ainda está errado?', '<div class="af-form">' + campo('Por que precisa corrigir de novo?', '<input type="text" id="corMotivo" maxlength="300">') +
          acoes(botao('corReabrir', 'Abrir para corrigir de novo', 'button-ghost')) + '</div>') : '') +
        (f.historico && f.historico.length ? painel('Histórico', 'Decisões anteriores', '<ul class="af-construcao">' + f.historico.map((h) => '<li>' + esc(h) + '</li>').join('') + '</ul>') : '') +
        acoes(link('#/correcoes', '‹ Voltar para as correções', 'button-ghost'))
    };
  };

  function formulario(f, S) {
    const opc = (v, t, sub) => '<button type="button" class="af-opcao' + (S.decisao === v ? ' escolhida' : '') + '" data-acao="corDecisao" data-v="' + v + '"><b>' + t + '</b><small>' + sub + '</small></button>';
    let corpo = '';
    if (S.decisao === 'CORRIGIR') {
      if (f.etapa1) {
        const pre = (f.catalogo || []).find((e) => e.rotulo === f.evento);
        const ordem = (f.catalogo || []).slice().sort((a, b) => (b.doGrupo - a.doGrupo));
        corpo += campo('Incluir a presença no evento (corrige o verso)', '<select id="corEvento" data-muda="corEvento"><option value="">Não incluir evento</option>' +
          ordem.map((e) => '<option value="' + esc(e.rotulo) + '"' + (pre && pre.rotulo === e.rotulo ? ' selected' : '') + '>' + esc(e.rotulo) + (e.doGrupo ? ' ★' : '') + '</option>').join('') + '</select>',
          '★ = evento do seu grupo. A carga horária sai da lista: o certificado sai de novo com o evento no verso.') +
          campo('Turno', '<select id="corTurno"><option value="">Todos os turnos do evento</option><option value="MANHA">Manhã</option><option value="TARDE">Tarde</option><option value="NOITE">Noite</option></select>');
      }
      if (f.proleei && f.presencas) {
        const tot = f.presencas.itens.reduce((s, x) => s + (x.marcado ? x.horas : 0), 0);
        corpo += '<p class="af-rotulo">Atividades em que a pessoa esteve (o verso e a carga saem daqui)</p><div class="af-conf-lista">' +
          f.presencas.itens.map((x) => '<label class="check"><input type="checkbox" data-marca="' + x.i + '"' + (x.marcado ? ' checked' : '') + '><span>' + esc(x.rotulo) + ' · ' + x.horas + ' h</span></label>').join('') +
          '</div><p class="af-quando">Hoje: ' + tot + ' horas.</p>';
      }
      if (f.permiteCh) corpo += campo('Carga horária certa (total do certificado)', '<input type="number" id="corCh" min="1" max="400" step="0.5"' + (/\d/.test(f.valor) && f.tipo === 'HORAS' ? ' value="' + esc(String(f.valor).replace(/[^\d,.]/g, '').replace(',', '.')) + '"' : '') + '>');
      corpo += '<label class="check"><input type="checkbox" id="corNomeBase"' + (f.tipo === 'NOME' ? ' checked' : '') + '><span>Sair com o nome como está no cadastro' + (f.pessoaBase ? ' (<b>' + esc(f.pessoaBase.nome) + '</b>)' : '') + '</span></label>';
      if (f.tipo === 'FALTA' && !f.etapa1) corpo += '<p class="af-quando"><b>Atenção:</b> o certificado sai sozinho quando a pessoa já está na lista de presença do evento (com outro nome ou sem conferir o cadastro). Se ela <b>não está na lista</b>, escolha <b>Passar para o administrador</b> dizendo que a lista anexada confere: a SEMEC inclui na lista e gera.</p>';
      if (!f.certificado) {
        const cands = (f.candidatos || []).concat(S.achados.filter((a) => !(f.candidatos || []).some((c) => c.ref === a.ref)));
        corpo += '<p class="af-rotulo">Quem é a pessoa no cadastro?</p>' +
          (cands.length ? '<div class="af-conf-lista">' + cands.map((c) => '<label class="check"><input type="radio" name="corRef" value="' + esc(c.ref) + '" data-muda="corRef"' + (S.ref === c.ref ? ' checked' : '') + '><span><b>' + esc(c.nome) + '</b> · ' + esc(c.cargo || '') + ' · ' + esc(c.unidade || '') + (c.cpfConfere ? ' · <b>✓ o CPF informado pela escola confere</b>' : '') + '</span></label>').join('') + '</div>'
            : '<p class="af-quando">Ninguém com esse nome no cadastro. Procure abaixo.</p>') +
          '<div class="af-dois">' + campo('Procurar no cadastro', '<input type="search" id="corBusca" placeholder="Nome e sobrenome" autocomplete="off">') + acoes(botao('corBuscar', 'Procurar', 'button-ghost')) + '</div>';
      }
    }
    if (S.decisao) corpo += campo(S.decisao === 'ADMIN' ? 'Motivo para o administrador' : 'Resposta para a escola', '<textarea id="corResposta" rows="3" maxlength="500" placeholder="' +
      (S.decisao === 'CORRIGIR' ? 'Ex.: Incluímos a presença no encontro de 21/10. O certificado novo já sai.' : (S.decisao === 'NAO_PROCEDE' ? 'Ex.: A pessoa não assinou a lista deste encontro.' : 'Ex.: O nome está errado no próprio cadastro.')) + '"></textarea>', 'A escola vê esta resposta em Pedidos de correção. Não escreva CPF.') +
      acoes(botao('corConfirmar', S.decisao === 'CORRIGIR' ? 'Corrigir e gerar de novo' : (S.decisao === 'NAO_PROCEDE' ? 'Responder: não procede' : 'Passar para o administrador')));
    return painel('Decidir', 'O que fazer com o pedido?', '<div class="af-opcoes">' +
      opc('CORRIGIR', 'Corrigir', 'Muda a carga, o verso ou o nome e gera de novo.') +
      opc('NAO_PROCEDE', 'Não procede', 'Responde à escola sem mudar o certificado.') +
      opc('ADMIN', 'Passar para o administrador', 'Quando é do cadastro ou de outra formação.') + '</div><div class="af-form">' + corpo + '</div>');
  }

  AF.ACOES.corDecisao = (el) => { AF.estado.cor.decisao = el.dataset.v; AF.desenhar(true); };
  AF.MUDANCAS.corRef = (el) => { AF.estado.cor.ref = el.value; };
  AF.MUDANCAS.corEvento = () => {};
  AF.ACOES.corBuscar = () => {
    const t = document.getElementById('corBusca').value.trim();
    if (t.split(/\s+/).length < 2) { AF.aviso('Escreva nome e sobrenome.'); return; }
    AF.corFazer('buscarBase', { termo: t }).then((r) => { AF.estado.cor.achados = r.pessoas || []; if (!AF.estado.cor.achados.length) AF.aviso('Ninguém com esse nome no cadastro.'); AF.desenhar(true); }, (e) => e.message && AF.aviso(e.message));
  };
  AF.ACOES.corConfirmar = () => {
    const S = AF.estado.cor; const f = D.fichas[S.id];
    const v = (id) => (document.getElementById(id) || { value: '' }).value.trim();
    const dados = { id: S.id, decisao: S.decisao, resposta: v('corResposta') };
    if (dados.resposta.length < 5) { AF.aviso(S.decisao === 'ADMIN' ? 'Escreva o motivo para o administrador.' : 'Escreva a resposta para a escola.'); return; }
    if (S.decisao === 'CORRIGIR') {
      if (v('corEvento')) dados.incluir = { evento: v('corEvento'), periodo: v('corTurno') };
      const marcas = Array.from(document.querySelectorAll('[data-marca]'));
      if (marcas.length) { const m = marcas.map((c) => (c.checked ? '1' : '0')).join(''); const antes = f.presencas.itens.map((x) => (x.marcado ? '1' : '0')).join(''); if (m !== antes) dados.marcas = m; }
      if (v('corCh')) dados.ch = v('corCh');
      if (document.getElementById('corNomeBase').checked) dados.nomeDaBase = true;
      if (!f.certificado) { if (!S.ref) { AF.aviso('Escolha quem é a pessoa no cadastro.'); return; } dados.ref = S.ref; }
      if (!dados.incluir && !dados.marcas && !dados.ch && !dados.nomeDaBase && !dados.ref) { AF.aviso('Diga o que corrigir: o evento do verso, as atividades, a carga horária ou o nome.'); return; }
    }
    AF.corFazer('decidir', dados).then((r) => {
      AF.registrar((S.decisao === 'CORRIGIR' ? 'corrigiu ' : 'respondeu ') + S.id);
      AF.aviso(r.mensagem || 'Pronto.'); AF.estado.cor = null; location.hash = '#/correcoes';
    }, (e) => e.message && AF.aviso(e.message));
  };
  AF.ACOES.corReabrir = () => {
    const motivo = document.getElementById('corMotivo').value.trim();
    if (motivo.length < 5) { AF.aviso('Escreva por que precisa corrigir de novo.'); return; }
    const id = AF.estado.cor.id;
    AF.corFazer('reabrir', { id, motivo }).then((f) => { if (f && f.id) D.fichas[id] = f; AF.estado.cor = { id, decisao: 'CORRIGIR', ref: '', achados: [] }; AF.aviso('O pedido voltou para avaliação. Faça a nova correção.'); AF.desenhar(); }, (e) => e.message && AF.aviso(e.message));
  };
  AF.ACOES.verAnexo = (el) => {
    const jan = window.open('', '_blank');
    AF.corFazer('anexo', { id: el.dataset.id }).then((r) => {
      const bin = atob(r.arquivo); const b = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
      const url = URL.createObjectURL(new Blob([b], { type: r.tipo })); if (jan) jan.location.href = url; else window.open(url, '_blank');
    }, (e) => { if (jan) jan.close(); if (e.message) AF.aviso(e.message); });
  };
})(window.AF);
