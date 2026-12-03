/* Minha equipe e Pedir material (texto formal para o 1Doc) */
(function (AF) {
  'use strict';
  const { D, esc, iniciais, guia, painel, linha, lista, pill, botao, link, acoes, campo } = AF;

  AF.TELAS.equipe = () => ({
    titulo: 'Minha equipe', lugar: 'equipe', caminho: [['Minha equipe']],
    html: guia('area-formador-02', 'Estas são as formadoras do <b>' + esc(D.ilha) + '</b>. Tudo o que cada uma faz fica registrado com o nome de quem fez.') +
      painel('Equipe', 'Formadoras', lista(D.formadores.map((f) => linha('', iniciais(f.nome), f.nome,
        esc(f.funcao) + ' · ' + D.turmas.filter((t) => t.formador === f.id).length + ' turma(s)', f.id === AF.formador.id ? pill('pill-info', 'Você') : ''))), String(D.formadores.length)) +
      painel('Registro', 'O que a equipe fez', lista(D.registro.slice(0, 12).map((r) => '<div class="af-linha"><span class="af-ini">' + esc(iniciais(r.quem)) + '</span><span><span class="af-nome">' + esc(r.quem) + '</span><span class="af-sub">' + esc(r.oque) + ' · ' + esc(r.quando) + '</span></span></div>'))) +
      painel('Logística', 'Pedidos de material da equipe', lista(D.pedidosMaterial.map((m) => linha('', '', m.para, esc(m.por) + ' · ' + esc(m.data) + (m.numero ? ' · ' + esc(m.numero) : ''), pill(m.numero ? 'pill-ok' : 'pill-waiting', m.situacao))), '<p class="af-quando">Nenhum pedido ainda.</p>') +
        acoes(link('#/material', 'Pedir material')))
  });

  /* Pedir material */
  AF.estado.material = null;
  function inicio(evId) {
    const v = evId ? AF.evento(evId) : null;
    return { ev: evId || '', para: v ? v.nome : '', dataEvento: v ? v.data : '', precisa: '', itens: v && v.itens.length ? v.itens.map((t) => ({ item: t, qtd: '' })) : [{ item: '', qtd: '' }], obs: '', texto: '' };
  }
  function lerForm(M) {
    const g = (id) => (document.getElementById(id) || {}).value;
    if (g('mPara') != null || g('mOutro') != null) {
      const sel = g('mPara') || ''; const o = opcoes().find((x) => x.v === sel); const outro = (g('mOutro') || '').trim();
      M.outro = outro; M.sel = sel;
      if (o && !outro) { M.para = o.t; M.dataEvento = o.data; } else { M.para = outro; M.dataEvento = ''; }
    }
    if (g('mPrecisa') != null) M.precisa = g('mPrecisa');
    if (g('mObs') != null) M.obs = g('mObs').trim();
    M.itens = M.itens.map((it, i) => ({ item: (g('mItem' + i) ?? it.item).trim(), qtd: (g('mQtd' + i) ?? it.qtd).trim() }));
  }
  const opcoes = () => D.eventos.map((v) => ({ v: v.id, t: v.nome, data: v.data, g: 'Eventos' }))
    .concat(D.encontros.filter((e) => e.data >= AF.hoje()).map((e) => ({ v: e.id, t: e.titulo, data: e.data, g: 'Encontros' })));

  function textoFormal(M) {
    const f = AF.formador;
    return 'À Logística da Secretaria Municipal de Educação\n\n' +
      'Assunto: Solicitação de materiais — ' + M.para + '\n\n' +
      'Solicitamos, por gentileza, os materiais relacionados abaixo, necessários para ' + M.para +
      (M.dataEvento ? ', a ser realizado em ' + AF.dataBR(M.dataEvento) : '') + ', com entrega até ' + AF.dataBR(M.precisa) + '.\n\n' +
      M.itens.filter((i) => i.item).map((i) => '• ' + (i.qtd ? i.qtd + ' — ' : '') + i.item).join('\n') + '\n\n' +
      (M.obs ? 'Observação: ' + M.obs + '\n\n' : '') +
      'Colocamo-nos à disposição para quaisquer esclarecimentos.\n\nAtenciosamente,\n\n' +
      f.nome + '\n' + D.ilha + ' — Formação Continuada\nSecretaria Municipal de Educação de Tangará da Serra-MT';
  }

  AF.TELAS.material = (partes) => {
    const evId = partes[1] || '';
    if (!AF.estado.material || AF.estado.material.ev !== evId) AF.estado.material = inicio(evId);
    const M = AF.estado.material;
    const ops = opcoes(); const selAtual = M.sel || evId;
    const caminho = evId ? [['Eventos', '#/eventos'], [AF.evento(evId).nome, '#/evento/' + evId], ['Pedir material']] : [['Pedir material']];
    if (M.texto) {
      return {
        titulo: 'Pedir material', lugar: evId ? 'eventos' : 'material', caminho,
        html: guia('concluido', 'Pronto, escrevi o pedido. Agora <b>copie o texto</b> e siga os passos para enviar pelo 1Doc.') +
          painel('Texto do pedido', 'Pedido formal', '<textarea class="af-texto" readonly rows="14" aria-label="Texto do pedido">' + esc(M.texto) + '</textarea>' +
            acoes(botao('copiarPedido', 'Copiar o texto'), botao('editarPedido', 'Mudar alguma coisa', 'button-ghost'))) +
          painel('Como enviar', 'Passo a passo no 1Doc', '<ol class="af-passo-a-passo">' +
            '<li>Abra o <b>1Doc</b> e entre com a sua conta.</li>' +
            '<li>Toque em <b>Novo documento</b> e escolha <b>Memorando</b>.</li>' +
            '<li>Em destinatário, escolha o setor de <b>Logística</b> (Lia).</li>' +
            '<li>No assunto, escreva: <b>Solicitação de materiais — ' + esc(M.para) + '</b>.</li>' +
            '<li>Cole o texto no corpo do documento e toque em <b>Enviar</b>.</li>' +
            '<li>Anote aqui embaixo o número que o 1Doc mostrar.</li></ol>' +
            campo('Número do 1Doc (depois de enviar)', '<input type="text" id="mNumero" placeholder="Ex.: Memorando 1234/2026">', 'Assim a equipe sabe que o pedido já foi enviado.') +
            acoes(botao('guardarPedido', 'Guardar o pedido')))
      };
    }
    return {
      titulo: 'Pedir material', lugar: evId ? 'eventos' : 'material', caminho,
      html: guia('documentos', 'Me diga <b>o que precisa</b> e <b>até quando</b>. Eu escrevo o pedido formal para a logística, do jeito que o 1Doc pede.') +
        '<section class="panel af-form">' +
        (ops.length ? campo('É para quê?', '<select id="mPara"><option value="">Escolha o evento ou o encontro…</option>' +
          ['Eventos', 'Encontros'].filter((g) => ops.some((o) => o.g === g)).map((g) => '<optgroup label="' + g + '">' + ops.filter((o) => o.g === g).map((o) => '<option value="' + o.v + '"' + (o.v === selAtual ? ' selected' : '') + '>' + esc(o.t) + '</option>').join('') + '</optgroup>').join('') + '</select>') : '') +
        campo(ops.length ? 'Não está na lista? Escreva para quê' : 'É para quê?', '<input type="text" id="mOutro" maxlength="120" value="' + esc(M.outro || '') + '" placeholder="Ex.: Encontro da turma do Berçário em 10/03">',
          ops.length ? 'Se escrever aqui, vale o que você escreveu.' : 'Escreva o evento, o encontro ou a ação. Quando houver eventos e encontros marcados, eles aparecem numa lista.') +
        campo('Precisa receber até', '<input type="date" id="mPrecisa" min="' + AF.hoje() + '" value="' + esc(M.precisa) + '">') +
        '<p class="af-rotulo">Itens</p>' +
        M.itens.map((it, i) => '<div class="af-item">' + campo('Item ' + (i + 1), '<input type="text" id="mItem' + i + '" value="' + esc(it.item) + '" placeholder="Ex.: Papel A4">') +
          campo('Quantidade', '<input type="text" id="mQtd' + i + '" value="' + esc(it.qtd) + '" placeholder="Ex.: 5 pacotes">') + '</div>').join('') +
        acoes(botao('maisItem', '+ Outro item', 'button-ghost')) +
        campo('Observação (se precisar)', '<textarea id="mObs" rows="2">' + esc(M.obs) + '</textarea>') +
        acoes(botao('escreverPedido', 'Escrever o pedido')) + '</section>' +
        painel('Logística', 'Pedidos já feitos pela equipe', lista(D.pedidosMaterial.map((m) => linha('', '', m.para, esc(m.por) + ' · ' + esc(m.data) + (m.numero ? ' · ' + esc(m.numero) : ''), pill(m.numero ? 'pill-ok' : 'pill-waiting', m.situacao))), '<p class="af-quando">Nenhum ainda.</p>'))
    };
  };

  AF.ACOES.maisItem = () => { const M = AF.estado.material; lerForm(M); M.itens.push({ item: '', qtd: '' }); AF.desenhar(true); const n = document.getElementById('mItem' + (M.itens.length - 1)); if (n) n.focus(); };
  AF.ACOES.escreverPedido = () => {
    const M = AF.estado.material; lerForm(M);
    if (!M.para) { AF.aviso('Diga para qual evento, encontro ou ação é o material.'); return; }
    if (!M.precisa) { AF.aviso('Escolha até quando precisa receber.'); return; }
    if (!M.itens.some((i) => i.item)) { AF.aviso('Escreva pelo menos um item.'); return; }
    M.texto = textoFormal(M); window.scrollTo(0, 0); AF.desenhar(true);
  };
  AF.ACOES.editarPedido = () => { AF.estado.material.texto = ''; AF.desenhar(true); };
  AF.ACOES.copiarPedido = () => AF.copiar(AF.estado.material.texto, 'Texto copiado. Agora é só colar no 1Doc.');
  AF.ACOES.guardarPedido = () => {
    const M = AF.estado.material; const num = document.getElementById('mNumero').value.trim();
    const d = new Date();
    D.pedidosMaterial.unshift({ id: AF.novoId('m'), para: M.para, por: AF.formador.nome, data: String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear(), numero: num, situacao: num ? 'Enviado pelo 1Doc' : 'Falta enviar pelo 1Doc' });
    AF.registrar('guardou o pedido de material para ' + M.para);
    const ev = M.ev; AF.estado.material = null;
    AF.aviso(num ? 'Pedido guardado. A equipe já consegue ver.' : 'Pedido guardado. Quando enviar pelo 1Doc, anote o número.');
    location.hash = ev ? '#/evento/' + ev : '#/equipe';
  };
})(window.AF);
