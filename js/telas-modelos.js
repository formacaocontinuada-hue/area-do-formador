/*
  MODELOS DE CERTIFICADO — cada ilha monta o seu modelo (07/12/2026).
  Página fixa: A4 paisagem (297 × 210 mm), frente e verso.
  A ilha pode colocar a própria arte de fundo e encaixar: textos (com os campos
  {{Nome}}, {{CPF}}, {{Horas}}...), o quadro do QR Code, as assinaturas, logos e,
  no verso, o quadro dos encontros.
  Fontes: texto corrido e manuscritas (para os nomes); cores, negrito e itálico.
  As posições ficam em milímetros: o Apps Script monta o PDF no mesmo lugar.
  Fase de telas: o modelo fica guardado só neste aparelho (sem Apps Script).
*/
(function (AF) {
  'use strict';
  const { D, esc, guia, painel, botao, link, acoes, campo } = AF;
  const LARG = 297, ALT = 210;           // mm
  const PT_LARG = 842;                   // largura da página em pontos (A4 paisagem)

  /* Fontes (todas do Google Fonts, que também existem no Google Apresentações) */
  const FONTES_TEXTO = ['Montserrat', 'Open Sans', 'Lato', 'Lora', 'Merriweather', 'Playfair Display', 'Cinzel'];
  const FONTES_MANUSCRITAS = ['Great Vibes', 'Dancing Script', 'Allura', 'Parisienne', 'Pinyon Script', 'Alex Brush'];
  (function carregarFontes() {
    if (document.getElementById('fontesModelos')) return;
    const fam = FONTES_TEXTO.map((f) => 'family=' + f.replace(/ /g, '+') + ':ital,wght@0,400;0,700;1,400;1,700')
      .concat(FONTES_MANUSCRITAS.map((f) => 'family=' + f.replace(/ /g, '+')));
    const l = document.createElement('link'); l.id = 'fontesModelos'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?' + fam.join('&') + '&display=swap';
    document.head.appendChild(l);
  })();
  const CORES = ['#062a5a', '#1767ad', '#0f5132', '#7a1f1f', '#8a5a00', '#b38900', '#4b2a6b', '#333333', '#000000', '#ffffff'];

  /* Campos que o certificado preenche sozinho */
  const CAMPOS = [
    ['Nome', 'Nome da pessoa', 'Maria Aparecida dos Santos'],
    ['CPF', 'CPF (com parte escondida)', '123.***.***-45'],
    ['Horas', 'Carga horária da pessoa', '20'],
    ['Evento', 'Nome da formação ou evento', 'Formação das Ilhas – Educação Infantil'],
    ['Data', 'Data do evento', '02/10/2026'],
    ['Periodo', 'Período', 'março a novembro de 2026'],
    ['Local', 'Local', 'Tangará da Serra – MT'],
    ['Emissao', 'Data de emissão (por extenso)', '7 de dezembro de 2026'],
    ['Ilha', 'Nome da ilha formativa', ''],
    ['Codigo', 'Código do certificado', 'CERT2026000123']
  ];
  const exemplo = (k) => { const c = CAMPOS.find((x) => x[0] === k); return k === 'Ilha' ? D.ilha : (c ? c[2] : ''); };
  const preencher = (t) => String(t).replace(/\{\{(\w+)\}\}/g, (m, k) => (CAMPOS.some((c) => c[0] === k) ? exemplo(k) : m));
  const PAPEIS = {
    SECRETARIO: 'Secretário(a) Municipal de Educação',
    CHEFE: 'Chefe de Dpto. de Gestão Pedagógica e Políticas Educacionais',
    COORD: 'Coordenador(a) da ilha formativa'
  };
  const TIPOS = { texto: 'Texto', qr: 'QR Code', assinatura: 'Assinatura', imagem: 'Imagem ou logo', quadro: 'Quadro dos encontros' };

  /* Guardar (fase de telas: só neste aparelho) */
  const chave = () => 'af-modelos-' + (D.ilha || 'ilha');
  const todos = () => AF.ler(chave()) || [];
  const guardar = (lista) => AF.gravar(chave(), lista);
  const copia = (o) => JSON.parse(JSON.stringify(o));
  let seq = 0;
  const nid = () => 'e' + Date.now().toString(36) + (++seq);

  function el(tipo, x, y, w, h, extra) {
    return Object.assign({ id: nid(), tipo, x, y, w, h, texto: '', fonte: 'Lora', tam: 14, cor: '#062a5a', negrito: false, italico: false, alinha: 'center' }, extra || {});
  }
  function modeloBase(nome) {
    return {
      id: 'm' + Date.now().toString(36), nome: nome || 'Meu modelo', atualizado: '',
      paginas: [
        { nome: 'Frente', cor: '#ffffff', fundo: null, els: [
          el('texto', 20, 22, 257, 20, { texto: 'CERTIFICADO', fonte: 'Cinzel', tam: 40, negrito: true }),
          el('texto', 30, 50, 237, 10, { texto: 'A Secretaria Municipal de Educação de Tangará da Serra certifica que', tam: 14 }),
          el('texto', 20, 62, 257, 22, { texto: '{{Nome}}', fonte: 'Great Vibes', tam: 40, cor: '#1767ad' }),
          el('texto', 35, 88, 227, 30, { texto: 'portador(a) do CPF {{CPF}}, participou de {{Evento}}, promovida por {{Ilha}}, no período de {{Periodo}}, com carga horária de {{Horas}} horas.', tam: 14 }),
          el('texto', 150, 124, 120, 8, { texto: 'Tangará da Serra – MT, {{Emissao}}.', tam: 12, alinha: 'right' }),
          el('assinatura', 30, 150, 85, 34, { papel: 'SECRETARIO', tam: 10 }),
          el('assinatura', 130, 150, 85, 34, { papel: 'CHEFE', tam: 10 }),
          el('qr', 240, 148, 38, 44)
        ] },
        { nome: 'Verso', cor: '#ffffff', fundo: null, els: [
          el('texto', 20, 18, 257, 12, { texto: 'Registro das formações', fonte: 'Montserrat', tam: 20, negrito: true, alinha: 'left' }),
          el('quadro', 20, 36, 257, 120, { fonte: 'Montserrat', tam: 10 }),
          el('texto', 20, 162, 200, 10, { texto: 'Carga horária total: {{Horas}} horas', fonte: 'Montserrat', tam: 13, negrito: true, alinha: 'left' }),
          el('qr', 240, 158, 38, 44)
        ] }
      ]
    };
  }
  function modeloBranco(nome) {
    const m = modeloBase(nome);
    m.paginas[0].els = [el('texto', 20, 62, 257, 22, { texto: '{{Nome}}', fonte: 'Great Vibes', tam: 40 }), el('qr', 240, 148, 38, 44)];
    m.paginas[1].els = [el('quadro', 20, 36, 257, 120, { fonte: 'Montserrat', tam: 10 })];
    return m;
  }

  /* O que o modelo precisa ter para gerar certificado */
  function conferir(m) {
    const f = m.paginas[0].els;
    const fora = m.paginas.some((p) => p.els.some((e) => e.x < 0 || e.y < 0 || e.x + e.w > LARG + 0.5 || e.y + e.h > ALT + 0.5));
    return [
      [f.some((e) => e.tipo === 'texto' && /\{\{Nome\}\}/.test(e.texto)), 'O nome da pessoa ({{Nome}}) na frente'],
      [m.paginas.some((p) => p.els.some((e) => e.tipo === 'texto' && /\{\{Horas\}\}/.test(e.texto))), 'A carga horária ({{Horas}})'],
      [f.some((e) => e.tipo === 'qr'), 'O quadro do QR Code na frente'],
      [f.some((e) => e.tipo === 'assinatura'), 'Pelo menos uma assinatura'],
      [!fora, 'Tudo dentro da página']
    ];
  }

  /* ------------------------------------------------------------------ */
  /* Desenho de uma página (usado no editor e nas miniaturas)            */
  /* ------------------------------------------------------------------ */
  const pc = (v, t) => (v / t * 100).toFixed(3) + '%';
  const qrSvg = '<svg viewBox="0 0 21 21" aria-hidden="true">' + (function () {
    let s = ''; const on = (x, y) => { s += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>'; };
    const olho = (ox, oy) => { for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) if (i === 0 || j === 0 || i === 6 || j === 6 || (i > 1 && i < 5 && j > 1 && j < 5)) on(ox + i, oy + j); };
    olho(0, 0); olho(14, 0); olho(0, 14);
    for (let i = 0; i < 21; i++) for (let j = 0; j < 21; j++) if (!((i < 8 && j < 8) || (i > 12 && j < 8) || (i < 8 && j > 12)) && ((i * 7 + j * 13 + i * j) % 5 < 2)) on(i, j);
    return s;
  })() + '</svg>';

  function estiloTexto(e) {
    return 'font-family:\'' + e.fonte + '\',serif;font-size:calc(var(--k) * ' + e.tam + 'px);color:' + e.cor + ';' +
      'font-weight:' + (e.negrito ? 700 : 400) + ';font-style:' + (e.italico ? 'italic' : 'normal') + ';text-align:' + e.alinha + ';';
  }
  function conteudo(e, previa) {
    if (e.tipo === 'texto') {
      const t = previa ? esc(preencher(e.texto)) : esc(e.texto).replace(/\{\{(\w+)\}\}/g, '<mark>{{$1}}</mark>');
      return '<div class="md-txt" style="' + estiloTexto(e) + '">' + (t || '<span class="md-vazio">Texto</span>').replace(/\n/g, '<br>') + '</div>';
    }
    if (e.tipo === 'qr') {
      return '<div class="md-qr" style="font-size:calc(var(--k) * 8px)"><span class="md-qr-img">' + qrSvg + '</span><span>Autenticidade<br>' + (previa ? esc(exemplo('Codigo')) : '{{Codigo}}') + '</span></div>';
    }
    if (e.tipo === 'assinatura') {
      return '<div class="md-ass" style="' + estiloTexto(Object.assign({}, e, { fonte: e.fonte || 'Lora' })) + '">' +
        '<span class="md-ass-img">' + (previa ? '<span style="font-family:\'Allura\',cursive;font-size:calc(var(--k) * 26px);color:#1b2a4a">Assinatura</span>' : 'espaço da assinatura') + '</span>' +
        '<span class="md-ass-linha"></span><b>' + (previa ? 'Nome de quem assina na data' : '(nome de quem assina)') + '</b><span>' + esc(PAPEIS[e.papel] || '') + '</span></div>';
    }
    if (e.tipo === 'imagem') {
      return e.src ? '<img class="md-img" src="' + e.src + '" alt="">' : '<div class="md-vazio md-caixa">Imagem ou logo<br>(escolha o arquivo ao lado)</div>';
    }
    if (e.tipo === 'quadro') {
      const linhas = [['1º encontro – Acolhimento e planejamento', '19/03/2026', '4 h', 'Sim'], ['2º encontro – Práticas de leitura', '23/04/2026', '4 h', 'Sim'],
        ['3º encontro – Avaliação e registro', '28/05/2026', '4 h', 'Não'], ['4º encontro – Projeto de ilha', '27/08/2026', '8 h', 'Sim']];
      return '<table class="md-quadro" style="' + estiloTexto(Object.assign({}, e, { alinha: 'left' })) + '"><thead><tr><th>Encontro / Temática</th><th>Data</th><th>Carga horária</th><th>Participou</th></tr></thead><tbody>' +
        (previa ? linhas : linhas.slice(0, 2).map(() => ['(linha de cada encontro)', '—', '—', '—'])).map((r) => '<tr>' + r.map((c) => '<td>' + esc(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
    }
    return '';
  }
  function pagina(p, opc) {
    opc = opc || {};
    return '<div class="md-pagina' + (opc.mini ? ' md-mini' : '') + (opc.previa ? ' md-previa' : '') + '" ' + (opc.id ? 'id="' + opc.id + '" ' : '') +
      'style="background-color:' + esc(p.cor || '#fff') + ';' + (p.fundo ? 'background-image:url(\'' + p.fundo + '\');' : '') + '">' +
      p.els.map((e) => '<div class="md-el md-' + e.tipo + (opc.sel === e.id ? ' md-sel' : '') + '" data-el="' + e.id + '" ' + (opc.mini ? '' : 'tabindex="0" role="button" aria-label="' + esc(TIPOS[e.tipo]) + '" ') +
        'style="left:' + pc(e.x, LARG) + ';top:' + pc(e.y, ALT) + ';width:' + pc(e.w, LARG) + ';height:' + pc(e.h, ALT) + '">' + conteudo(e, opc.previa) +
        (opc.mini || opc.previa ? '' : '<span class="md-alca" data-alca="' + e.id + '" aria-hidden="true"></span>') + '</div>').join('') + '</div>';
  }
  // A letra acompanha o tamanho da página na tela (1 pt da página = k px)
  function ajustarEscala() {
    document.querySelectorAll('.md-pagina').forEach((pg) => { pg.style.setProperty('--k', String(pg.clientWidth / PT_LARG)); });
  }
  let observador = null;
  function observar() {
    if (observador) observador.disconnect();
    if (!window.ResizeObserver) { ajustarEscala(); return; }
    observador = new ResizeObserver(ajustarEscala);
    document.querySelectorAll('.md-pagina').forEach((pg) => observador.observe(pg));
  }

  /* ------------------------------------------------------------------ */
  /* Lista de modelos                                                    */
  /* ------------------------------------------------------------------ */
  AF.TELAS.modelos = (partes) => {
    if (partes[1]) return editor(partes[1]);
    const lista = todos();
    const cartaoModelo = (m) => {
      const ok = conferir(m).every((c) => c[0]);
      return '<article class="md-cartao">' + pagina(m.paginas[0], { mini: true, previa: true }) +
        '<div class="md-cartao-txt"><h3 class="af-h3">' + esc(m.nome) + '</h3><p class="af-quando">' + (m.atualizado ? 'Salvo em ' + esc(m.atualizado) : '') + '</p>' +
        '<p>' + AF.pill(ok ? 'pill-ok' : 'pill-waiting', ok ? 'Pronto para usar' : 'Falta completar') + '</p>' +
        acoes(link('#/modelos/' + m.id, 'Abrir e editar'), botao('mdDuplicar', 'Duplicar', 'button-ghost', ' data-id="' + m.id + '"'), botao('mdExcluir', 'Excluir', 'button-ghost', ' data-id="' + m.id + '"')) + '</div></article>';
    };
    return {
      titulo: 'Modelos de certificado', lugar: 'modelos', caminho: [['Gerar certificados', '#/gerar'], ['Modelos de certificado']],
      html: guia('certificados-gerados', 'Aqui a ilha monta o <b>seu próprio modelo</b> de certificado, em <b>A4 deitado</b>. Você pode colocar a sua arte de fundo e arrumar os textos, o QR Code e as assinaturas onde quiser.') +
        painel('Novo', 'Criar um modelo', '<div class="md-novo">' +
          '<button class="md-opcao" type="button" data-acao="mdNovo" data-de="base"><strong>Começar do modelo pronto</strong><span>Já vem com título, nome, texto, assinaturas e QR Code no lugar. É só trocar o que quiser.</span></button>' +
          '<button class="md-opcao" type="button" data-acao="mdNovo" data-de="branco"><strong>Começar com a minha arte</strong><span>Página quase vazia, para encaixar os textos em cima da arte da ilha.</span></button></div>') +
        (lista.length ? painel('Da ilha', 'Modelos da ' + D.ilha, '<div class="md-cartoes">' + lista.map(cartaoModelo).join('') + '</div>', String(lista.length)) : '') +
        '<p class="af-quando">' + (AF.modoTeste === false ? '' : 'Nesta fase de teste, os modelos ficam guardados só neste aparelho. ') + 'Na hora de gerar, você escolhe o modelo no passo 1.</p>',
      depois: observar
    };
  };
  AF.ACOES.mdNovo = (b) => {
    const lista = todos();
    const m = b.dataset.de === 'branco' ? modeloBranco('Modelo ' + (lista.length + 1)) : modeloBase('Modelo ' + (lista.length + 1));
    lista.push(m); guardar(lista); AF.estado.modelo = null; location.hash = '#/modelos/' + m.id;
  };
  AF.ACOES.mdDuplicar = (b) => {
    const lista = todos(); const m = lista.find((x) => x.id === b.dataset.id); if (!m) return;
    const n = copia(m); n.id = 'm' + Date.now().toString(36); n.nome = m.nome + ' (cópia)'; n.paginas.forEach((p) => p.els.forEach((e) => { e.id = nid(); }));
    lista.push(n); guardar(lista); AF.aviso('Modelo duplicado.'); AF.desenhar(true);
  };
  AF.ACOES.mdExcluir = (b) => {
    const lista = todos(); const m = lista.find((x) => x.id === b.dataset.id); if (!m) return;
    if (!window.confirm('Excluir o modelo "' + m.nome + '"? Os certificados já gerados não mudam.')) return;
    guardar(lista.filter((x) => x.id !== m.id)); AF.aviso('Modelo excluído.'); AF.desenhar(true);
  };

  /* ------------------------------------------------------------------ */
  /* Editor                                                              */
  /* ------------------------------------------------------------------ */
  let E = null;   // { m, pag, sel, previa, hist: [], mudou }
  const pag = () => E.m.paginas[E.pag];
  const selEl = () => pag().els.find((e) => e.id === E.sel) || null;
  function marcar() { E.hist.push(JSON.stringify(E.m)); if (E.hist.length > 40) E.hist.shift(); E.mudou = true; }

  function editor(id) {
    if (!E || E.m.id !== id) {
      const m = todos().find((x) => x.id === id);
      E = m ? { m: copia(m), pag: 0, sel: null, previa: false, hist: [], mudou: false } : null;
    }
    const caminho = [['Gerar certificados', '#/gerar'], ['Modelos de certificado', '#/modelos'], [E ? E.m.nome : 'Modelo']];
    if (!E) return { titulo: 'Modelos de certificado', lugar: 'modelos', caminho, html: guia('404', 'Não achei este modelo neste aparelho. <a href="#/modelos">Ver os modelos</a>.') };
    return {
      titulo: 'Modelo de certificado', lugar: 'modelos', caminho,
      html: '<div class="md-editor" id="mdEditor">' + barraTopo() + '<div class="md-corpo"><div class="md-palco-area"><div id="mdPalco"></div>' +
        '<p class="af-quando md-dica">Toque num item para escolher. Arraste para mudar de lugar e puxe o canto <b>◢</b> para mudar o tamanho. No computador, as setas do teclado movem 1 mm (com Shift, 5 mm).</p></div>' +
        '<aside class="md-painel" id="mdPainel" aria-label="Ajustes"></aside></div></div>',
      depois: () => {
        desenharPalco(); desenharPainel();
        const n = document.getElementById('mdNome'); if (n) n.addEventListener('input', () => { E.m.nome = n.value; E.mudou = true; });
      }
    };
  }
  function barraTopo() {
    return '<section class="panel md-topo">' +
      '<label class="field md-nome"><span>Nome do modelo</span><input type="text" id="mdNome" maxlength="60" value="' + esc(E.m.nome) + '"></label>' +
      '<div class="md-abas" role="tablist">' + E.m.paginas.map((p, i) => '<button type="button" role="tab" class="af-chip" data-acao="mdPagina" data-i="' + i + '" aria-pressed="' + (E.pag === i) + '">' + esc(p.nome) + '</button>').join('') + '</div>' +
      '<div class="md-incluir"><span class="af-rotulo">Colocar na página:</span>' +
        Object.keys(TIPOS).map((t) => '<button class="button button-ghost md-add" type="button" data-acao="mdAdd" data-tipo="' + t + '">+ ' + esc(TIPOS[t]) + '</button>').join('') + '</div>' +
      acoes(botao('mdPrevia', E.previa ? 'Voltar a editar' : 'Ver como fica', 'button-ghost'), botao('mdDesfazer', 'Desfazer', 'button-ghost'), botao('mdSalvar', 'Salvar modelo')) +
      '</section>';
  }
  function desenharPalco() {
    const alvo = document.getElementById('mdPalco'); if (!alvo) return;
    alvo.innerHTML = pagina(pag(), { id: 'mdPagina', sel: E.previa ? null : E.sel, previa: E.previa });
    ajustarEscala(); observar(); ligarArraste();
  }
  function cores(atual, muda) {
    return '<div class="md-cores">' + CORES.map((c) => '<button type="button" class="md-cor' + (c.toLowerCase() === String(atual).toLowerCase() ? ' md-cor-sel' : '') + '" style="background:' + c + '" data-acao="mdCor" data-alvo="' + muda + '" data-cor="' + c + '" aria-label="Cor ' + c + '"></button>').join('') +
      '<label class="md-cor-livre" title="Outra cor"><input type="color" data-md="' + muda + '" value="' + esc(atual) + '"><span>Outra</span></label></div>';
  }
  function desenharPainel() {
    const alvo = document.getElementById('mdPainel'); if (!alvo) return;
    const e = selEl();
    const conf = conferir(E.m);
    const checklist = '<div class="md-conf"><p class="af-rotulo">O modelo precisa ter</p><ul>' + conf.map((c) => '<li class="' + (c[0] ? 'ok' : 'falta') + '">' + (c[0] ? '✓ ' : '• ') + esc(c[1]) + '</li>').join('') + '</ul></div>';
    let html;
    if (!e) {
      const p = pag();
      html = '<h3 class="af-h3">' + esc(p.nome) + ' da página</h3>' +
        '<p class="af-rotulo">Arte de fundo (A4 deitado)</p>' +
        '<label class="button button-ghost md-arquivo">Escolher a arte da ilha<input type="file" accept="image/png,image/jpeg,image/webp" data-md-arquivo="fundo"></label>' +
        (p.fundo ? acoes(botao('mdTirarFundo', 'Tirar a arte', 'button-ghost')) : '') +
        '<p class="af-quando">Use uma imagem deitada, de preferência 3508 × 2480 pixels (A4 em boa qualidade). Ela ocupa a página inteira.</p>' +
        '<p class="af-rotulo">Cor do fundo</p>' + cores(p.cor || '#ffffff', 'pagCor') +
        '<p class="af-quando">Escolha um item na página para mudar a letra, a cor e o lugar. Para colocar outro, use os botões “+” lá em cima.</p>';
    } else {
      const ehTexto = e.tipo === 'texto' || e.tipo === 'assinatura' || e.tipo === 'quadro';
      const opcFonte = (lista) => lista.map((f) => '<option value="' + esc(f) + '"' + (f === e.fonte ? ' selected' : '') + ' style="font-family:\'' + f + '\'">' + esc(f) + '</option>').join('');
      html = '<h3 class="af-h3">' + esc(TIPOS[e.tipo]) + '</h3>' +
        (e.tipo === 'texto'
          ? campo('Texto', '<textarea id="mdTexto" rows="4">' + esc(e.texto) + '</textarea>', 'Os campos entre chaves são trocados pelos dados de cada pessoa.') +
            '<p class="af-rotulo">Colocar um campo no texto</p><div class="md-campos">' + CAMPOS.map((c) => '<button type="button" class="af-chip md-campo" data-acao="mdCampo" data-campo="' + c[0] + '" title="' + esc(c[1]) + '">' + esc(c[1]) + '</button>').join('') + '</div>'
          : '') +
        (e.tipo === 'assinatura'
          ? campo('Quem assina', '<select data-md="papel">' + Object.keys(PAPEIS).map((k) => '<option value="' + k + '"' + (k === e.papel ? ' selected' : '') + '>' + esc(PAPEIS[k]) + '</option>').join('') + '</select>',
            'A assinatura e o nome entram sozinhos, de quem ocupa o cargo na data da emissão.')
          : '') +
        (e.tipo === 'imagem'
          ? '<label class="button button-ghost md-arquivo">Escolher imagem ou logo<input type="file" accept="image/png,image/jpeg,image/webp" data-md-arquivo="imagem"></label><p class="af-quando">PNG sem fundo fica melhor para logos.</p>'
          : '') +
        (e.tipo === 'qr' ? '<p class="af-quando">O QR Code e o código de autenticidade são criados para cada certificado. Deixe o quadro num lugar limpo da arte, sem desenho por baixo.</p>' : '') +
        (e.tipo === 'quadro' ? '<p class="af-quando">Uma linha para cada encontro de que a pessoa participou: temática, data, carga horária e se participou.</p>' : '') +
        (ehTexto
          ? '<div class="af-dois">' + campo('Letra', '<select data-md="fonte"><optgroup label="Texto corrido">' + opcFonte(FONTES_TEXTO) + '</optgroup><optgroup label="Manuscrita (para nomes)">' + opcFonte(FONTES_MANUSCRITAS) + '</optgroup></select>') +
              campo('Tamanho (pt)', '<input type="number" min="6" max="96" step="1" data-md="tam" value="' + e.tam + '">') + '</div>' +
            '<div class="md-estilo">' +
              '<button type="button" class="af-chip" data-acao="mdAlterna" data-prop="negrito" aria-pressed="' + !!e.negrito + '"><b>N</b> Negrito</button>' +
              '<button type="button" class="af-chip" data-acao="mdAlterna" data-prop="italico" aria-pressed="' + !!e.italico + '"><i>I</i> Itálico</button>' +
              (e.tipo === 'texto' ? ['left', 'center', 'right', 'justify'].map((a, i) => '<button type="button" class="af-chip" data-acao="mdAlinha" data-a="' + a + '" aria-pressed="' + (e.alinha === a) + '">' + ['Esquerda', 'Centro', 'Direita', 'Justificado'][i] + '</button>').join('') : '') +
            '</div>' +
            '<p class="af-rotulo">Cor da letra</p>' + cores(e.cor, 'elCor')
          : '') +
        '<p class="af-rotulo">Lugar e tamanho (mm)</p><div class="md-pos">' +
          [['x', 'Da esquerda'], ['y', 'Do alto'], ['w', 'Largura'], ['h', 'Altura']].map((c) => campo(c[1], '<input type="number" step="1" data-md="' + c[0] + '" value="' + Math.round(e[c[0]]) + '">')).join('') + '</div>' +
        acoes(botao('mdCentro', 'Centralizar na página', 'button-ghost'), botao('mdDuplicarEl', 'Duplicar', 'button-ghost'), botao('mdApagar', 'Tirar da página', 'button-ghost')) +
        acoes(botao('mdSoltar', 'Pronto', 'button-primary'));
    }
    alvo.innerHTML = '<section class="panel md-ajustes">' + html + '</section>' + checklist;
    ligarPainel();
  }

  /* Mudanças pelo painel (sem redesenhar a tela toda, para não perder o foco) */
  function ligarPainel() {
    const t = document.getElementById('mdTexto');
    if (t) {
      t.addEventListener('focus', () => marcar(), { once: true });
      t.addEventListener('input', () => { const e = selEl(); if (e) { e.texto = t.value; E.mudou = true; desenharPalco(); atualizarConf(); } });
    }
    document.querySelectorAll('#mdPainel [data-md]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const prop = inp.dataset.md; const e = selEl(); marcar();
        if (prop === 'pagCor') { pag().cor = inp.value; desenharPalco(); desenharPainel(); return; }
        if (!e) return;
        if (prop === 'elCor') e.cor = inp.value;
        else if (['tam', 'x', 'y', 'w', 'h'].includes(prop)) { const v = Number(inp.value); if (!Number.isFinite(v)) return; e[prop] = prop === 'tam' ? Math.max(6, Math.min(96, v)) : (prop === 'w' || prop === 'h' ? Math.max(4, v) : v); }
        else e[prop] = inp.value;
        desenharPalco(); desenharPainel();
      });
    });
    document.querySelectorAll('#mdPainel [data-md-arquivo]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const f = inp.files && inp.files[0]; if (!f) return;
        if (!/^image\//.test(f.type)) { AF.aviso('Escolha uma imagem (PNG, JPG ou WEBP).'); return; }
        const ehFundo = inp.dataset.mdArquivo === 'fundo';
        reduzir(f, ehFundo ? 1754 : 700, ehFundo ? 'image/jpeg' : 'image/png').then((url) => {
          marcar();
          if (ehFundo) pag().fundo = url; else { const e = selEl(); if (e) e.src = url; }
          desenharPalco(); desenharPainel(); AF.aviso(ehFundo ? 'Arte colocada no fundo.' : 'Imagem colocada.');
        }, () => AF.aviso('Não consegui abrir esta imagem. Tente outra.'));
      });
    });
  }
  function atualizarConf() {
    const c = document.querySelector('#mdPainel .md-conf ul'); if (!c) return;
    c.innerHTML = conferir(E.m).map((x) => '<li class="' + (x[0] ? 'ok' : 'falta') + '">' + (x[0] ? '✓ ' : '• ') + esc(x[1]) + '</li>').join('');
  }
  // Imagem menor, para caber no aparelho (o original fica com a ilha)
  function reduzir(arq, max, tipo) {
    return new Promise((ok, erro) => {
      const r = new FileReader();
      r.onerror = erro;
      r.onload = () => {
        const img = new Image();
        img.onerror = erro;
        img.onload = () => {
          const k = Math.min(1, max / Math.max(img.width, img.height));
          const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          ok(c.toDataURL(tipo, 0.85));
        };
        img.src = r.result;
      };
      r.readAsDataURL(arq);
    });
  }

  /* Arrastar e mudar o tamanho (mouse e dedo) */
  function ligarArraste() {
    const pg = document.getElementById('mdPagina'); if (!pg || E.previa) return;
    pg.addEventListener('pointerdown', (ev) => {
      const alvoEl = ev.target.closest('[data-el]');
      if (!alvoEl) { if (E.sel) { E.sel = null; desenharPalco(); desenharPainel(); } return; }
      const e = pag().els.find((x) => x.id === alvoEl.dataset.el); if (!e) return;
      ev.preventDefault();
      const redim = !!ev.target.closest('[data-alca]');
      if (E.sel !== e.id) { E.sel = e.id; document.querySelectorAll('#mdPagina .md-sel').forEach((x) => x.classList.remove('md-sel')); alvoEl.classList.add('md-sel'); desenharPainel(); }
      const r = pg.getBoundingClientRect(); const mm = LARG / r.width;
      const x0 = ev.clientX, y0 = ev.clientY, ini = { x: e.x, y: e.y, w: e.w, h: e.h };
      let moveu = false;
      alvoEl.setPointerCapture(ev.pointerId);
      const mover = (m) => {
        const dx = (m.clientX - x0) * mm, dy = (m.clientY - y0) * mm;
        if (!moveu && Math.abs(dx) + Math.abs(dy) < 0.8) return;
        if (!moveu) { marcar(); moveu = true; }
        if (redim) { e.w = Math.max(4, Math.round(ini.w + dx)); e.h = Math.max(4, Math.round(ini.h + dy)); }
        else { e.x = Math.round(Math.min(LARG - 2, Math.max(-e.w + 2, ini.x + dx))); e.y = Math.round(Math.min(ALT - 2, Math.max(-e.h + 2, ini.y + dy))); }
        alvoEl.style.left = pc(e.x, LARG); alvoEl.style.top = pc(e.y, ALT); alvoEl.style.width = pc(e.w, LARG); alvoEl.style.height = pc(e.h, ALT);
      };
      const soltar = () => {
        alvoEl.removeEventListener('pointermove', mover); alvoEl.removeEventListener('pointerup', soltar); alvoEl.removeEventListener('pointercancel', soltar);
        if (moveu) { desenharPainel(); }
      };
      alvoEl.addEventListener('pointermove', mover); alvoEl.addEventListener('pointerup', soltar); alvoEl.addEventListener('pointercancel', soltar);
    });
    pg.addEventListener('keydown', (ev) => {
      const e = selEl(); if (!e) return;
      const passo = ev.shiftKey ? 5 : 1; const mov = { ArrowLeft: [-passo, 0], ArrowRight: [passo, 0], ArrowUp: [0, -passo], ArrowDown: [0, passo] }[ev.key];
      if (mov) { ev.preventDefault(); marcar(); e.x += mov[0]; e.y += mov[1]; desenharPalco(); desenharPainel(); const f = document.querySelector('[data-el="' + e.id + '"]'); if (f) f.focus(); }
      else if (ev.key === 'Delete') { ev.preventDefault(); AF.ACOES.mdApagar(); }
      else if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); }
    });
    pg.addEventListener('focusin', (ev) => {
      const alvoEl = ev.target.closest('[data-el]'); if (!alvoEl || E.sel === alvoEl.dataset.el) return;
      E.sel = alvoEl.dataset.el; document.querySelectorAll('#mdPagina .md-sel').forEach((x) => x.classList.remove('md-sel')); alvoEl.classList.add('md-sel'); desenharPainel();
    });
  }

  /* Botões do editor */
  AF.ACOES.mdPagina = (b) => { E.pag = Number(b.dataset.i); E.sel = null; AF.desenhar(true); };
  AF.ACOES.mdPrevia = () => { E.previa = !E.previa; E.sel = null; AF.desenhar(true); };
  AF.ACOES.mdAdd = (b) => {
    const t = b.dataset.tipo; marcar();
    const tam = { texto: [60, 70, 120, 12], qr: [240, 150, 38, 44], assinatura: [100, 150, 85, 34], imagem: [20, 15, 40, 30], quadro: [20, 40, 257, 110] }[t];
    const n = el(t, tam[0], tam[1], tam[2], tam[3], t === 'texto' ? { texto: 'Novo texto' } : (t === 'assinatura' ? { papel: 'COORD', tam: 10 } : (t === 'quadro' ? { fonte: 'Montserrat', tam: 10 } : {})));
    pag().els.push(n); E.sel = n.id; E.previa = false; AF.desenhar(true);
    if (t === 'texto') { const x = document.getElementById('mdTexto'); if (x) { x.focus(); x.select(); } }
  };
  AF.ACOES.mdSoltar = () => { E.sel = null; desenharPalco(); desenharPainel(); };
  AF.ACOES.mdApagar = () => { const e = selEl(); if (!e) return; marcar(); pag().els = pag().els.filter((x) => x.id !== e.id); E.sel = null; desenharPalco(); desenharPainel(); };
  AF.ACOES.mdDuplicarEl = () => { const e = selEl(); if (!e) return; marcar(); const n = copia(e); n.id = nid(); n.x += 6; n.y += 6; pag().els.push(n); E.sel = n.id; desenharPalco(); desenharPainel(); };
  AF.ACOES.mdCentro = () => { const e = selEl(); if (!e) return; marcar(); e.x = Math.round((LARG - e.w) / 2); desenharPalco(); desenharPainel(); };
  AF.ACOES.mdAlterna = (b) => { const e = selEl(); if (!e) return; marcar(); e[b.dataset.prop] = !e[b.dataset.prop]; desenharPalco(); desenharPainel(); };
  AF.ACOES.mdAlinha = (b) => { const e = selEl(); if (!e) return; marcar(); e.alinha = b.dataset.a; desenharPalco(); desenharPainel(); };
  AF.ACOES.mdCor = (b) => {
    marcar();
    if (b.dataset.alvo === 'pagCor') pag().cor = b.dataset.cor; else { const e = selEl(); if (e) e.cor = b.dataset.cor; }
    desenharPalco(); desenharPainel();
  };
  AF.ACOES.mdCampo = (b) => {
    const t = document.getElementById('mdTexto'); const e = selEl(); if (!t || !e) return;
    marcar();
    const ins = '{{' + b.dataset.campo + '}}'; const i = t.selectionStart != null ? t.selectionStart : t.value.length; const f = t.selectionEnd != null ? t.selectionEnd : i;
    e.texto = t.value.slice(0, i) + ins + t.value.slice(f); t.value = e.texto; t.focus(); t.setSelectionRange(i + ins.length, i + ins.length);
    desenharPalco(); atualizarConf();
  };
  AF.ACOES.mdTirarFundo = () => { marcar(); pag().fundo = null; desenharPalco(); desenharPainel(); };
  AF.ACOES.mdDesfazer = () => {
    if (!E.hist.length) { AF.aviso('Não há o que desfazer.'); return; }
    E.m = JSON.parse(E.hist.pop()); if (!selEl()) E.sel = null; AF.desenhar(true);
  };
  AF.ACOES.mdSalvar = () => {
    const nome = (document.getElementById('mdNome') || {}).value;
    if (nome != null) E.m.nome = nome.trim() || E.m.nome;
    E.m.atualizado = AF.dataBR(AF.hoje()) + ' às ' + AF.agora();
    const lista = todos(); const i = lista.findIndex((x) => x.id === E.m.id);
    if (i >= 0) lista[i] = copia(E.m); else lista.push(copia(E.m));
    try { localStorage.setItem(chave(), JSON.stringify(lista)); } catch (er) { AF.aviso('Não coube neste aparelho: use uma arte de fundo menor.'); return; }
    E.mudou = false;
    const falta = conferir(E.m).filter((c) => !c[0]).map((c) => c[1]);
    AF.registrar('salvou o modelo de certificado ' + E.m.nome);
    AF.aviso(falta.length ? 'Modelo salvo. Ainda falta: ' + falta.join('; ') + '.' : 'Modelo salvo e pronto para usar.');
    AF.desenhar(true);
  };
  // Sair do editor com mudanças sem salvar: avisa uma vez
  window.addEventListener('hashchange', (ev) => {
    if (!E || !E.mudou) return;
    if (String(ev.oldURL).indexOf('#/modelos/' + E.m.id) < 0 || String(ev.newURL).indexOf('#/modelos/' + E.m.id) >= 0) return;
    if (window.confirm('O modelo tem mudanças que não foram salvas. Salvar agora?')) {
      const lista = todos(); const i = lista.findIndex((x) => x.id === E.m.id);
      E.m.atualizado = AF.dataBR(AF.hoje()) + ' às ' + AF.agora();
      if (i >= 0) lista[i] = copia(E.m); else lista.push(copia(E.m));
      guardar(lista);
    }
    E = null;
  });

  /* Para o "Gerar certificados" escolher o modelo */
  AF.modelosDaIlha = () => todos().filter((m) => conferir(m).every((c) => c[0]));
})(window.AF);
