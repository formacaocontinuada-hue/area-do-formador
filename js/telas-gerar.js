/*
  GERAR CERTIFICADOS — lugar próprio (não fica no fim da formação).
  Três passos, com o Tangará: 1. Revisar as informações  2. Revisar as pessoas  3. Gerar e encaminhar aos servidores.
  Só aparece "Revisar e gerar" quando não há pendência (relatórios, encontros ainda marcados, conferência).
*/
(function (AF) {
  'use strict';
  const { D, esc, iniciais, guia, painel, lista, pill, botao, link, acoes, campo } = AF;
  const item = (id) => D.paraGerar.find((g) => g.id === id);
  const SIT = {
    pronto: ['pill-ok', 'Pronto para revisar'],
    pendente: ['pill-waiting', 'Tem pendência'],
    aguardando: ['pill-muted', 'Ainda não terminou'],
    enviado: ['pill-info', 'Gerado e encaminhado']
  };
  const PASSOS = ['Revisar as informações', 'Revisar as pessoas', 'Gerar e encaminhar'];

  /* Lista: o que pode virar certificado */
  AF.TELAS.gerar = (partes) => {
    if (partes[1]) return assistente(partes[1]);
    const grupo = (sit) => D.paraGerar.filter((g) => g.situacao === sit);
    const cartaoItem = (g) => '<div class="af-pedido af-gerar-item"><p class="kicker">' + esc(g.tipo) + ' · ' + esc(g.periodo) + '</p><h3 class="af-h3">' + esc(g.nome) + '</h3>' +
      '<p>' + pill(SIT[g.situacao][0], g.situacao === 'enviado' && AF.modoTeste === false ? 'Encaminhado à SEMEC' : SIT[g.situacao][1]) + '</p>' +
      (g.situacao === 'pronto' ? '<p class="af-quando">' + g.pessoas.length + ' pessoas na lista · ' + esc(g.regra) + '</p>' + acoes(link('#/gerar/' + g.id, 'Revisar e gerar')) : '') +
      (g.situacao === 'pendente' ? '<ul class="af-construcao">' + g.pendencias.map((x) => '<li>' + esc(x.txt) + (x.href ? ' <a href="' + x.href + '">Resolver</a>' : '') + '</li>').join('') + '</ul>' : '') +
      (g.situacao === 'aguardando' ? '<p class="af-quando">' + esc(g.motivo) + '</p>' : '') +
      (g.situacao === 'enviado' ? '<p class="af-quando">' + (AF.modoTeste === false
        ? 'Lista de ' + g.quantos + ' pessoas encaminhada à SEMEC em ' + esc(g.enviado) + (g.por ? ' por ' + esc(g.por) : '') + '. A SEMEC gera os certificados e eles chegam aos servidores. Correções chegam pelos pedidos das escolas.'
        : g.quantos + ' certificados gerados em ' + esc(g.enviado) + ' e encaminhados aos servidores. Correções chegam pelos pedidos das escolas.') + '</p>' : '') + '</div>';
    return {
      titulo: 'Gerar certificados', lugar: 'gerar', caminho: [['Gerar certificados']],
      html: guia('certificados-gerados', 'Aqui os certificados são <b>gerados com calma</b>: primeiro você revisa as informações, depois a lista de pessoas, e só então gera e encaminha aos servidores.') +
        (grupo('pronto').length ? painel('Prontos', 'Prontos para revisar', grupo('pronto').map(cartaoItem).join(''), String(grupo('pronto').length)) : '') +
        (grupo('pendente').length ? painel('Falta pouco', 'Com pendência', '<p class="af-quando">Resolva a pendência e o certificado fica pronto para revisar.</p>' + grupo('pendente').map(cartaoItem).join('')) : '') +
        (grupo('aguardando').length ? painel('Em andamento', 'Ainda não terminaram', grupo('aguardando').map(cartaoItem).join('')) : '') +
        (grupo('enviado').length ? painel('Feitos', 'Já gerados', grupo('enviado').map(cartaoItem).join('')) : '') +
        (D.paraGerar.length ? '' : painel('Ainda nada', 'Nada para gerar ainda',
          '<p>A lista para gerar certificados aparece aqui sozinha, a partir das <b>turmas com encontros</b> e dos <b>eventos</b> do grupo. Comece por eles:</p>' +
          acoes(link('#/encontro/novo', 'Marcar um encontro'), link('#/evento/novo', 'Criar um evento', 'button-ghost')))) +
        '<p class="af-quando">As regras de cada certificado (o que soma, a carga, quem gera) vêm das regras do ano, na Área do Administrador.</p>'
    };
  };

  /* Assistente de 3 passos */
  function assistente(id) {
    const g = item(id);
    const caminho = [['Gerar certificados', '#/gerar'], [g ? g.nome : 'Certificado']];
    if (!g) return { titulo: 'Gerar certificados', lugar: 'gerar', caminho, html: guia('404', 'Não achei esse certificado.') };
    if (g.situacao !== 'pronto') return { titulo: 'Gerar certificados', lugar: 'gerar', caminho, html: guia('atencao', 'Este certificado não está pronto para gerar. <a href="#/gerar">Ver a situação</a>.') };
    const G = AF.estado.gerar && AF.estado.gerar.id === id ? AF.estado.gerar
      : (AF.estado.gerar = { id, passo: 0, nome: g.nome, carga: g.carga, periodo: g.periodo, verso: g.verso.join('\n'), fora: [], conferiInfo: false });
    const barra = '<p class="af-passos">Passo ' + (G.passo + 1) + ' de ' + PASSOS.length + ': ' + PASSOS[G.passo] + ' ' + AF.barra(G.passo + 1, PASSOS.length) + '</p>';
    let corpo = '';
    if (G.passo === 0) {
      corpo = guia('gerador-certificados-02', '<b>Passo 1.</b> Confira o que vai sair escrito no certificado. Se algo estiver errado, corrija aqui.') +
        '<section class="panel af-form">' +
          campo('Nome no certificado', '<input type="text" id="gNome" value="' + esc(G.nome) + '">') +
          '<div class="af-dois">' + campo('Carga horária total (horas)', '<input type="number" id="gCarga" min="1" value="' + esc(G.carga) + '">', 'Cada pessoa recebe as horas que fez, até este total.') +
            campo('Período', '<input type="text" id="gPeriodo" value="' + esc(G.periodo) + '">') + '</div>' +
          campo('Verso: o que a pessoa fez (uma linha para cada parte)', '<textarea id="gVerso" rows="4">' + esc(G.verso) + '</textarea>', 'Aparece no verso do certificado, para a descrição das participações fazer sentido.') +
          campo('Modelo do certificado', '<select id="gModelo"><option value="">Modelo padrão da SEMEC</option>' +
            (AF.modelosDaIlha ? AF.modelosDaIlha() : []).map((m) => '<option value="' + esc(m.id) + '"' + (G.modelo === m.id ? ' selected' : '') + '>' + esc(m.nome) + '</option>').join('') + '</select>',
            'Os modelos da ilha ficam em <a href="#/modelos">Modelos de certificado</a>. Só aparecem aqui os que estão completos.') +
          '<p class="af-quando">Regra do ano: <b>' + esc(g.regra) + '</b>.</p>' +
          acoes(botao('gerarPasso', 'Está certo, próximo passo', 'button-primary', ' data-ir="1"'), link('#/gerar', 'Deixar para depois', 'button-ghost')) + '</section>';
    } else if (G.passo === 1) {
      const comAviso = g.pessoas.filter((x) => x.aviso).length;
      corpo = guia('quadro-servidores-04', '<b>Passo 2.</b> Confira as pessoas. Quem está marcado recebe o certificado.' + (comAviso ? ' <b>' + comAviso + '</b> ' + (comAviso > 1 ? 'pessoas têm' : 'pessoa tem') + ' aviso: olhe com atenção.' : '')) +
        '<section class="panel af-marcar">' + lista(g.pessoas.map((x) => {
          const p = AF.pessoa(x.p); const dentro = !G.fora.includes(x.p);
          return '<label class="af-linha' + (x.aviso ? ' af-com-aviso' : '') + '"><input type="checkbox" data-muda="gerarPessoa" data-id="' + x.p + '"' + (dentro ? ' checked' : '') + '>' +
            '<span class="af-ini">' + esc(iniciais(p.nome)) + '</span><span><span class="af-nome">' + esc(p.nome) + '</span><span class="af-sub">' + esc(p.escola) + ' · ' + x.horas + ' horas</span>' +
            (x.aviso ? '<span class="af-sub"><b>Aviso:</b> ' + esc(x.aviso) + '</span>' : '') + '</span></label>';
        })) +
        '<p class="af-quando">' + (g.pessoas.length - G.fora.length) + ' de ' + g.pessoas.length + ' pessoas vão receber. Alguém faltando? Confira a presença do evento antes de gerar.</p>' +
        acoes(botao('gerarPasso', 'Lista conferida, próximo passo', 'button-primary', ' data-ir="2"'), botao('gerarPasso', 'Voltar', 'button-ghost', ' data-ir="0"')) + '</section>';
    } else {
      const n = g.pessoas.length - G.fora.length;
      corpo = guia('gerador-certificados-04', '<b>Passo 3.</b> Tudo revisado. Agora é só gerar e encaminhar aos servidores.') +
        '<section class="panel"><dl class="data-list">' +
          [['Certificado', G.nome], ['Modelo', G.modelo ? ((AF.modelosDaIlha() || []).find((m) => m.id === G.modelo) || { nome: 'Modelo da ilha' }).nome : 'Modelo padrão da SEMEC'], ['Carga horária', G.carga + ' horas'], ['Período', G.periodo], ['Pessoas', n + ' vão receber']].map((r) => '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>').join('') + '</dl>' +
          '<p class="af-rotulo">Como vai chegar aos servidores</p><ul class="af-construcao">' +
            '<li>Cada servidor recebe o certificado no <b>e-mail institucional</b>.</li>' +
            '<li>A escola de cada um vê o certificado em <b>Consultar certificados</b>, na Área da Escola.</li>' +
            '<li>O certificado tem código e QR para validação.</li></ul>' +
          '<label class="check"><input type="checkbox" id="gConfirmo"><span>Revisei as informações e a lista de pessoas.</span></label>' +
          acoes(botao('gerarFinal', 'Gerar e encaminhar ' + n + ' certificados'), botao('gerarPasso', 'Voltar', 'button-ghost', ' data-ir="1"')) + '</section>';
    }
    return { titulo: 'Gerar certificados', lugar: 'gerar', caminho, html: '<section class="panel"><p class="kicker">' + esc(g.tipo) + '</p><h2 class="af-h2">' + esc(G.nome) + '</h2></section>' + barra + corpo };
  }

  AF.ACOES.gerarPasso = (el) => {
    const G = AF.estado.gerar; const ir = Number(el.dataset.ir);
    if (G.passo === 0 && ir === 1) {
      const v = (id) => document.getElementById(id).value.trim();
      if (!v('gNome') || !Number(v('gCarga')) || !v('gPeriodo')) { AF.aviso('Preencha o nome, a carga e o período.'); return; }
      G.nome = v('gNome'); G.carga = Number(v('gCarga')); G.periodo = v('gPeriodo'); G.verso = v('gVerso'); G.modelo = v('gModelo');
    }
    G.passo = ir; AF.desenhar();
  };
  AF.MUDANCAS.gerarPessoa = (el) => {
    const f = AF.estado.gerar.fora; const i = f.indexOf(el.dataset.id);
    if (el.checked && i >= 0) f.splice(i, 1); if (!el.checked && i < 0) f.push(el.dataset.id);
    AF.desenhar(true);
  };
  AF.ACOES.gerarFinal = () => {
    if (!document.getElementById('gConfirmo').checked) { AF.aviso('Marque que você revisou as informações e a lista.'); return; }
    const G = AF.estado.gerar; const g = item(G.id); const n = g.pessoas.length - G.fora.length;
    if (!n) { AF.aviso('Ninguém marcado para receber.'); return; }
    g.situacao = 'enviado'; g.quantos = n; g.nome = G.nome;
    const d = new Date(); g.enviado = String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
    AF.registrar('gerou ' + n + ' certificados de ' + G.nome); AF.estado.gerar = null;
    AF.aviso('No teste os certificados não são gerados. De verdade: ' + n + ' certificados gerados e encaminhados.');
    location.hash = '#/gerar';
  };
})(window.AF);
