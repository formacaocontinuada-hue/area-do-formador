/* Eventos: lista de tarefas em ordem, do planejamento aos certificados */
(function (AF) {
  'use strict';
  const { D, esc, guia, cartao, painel, linha, lista, pill, botao, link, acoes, campo } = AF;
  const TAREFAS = [
    ['planejar', 'Planejamento', 'Itens para licitação e cerimonial'],
    ['material', 'Pedir material', 'Pedido formal para a logística, pelo 1Doc'],
    ['inscricoes', 'Inscrições', 'Vagas, lista de espera e público de fora'],
    ['presenca', 'Registrar presença', 'QR do crachá ou QR que chegou no e-mail'],
    ['conferir', 'Conferência', 'Conferir quem veio antes dos certificados'],
    ['certificados', 'Gerar certificados', 'Segue as regras do ano']
  ];
  const feitas = (v) => TAREFAS.filter((t) => v.feito[t[0]]).length;

  AF.TELAS.eventos = () => ({
    titulo: 'Eventos', lugar: 'eventos', caminho: [['Eventos']],
    html: guia('area-formador-06', 'Seminários, semanas pedagógicas e outros eventos. Cada evento vira uma <b>lista de tarefas em ordem</b>: é só ir marcando.') +
      acoes(link('#/evento/novo', 'Novo evento')) +
      painel('Eventos', 'Eventos da equipe', lista(D.eventos.map((v) => linha('#/evento/' + v.id, '', v.nome, esc(v.tipo) + ' · ' + esc(AF.dataBR(v.data, true)) + ' · ' + esc(v.local),
        '<span class="af-sub">' + feitas(v) + ' de ' + TAREFAS.length + ' tarefas ' + AF.barra(feitas(v), TAREFAS.length) + '</span>')), guia('sem-resultados', 'Nenhum evento ainda.')))
  });

  AF.TELAS.evento = (partes) => {
    if (partes[1] === 'novo') return novoEvento();
    const v = AF.evento(partes[1]);
    if (!v) return { titulo: 'Evento', lugar: 'eventos', caminho: [['Eventos', '#/eventos'], ['Evento']], html: guia('404', 'Não achei esse evento.') };
    const proxima = TAREFAS.find((t) => !v.feito[t[0]]);
    const conteudo = {
      planejar: () => '<p class="af-rotulo">Itens para pedir por licitação</p>' +
        lista(v.itens.map((it, i) => '<div class="af-linha"><span>' + esc(it) + '</span><button class="af-link af-tirar" type="button" data-acao="tirarItem" data-i="' + i + '" aria-label="Tirar ' + esc(it) + '">Tirar</button></div>'), '<p class="af-quando">Nenhum item ainda.</p>') +
        '<div class="af-add">' + campo('Novo item', '<input type="text" id="evItem" placeholder="Ex.: Água mineral 500 ml — 300 unidades">') + botao('porItem', 'Pôr na lista', 'button-ghost') + '</div>' +
        campo('Cerimonial', '<textarea id="evCerimonial" rows="4" placeholder="Ordem da abertura, autoridades, apresentações.">' + esc(v.cerimonial) + '</textarea>') +
        acoes(botao('guardarPlano', 'Guardar o planejamento', 'button-ghost')),
      material: () => {
        const ps = D.pedidosMaterial.filter((m) => m.para === v.nome);
        return '<p>O Tangará escreve o pedido formal com os itens do planejamento. Você copia e envia pelo 1Doc.</p>' +
          (ps.length ? lista(ps.map((m) => linha('', '', m.numero || 'Sem número', esc(m.por) + ' · ' + esc(m.data), pill('pill-ok', m.situacao)))) : '') +
          acoes(link('#/material/' + v.id, 'Escrever o pedido de material'));
      },
      inscricoes: () => '<dl class="data-list"><div><dt>Vagas</dt><dd>' + v.vagas + '</dd></div><div><dt>Inscritos</dt><dd>' + v.inscritos + ' ' + AF.barra(v.inscritos, v.vagas) + '</dd></div>' +
        '<div><dt>Lista de espera</dt><dd>' + v.espera + '</dd></div><div><dt>Público de fora</dt><dd>' + (v.externo ? v.externos + ' inscritos. Cada um recebe no e-mail um QR de uso único para a presença.' : 'Só servidores da Rede.') + '</dd></div></dl>' +
        acoes(botao('copiarInscricao', 'Copiar o link da inscrição', 'button-ghost')) +
        '<p class="af-quando">Quando as vagas acabam, as próximas inscrições vão para a lista de espera.</p>',
      presenca: () => '<p>' + v.presentes.length + ' presenças registradas. No dia, use o QR do crachá; o público de fora mostra o QR que recebeu no e-mail.</p>' +
        acoes(link('#/presenca/' + v.id, 'Abrir o registro de presença')),
      conferir: () => '<p><b>' + v.presentes.length + '</b> presentes de <b>' + v.inscritos + '</b> inscritos.</p><p class="af-quando">Na versão de verdade aparece a lista para conferir nome por nome antes de gerar os certificados.</p>',
      certificados: () => {
        const r = D.regras.certificados.find((c) => c.nome.startsWith('Eventos'));
        return '<p>Regra de ' + D.ano + ': <b>' + esc(r.soma) + '</b>, carga de ' + v.horas + ' horas. Quem gera: ' + esc(r.quem).toLowerCase() + ', ' + esc(r.quando).toLowerCase() + '.</p>' +
          acoes(botao('gerarCertEvento', 'Gerar os certificados'));
      }
    };
    return {
      titulo: v.nome, lugar: 'eventos', caminho: [['Eventos', '#/eventos'], [v.nome]],
      html: '<section class="panel"><p class="kicker">' + esc(v.tipo) + '</p><h2 class="af-h2">' + esc(v.nome) + '</h2>' +
        '<p class="af-quando">' + esc(AF.dataBR(v.data, true)) + ' · ' + esc(v.local) + ' · ' + v.horas + ' horas</p>' +
        '<p class="af-contagem"><b>' + feitas(v) + '</b> de ' + TAREFAS.length + ' tarefas feitas ' + AF.barra(feitas(v), TAREFAS.length) + '</p></section>' +
        guia(proxima ? 'area-formador-02' : 'parabens', proxima ? 'Próxima tarefa: <b>' + esc(proxima[1]) + '</b>. Abri ela para você.' : 'Todas as tarefas feitas. Parabéns pelo evento!') +
        '<ol class="af-tarefas">' + TAREFAS.map((t, i) => {
          const ok = v.feito[t[0]];
          return '<li><details class="af-tarefa' + (ok ? ' feita' : '') + '"' + (proxima && proxima[0] === t[0] ? ' open' : '') + '>' +
            '<summary><span class="af-num">' + (ok ? '✓' : i + 1) + '</span><span><b>' + esc(t[1]) + '</b><small>' + esc(t[2]) + '</small></span>' + (ok ? pill('pill-ok', 'Feito') : '') + '</summary>' +
            '<div class="af-tarefa-corpo">' + conteudo[t[0]]() +
            acoes(botao('tarefa', ok ? 'Desmarcar' : 'Marcar como feita', ok ? 'button-ghost' : 'button-primary', ' data-k="' + t[0] + '"')) + '</div></details></li>';
        }).join('') + '</ol>'
    };
  };

  function novoEvento() {
    return {
      titulo: 'Novo evento', lugar: 'eventos', caminho: [['Eventos', '#/eventos'], ['Novo evento']],
      html: guia('gerar-evento', 'Comece pelo básico. Depois o evento vira uma lista de tarefas.') +
        '<section class="panel af-form">' +
        campo('Nome do evento', '<input type="text" id="nvNome" maxlength="90" placeholder="Ex.: Semana Pedagógica 2027">') +
        campo('Tipo', '<select id="nvTipo"><option>Seminário</option><option>Semana pedagógica</option><option>Palestra</option><option>Outro</option></select>') +
        '<div class="af-dois">' + campo('Dia', '<input type="date" id="nvData" min="' + AF.hoje() + '">') + campo('Carga horária', '<input type="number" id="nvHoras" min="1" value="8">') + '</div>' +
        campo('Lugar', '<input type="text" id="nvLocal" placeholder="Ex.: Auditório da SEMEC">') +
        campo('Vagas', '<input type="number" id="nvVagas" min="1" value="100">') +
        '<label class="check"><input type="checkbox" id="nvExterno"><span>Aberto ao público de fora da Rede<small>Quem é de fora recebe no e-mail um QR de uso único para a presença.</small></span></label>' +
        acoes(botao('criarEvento', 'Criar evento'), link('#/eventos', 'Cancelar', 'button-ghost')) + '</section>'
    };
  }

  const eventoDaTela = () => AF.evento(location.hash.split('/')[2]);
  AF.ACOES.criarEvento = () => {
    const v = (id) => document.getElementById(id).value.trim();
    if (!v('nvNome') || !v('nvData') || !v('nvLocal')) { AF.aviso('Preencha o nome, o dia e o lugar.'); return; }
    const id = AF.novoId('ev');
    D.eventos.push({ id, nome: v('nvNome'), tipo: v('nvTipo'), data: v('nvData'), local: v('nvLocal'), horas: Number(v('nvHoras')) || 1, vagas: Number(v('nvVagas')) || 1,
      inscritos: 0, espera: 0, externo: document.getElementById('nvExterno').checked, externos: 0,
      feito: { planejar: false, material: false, inscricoes: false, presenca: false, conferir: false, certificados: false }, itens: [], cerimonial: '', presentes: [] });
    AF.registrar('criou o evento ' + v('nvNome'));
    location.hash = '#/evento/' + id;
  };
  AF.ACOES.tarefa = (el) => {
    const v = eventoDaTela(); const k = el.dataset.k;
    if (k === 'certificados' && !v.feito.conferir && !v.feito[k]) { AF.aviso('Antes, faça a conferência.'); return; }
    v.feito[k] = !v.feito[k];
    if (v.feito[k]) AF.registrar('marcou "' + TAREFAS.find((t) => t[0] === k)[1] + '" como feita em ' + v.nome);
    AF.desenhar(true);
  };
  AF.ACOES.porItem = () => {
    const v = eventoDaTela(); const el = document.getElementById('evItem'); const t = el.value.trim();
    if (!t) { AF.aviso('Escreva o item.'); return; }
    v.cerimonial = document.getElementById('evCerimonial').value; v.itens.push(t); AF.desenhar(true);
    const novo = document.getElementById('evItem'); if (novo) novo.focus();
  };
  AF.ACOES.tirarItem = (el) => { const v = eventoDaTela(); v.cerimonial = document.getElementById('evCerimonial').value; v.itens.splice(Number(el.dataset.i), 1); AF.desenhar(true); };
  AF.ACOES.guardarPlano = () => { eventoDaTela().cerimonial = document.getElementById('evCerimonial').value; AF.aviso('Planejamento guardado.'); };
  AF.ACOES.copiarInscricao = () => AF.copiar('Inscrição: ' + eventoDaTela().nome, 'Copiado. No teste é só o nome do evento: o link de verdade chega com o Apps Script.');
  AF.ACOES.gerarCertEvento = () => {
    const v = eventoDaTela();
    if (!v.feito.conferir) { AF.aviso('Antes, faça a conferência.'); return; }
    AF.aviso('No teste os certificados não são gerados. Isso chega quando ligarmos o Apps Script.');
  };
})(window.AF);
