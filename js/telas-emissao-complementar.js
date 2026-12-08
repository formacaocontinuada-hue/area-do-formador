/* Protótipo: nenhum dado ou certificado real. Não ativa a tela de produção. */
(function (AF) {
  'use strict';
  const { esc, painel, campo, acoes, link, botao } = AF;
  const eventos = [
    { id: 'evento-a', nome: 'Seminário de Leitura (exemplo)', data: '17/11/2026', carga: '4 horas' },
    { id: 'evento-b', nome: 'Encontro de Coordenação (exemplo)', data: '23/11/2026', carga: '3 horas' }
  ];
  const pessoas = [
    { id: 'p-a', nome: 'Júlia Exemplo', unidade: 'Unidade A (exemplo)' },
    { id: 'p-b', nome: 'Rafael Exemplo', unidade: 'Unidade B (exemplo)' },
    { id: 'p-c', nome: 'Ana Exemplo', unidade: 'Unidade C (exemplo)' }
  ];
  let sessao = null;
  let rascunho = {};
  const estado = () => {
    if (sessao !== AF.formador) {
      sessao = AF.formador;
      rascunho = {};
    }
    return rascunho;
  };
  const opcoes = (itens, valor, rotulo) => '<option value="">' + esc(rotulo) + '</option>' + itens.map(x =>
    '<option value="' + esc(x.id) + '"' + (x.id === valor ? ' selected' : '') + '>' + esc(x.label || x.nome) + '</option>').join('');
  const inicial = AF.TELAS.gerar;
  AF.TELAS.gerar = (partes) => {
    const tela = inicial(partes);
    if (AF.modoTeste === true && !partes[1]) tela.html += painel('Emissão complementar', 'Evento já emitido',
      '<p>Para quem participou e ficou sem certificado. O evento e os certificados já emitidos não são alterados.</p>' +
      acoes(link('#/certificado-complementar', 'Escolher evento existente')));
    return tela;
  };
  AF.TELAS['certificado-complementar'] = () => {
    const tela = { titulo: 'Certificado complementar', lugar: 'gerar', caminho: [['Gerar certificados', '#/gerar'], ['Evento já emitido']] };
    if (AF.modoTeste !== true) return Object.assign(tela, { html: painel('Indisponível', 'Emissão complementar', '<p>A emissão complementar não está habilitada.</p>') });
    const R = estado();
    const E = eventos.find(x => x.id === R.evento);
    const P = pessoas.find(x => x.id === R.pessoa);
    let corpo = '<p><strong>Demonstração:</strong> eventos e pessoas são fictícios. Nenhum certificado será emitido.</p>';
    corpo += '<div class="af-form">' +
      campo('Evento já emitido', '<select id="ecEvento" data-muda="ecEvento">' +
        opcoes(eventos.map(e => Object.assign({}, e, { label: e.nome + ' · ' + e.data })), R.evento, 'Selecione o evento') + '</select>') +
      (E ? '<p class="af-quando">' + esc(E.data) + ' · ' + esc(E.carga) + ' · Dados do evento original</p>' : '') +
      campo('Pessoa no cadastro', '<select id="ecPessoa" data-muda="ecPessoa"' + (E ? '' : ' disabled') + '>' +
        opcoes(pessoas.map(p => Object.assign({}, p, { label: p.nome + ' · ' + p.unidade })), R.pessoa, 'Selecione a pessoa') + '</select>') +
      (P && P.id === 'p-b' ? '<p role="status">Já existe certificado ativo neste evento. Para corrigir, use <a href="#/correcoes">Correções</a>.</p>' : '') +
      (P && P.id === 'p-c' ? '<p role="status">A presença não foi localizada. Confira a lista oficial antes de emitir.</p>' : '') +
      (P && P.id === 'p-a' ? campo('Referência da lista de presença', '<input id="ecEvidencia" data-muda="ecEvidencia" maxlength="180" type="text" value="' + esc(R.evidencia || '') + '" placeholder="Ex.: lista da tarde, página 2">', 'Não inclua CPF ou outros dados pessoais.') : '') +
      '</div>';
    if (E && P && P.id === 'p-a') corpo += acoes(botao('ecConferir', 'Revisar dados'));
    if (R.revisado && E && P && P.id === 'p-a') corpo += '<p><strong>' + esc(P.nome) + '</strong> · ' + esc(E.nome) + ' · ' + esc(E.data) + ' · ' + esc(E.carga) + '<br>Presença: ' + esc(R.evidencia) + '</p>' +
      acoes(botao('ecSimular', 'Concluir simulação'));
    return Object.assign(tela, { html: painel('Gerar certificados', 'Emissão complementar', corpo) });
  };
  ['Evento', 'Pessoa', 'Evidencia'].forEach(k => {
    AF.MUDANCAS['ec' + k] = (el) => {
      if (AF.modoTeste !== true) return;
      const R = estado();
      R[k.toLowerCase()] = el.value;
      R.revisado = false;
      if (k === 'Evento') { R.pessoa = ''; R.evidencia = ''; }
      if (k === 'Pessoa') R.evidencia = '';
      AF.desenhar(true);
    };
  });
  AF.ACOES.ecConferir = () => {
    if (AF.modoTeste !== true) return;
    const R = estado();
    const campo = document.getElementById('ecEvidencia');
    const txt = String(campo ? campo.value : R.evidencia || '').trim();
    if (!eventos.some(x => x.id === R.evento) || R.pessoa !== 'p-a') return;
    if (txt.length < 5) { AF.aviso('Informe onde a presença foi conferida.'); return; }
    R.evidencia = txt;
    R.revisado = true;
    AF.desenhar(true);
  };
  AF.ACOES.ecSimular = () => {
    if (AF.modoTeste !== true || !estado().revisado || estado().pessoa !== 'p-a') return;
    estado().revisado = false;
    AF.desenhar(true);
    AF.aviso('Simulação concluída. Nenhum certificado foi emitido.');
  };
})(window.AF);
