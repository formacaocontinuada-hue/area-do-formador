/*
  LIGAÇÃO COM O APPS SCRIPT — Área do Formador
  - Se js/config.js tiver o endereço do Apps Script (API), as telas usam os dados de verdade.
  - Se estiver vazio, tudo funciona com os dados de exemplo (modo teste).
  Entrada: grupo (ilha) → código no e-mail institucional do grupo → quem está usando.
  O que o grupo cria (turmas, encontros, presenças, relatórios, atividades, eventos, gerar certificados)
  fica guardado na planilha do Portal, com o nome de quem mudou.
*/
(function (AF) {
  'use strict';
  const URL_API = ((window.AF_CONFIG || {}).API || '').trim();
  if (!URL_API) return; // modo teste

  const { D } = AF;
  AF.modoTeste = false;
  document.documentElement.classList.add('qs-api');
  const $ = (id) => document.getElementById(id);

  /* ---------- carregando ---------- */
  let nCarregando = 0;
  function carregando(on, texto) {
    nCarregando = Math.max(0, nCarregando + (on ? 1 : -1));
    let el = $('carregando');
    if (!el) { el = document.createElement('div'); el.id = 'carregando'; el.className = 'qs-carregando'; el.setAttribute('role', 'status'); el.innerHTML = '<div><img src="' + AF.mascote('sincronizando') + '" alt=""><p></p></div>'; document.body.appendChild(el); }
    el.querySelector('p').textContent = texto || 'Carregando…';
    el.hidden = nCarregando === 0;
  }

  /* ---------- chamada ---------- */
  AF.api = function (acao, dados, texto) {
    if (texto) carregando(true, texto);
    const corpo = Object.assign({ acao, token: (AF.acesso && AF.acesso.token) || '', idFormador: AF.formador ? AF.formador.id : '' }, dados || {});
    return fetch(URL_API, { method: 'POST', body: JSON.stringify(corpo) })
      .then((r) => r.json())
      .catch(() => { throw new Error('Sem conexão com o Portal agora. Confira a internet e tente de novo.'); })
      .then((r) => {
        if (r.ok) return r.dados;
        if (r.sair) { sairLocal(); AF.desenhar(); }
        throw new Error(r.erro || 'Não deu certo. Tente de novo.');
      })
      .finally(() => { if (texto) carregando(false); });
  };
  const falhou = (e) => AF.aviso(e.message);
  function sairLocal() {
    AF.gravar('af-acesso', null); AF.gravar('af-formador', null);
    AF.acesso = null; AF.formador = null; AF.estado.entrada = { passo: 'ilha', ilha: '' };
  }

  /* ---------- guardar o que o grupo cria ---------- */
  const COLECOES = ['turmas', 'encontros', 'atividades', 'eventos', 'pedidosMaterial', 'paraGerar', 'pessoas'];
  // Das pessoas, só as turmas montadas pelo grupo (o resto vem do cadastro e dos certificados)
  const recorte = (c, x) => c === 'pessoas' ? { id: x.id, nome: x.nome, cargo: x.cargo || '', escola: x.escola || '', turmas: x.turmas || [] } : x;
  const vale = (c, x) => x && x.id && !x.somenteLeitura && (c !== 'paraGerar' || x.situacao === 'enviado') && (c !== 'pessoas' || x._novo || (x.turmas || []).length || foto.pessoas[x.id]);
  let foto = {};
  function fotografar() { foto = {}; COLECOES.forEach((c) => { foto[c] = {}; (D[c] || []).forEach((x) => { if (x && x.id && (c !== 'pessoas' || x._guardada)) foto[c][x.id] = JSON.stringify(recorte(c, x)); }); }); }
  function diminuir(dataUrl) {
    // vai diminuindo até caber (a planilha guarda até uns 45 mil caracteres por item)
    return new Promise((ok) => {
      const img = new Image();
      img.onload = () => {
        const passos = [[480, 0.5], [400, 0.45], [320, 0.4], [260, 0.35], [200, 0.3]];
        let r = '';
        for (const [lado, q] of passos) {
          const k = Math.min(1, lado / Math.max(img.width, img.height)); const c = document.createElement('canvas');
          c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          r = c.toDataURL('image/jpeg', q); if (r.length < 28000) break;
        }
        ok(r.length < 36000 ? r : '');
      };
      img.onerror = () => ok('');
      img.src = dataUrl;
    });
  }

  let guardando = false, deNovo = false;
  async function guardar() {
    if (!AF.acesso || !AF.formador) return;
    if (guardando) { deNovo = true; return; }
    guardando = true;
    try {
      for (const c of COLECOES) {
        const agora = {};
        for (const x of (D[c] || [])) {
          if (!vale(c, x)) continue;
          if (x.relatorio && x.relatorio.foto && x.relatorio.foto.length > 28000) x.relatorio.foto = await diminuir(x.relatorio.foto);
          const item = recorte(c, x); const j = JSON.stringify(item); agora[x.id] = 1;
          if (foto[c][x.id] === j) continue;
          await AF.api('dados.salvar', { colecao: c, item });
          foto[c][x.id] = j;
        }
        for (const id of Object.keys(foto[c])) {
          if (agora[id]) continue;
          await AF.api('dados.apagar', { colecao: c, id });
          delete foto[c][id];
        }
      }
    } catch (e) {
      AF.aviso('Não consegui guardar agora: ' + e.message + ' Vou tentar de novo na próxima mudança.');
    } finally {
      guardando = false;
      if (deNovo) { deNovo = false; setTimeout(guardar, 200); }
    }
  }
  let timer = null;
  function ligarGuardar() {
    if (AF.desenhar._guarda) return;
    const desenharOriginal = AF.desenhar;
    AF.desenhar = function () { const r = desenharOriginal.apply(this, arguments); clearTimeout(timer); timer = setTimeout(guardar, 400); return r; };
    AF.desenhar._guarda = true;
  }
  const registrarOriginal = AF.registrar;
  AF.registrar = (oque) => { registrarOriginal(oque); AF.api('dados.registrar', { oque }).catch(() => {}); };

  /* ---------- dados → telas ---------- */
  function aplicar(r) {
    ['ano', 'ilha', 'formadores', 'pessoas', 'turmas', 'encontros', 'atividades', 'eventos', 'pedidosMaterial', 'paraGerar', 'calendario', 'perfil', 'correcoesAbertas']
      .forEach((k) => { if (r[k] !== undefined) D[k] = r[k]; });
    // Regras do ano: o que vale de fato em 2026 (o exemplo da tela de teste não entra aqui).
    D.regras = {
      programas: Array.isArray(r.programas) ? r.programas : [], encontrosPrevistos: 0,
      certificados: [
        { nome: 'Etapa I — Formação em Rede', soma: 'Presença nos eventos da Etapa I (listas de presença da SEMEC)', carga: 'a soma dos eventos em que a pessoa esteve', quem: 'SEMEC, pelo motor de certificados', quando: 'No fim do ano' },
        { nome: 'Etapa II — Formação do Centro de Ensino', soma: 'Encontros da formação na escola', carga: 'a soma dos encontros com presença', quem: 'SEMEC, com a lista da escola', quando: 'No fim do ano' },
        { nome: 'Programas (ProLEEI, Alfabetiza MT e outros)', soma: 'Encontros e atividades do programa', carga: 'conforme o programa', quem: 'SEMEC, com a lista revisada pelo grupo', quando: 'No fim do programa' },
        { nome: 'Eventos (palestras e seminários)', soma: 'Presença no evento', carga: 'a carga do evento', quem: 'SEMEC, com a lista da equipe que organizou', quando: 'Depois da conferência da lista' }
      ]
    };
    D.pessoas.forEach((p) => { p.certificados = p.certificados || []; p.presencas = p.presencas || []; if (p.emFormacao === undefined) p.emFormacao = true; if ((p.turmas || []).length || !p.certificados.length) p._guardada = true; });
    D.registro = (r.registro || []).map((x) => ({ quando: x.quando, quem: x.quem, oque: x.oque }));
    D.meusCertificados = []; D.historico = []; AF.estado.certLiberado = false;
    D.correcoes = []; D.fichas = {}; D._corCarregadas = false;
    fotografar();
  }

  AF.preparar = function () {
    ligarGuardar();
    if (AF.acesso && !AF.acesso.token) sairLocal();
    if (AF.acesso) {
      return AF.api('formador.inicio', null, 'Abrindo a Área do Formador…').then((r) => {
        aplicar(r);
        if (AF.formador && !D.formadores.some((f) => f.id === AF.formador.id)) { AF.formador = null; AF.gravar('af-formador', null); }
      });
    }
    return AF.api('entrada.ilhas', null, 'Abrindo…').then((r) => { D.ilhas = r.ilhas; });
  };
  const recarregar = () => AF.preparar().then(() => AF.desenhar(), falhou);

  /* ---------- entrada ---------- */
  AF.ACOES.escolherIlha = (el) => {
    const id = el.dataset.id;
    AF.api('entrada.codigoIlha', { idIlha: id }, 'Mandando o código…').then((r) => {
      const i = D.ilhas.find((x) => x.id === id); if (r.email) i.email = r.email;
      AF.estado.entrada = { passo: 'codigo', ilha: id }; AF.desenhar();
      setTimeout(() => { const c = $('eCodigo'); if (c) c.focus(); }, 50);
    }, falhou);
  };
  AF.ACOES.reenviarCodigo = () => AF.api('entrada.codigoIlha', { idIlha: AF.estado.entrada.ilha }, 'Mandando de novo…')
    .then(() => AF.aviso('Mandei um código novo. Olhe também a caixa de spam.'), falhou);
  AF.ACOES.conferirCodigo = () => {
    const codigo = $('eCodigo').value.replace(/\D/g, '');
    if (codigo.length !== 6) { AF.aviso('O código tem 6 números.'); return; }
    AF.api('entrada.conferir', { tipo: 'ilha', idIlha: AF.estado.entrada.ilha, codigo }, 'Conferindo…').then((r) => {
      AF.acesso = { ilha: r.ilha.id, nome: r.ilha.nome, ate: r.ate, token: r.token }; AF.gravar('af-acesso', AF.acesso);
      D.ilha = r.ilha.nome; D.formadores = r.formadores; AF.estado.entrada = { passo: 'ilha', ilha: '' }; location.hash = '#/inicio';
      return recarregar();
    }, falhou);
  };
  const sairOriginal = AF.ACOES.sairAparelho;
  AF.ACOES.sairAparelho = (el, ev) => { if (AF.acesso && AF.acesso.token) AF.api('entrada.sair').catch(() => {}); sairOriginal(el, ev); recarregar(); };

  /* ---------- certificados ---------- */
  AF.abrirPdf = (id, baixar) => {
    const jan = baixar ? null : window.open('', '_blank');
    AF.api('cert.pdf', { id }, baixar ? 'Baixando o certificado…' : 'Abrindo o certificado…').then((r) => {
      const bin = atob(r.pdf); const bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const nome = r.nome || 'Certificado.pdf';
      return AF.pdfComTitulo(bytes, r.titulo || nome.replace(/\.pdf$/i, '')).then((pronto) => {
        const arq = new Blob([pronto], { type: 'application/pdf' });
        // Ver: o nome do arquivo vai junto (quem salvar pelo visualizador já recebe o nome certo).
        const url = URL.createObjectURL(typeof File === 'function' ? new File([arq], nome, { type: 'application/pdf' }) : arq);
        if (baixar) { const a = document.createElement('a'); a.href = url; a.download = nome; document.body.appendChild(a); a.click(); a.remove(); }
        else if (jan) { try { jan.document.title = nome; } catch (e) {} jan.location.href = url; } else window.open(url, '_blank');
        setTimeout(() => URL.revokeObjectURL(url), 120000);
      });
    }).catch((e) => { if (jan) jan.close(); falhou(e); });
  };
  /* O PDF sai do Drive com um título interno de rascunho (TEMP_CERT_…). Troca pelo nome do certificado; se não der, abre como veio. */
  let pdfLibTitulo = null;
  AF.pdfComTitulo = (bytes, titulo) => {
    if (!pdfLibTitulo) pdfLibTitulo = window.PDFLib ? Promise.resolve(window.PDFLib) : new Promise((ok, falha) => {
      const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js';
      s.onload = () => ok(window.PDFLib); s.onerror = () => { pdfLibTitulo = null; falha(new Error('sem pdf-lib')); }; document.head.appendChild(s);
    });
    return pdfLibTitulo.then((L) => L.PDFDocument.load(bytes, { updateMetadata: false })).then((doc) => {
      doc.setTitle(titulo, { showInWindowTitleBar: true }); doc.setProducer('Portal SEMEC'); doc.setCreator('Portal SEMEC');
      return doc.save();
    }).catch(() => bytes);
  };
  /* Meu grupo → "Na rede toda": procura qualquer servidor da rede (todas as equipes ajudam nas correções) */
  let redeT = null;
  AF.buscarRede = (termo) => {
    clearTimeout(redeT);
    redeT = setTimeout(() => {
      AF.api('formador.buscar', { termo }).then((r) => { D.rede = r.rede || []; AF.estado.grupo.redeErro = ''; })
        .catch((e) => { D.rede = []; AF.estado.grupo.redeErro = e.message; })
        .then(() => {
          AF.estado.grupo.redeTermo = termo;
          if (!/^#\/grupo/.test(location.hash) || (AF.estado.grupo.termo || '').trim().toLowerCase() !== termo) return;
          const b = document.getElementById('busca'); const foco = b && document.activeElement === b; const pos = b ? b.selectionStart : 0;
          AF.desenhar(true);
          const b2 = document.getElementById('busca'); if (foco && b2) { b2.focus(); try { b2.setSelectionRange(pos, pos); } catch (e) { /* nada */ } }
        });
    }, 700);
  };

  const testeOriginal = AF.ACOES.teste;
  AF.ACOES.teste = (el, ev) => {
    const t = el.dataset.t;
    if ((t === 'abrir' || t === 'baixar') && el.dataset.id) return AF.abrirPdf(el.dataset.id, t === 'baixar');
    if (t === 'pdf') return window.print();
    if (t === 'corrigir') return AF.aviso('Quem pede a correção é a escola da pessoa, na Área da Escola. O pedido chega para o seu grupo por e-mail.');
    return testeOriginal(el, ev);
  };
  // Meus certificados: confere CPF e aniversário no Apps Script (o CPF não fica guardado)
  AF.ACOES.liberarCert = () => {
    const cpf = $('cCpf'); const nums = cpf.value.replace(/\D/g, '');
    if (nums.length !== 11) { AF.aviso('O CPF precisa ter 11 números.'); return; }
    const dia = $('cDia').value, mes = $('cMes').value;
    if (!dia || !mes) { AF.aviso('Escolha o dia e o mês do aniversário.'); return; }
    cpf.value = '';
    AF.api('formador.meusCertificados', { cpf: nums, dia, mes }, 'Conferindo…').then((r) => {
      D.meusCertificados = r.meusCertificados; D.historico = r.historico; AF.estado.certLiberado = true; AF.desenhar();
    }, falhou);
  };

  /* ---------- gerar certificados: a lista sai das turmas e dos eventos do grupo ---------- */
  const horasDe = (e) => { const [a, b] = [e.inicio, e.fim].map((h) => Number(String(h).slice(0, 2)) + Number(String(h).slice(3, 5)) / 60); return Math.max(0, Math.round((b - a) * 2) / 2); };
  const br = (iso) => AF.dataBR(iso);
  function montarParaGerar() {
    const feitos = {}; (D.paraGerar || []).forEach((g) => { if (g.situacao === 'enviado') feitos[g.id] = g; });
    const lista = [];
    D.turmas.forEach((t) => {
      const id = 'g-' + t.id; if (feitos[id]) { lista.push(feitos[id]); return; }
      const encs = D.encontros.filter((e) => e.turma === t.id).sort((a, b) => a.data.localeCompare(b.data));
      if (!encs.length) return;
      const passados = encs.filter((e) => e.data < AF.hoje()); const futuros = encs.filter((e) => e.data >= AF.hoje());
      const semRel = passados.filter((e) => !(e.relatorio && e.relatorio.feito));
      const pessoas = D.pessoas.filter((p) => AF.estaNa(p, t.id)).map((p) => {
        const h = passados.reduce((s, e) => s + (e.presentes.some((x) => x.p === p.id) ? horasDe(e) : 0), 0);
        return { p: p.id, horas: h, aviso: h ? '' : 'Sem presença registrada' };
      });
      const g = { id, tipo: 'Formação', nome: t.programa + ' — ' + t.nome, periodo: br(encs[0].data) + ' a ' + br(encs[encs.length - 1].data),
        carga: passados.reduce((s, e) => s + horasDe(e), 0), regra: 'Encontros da turma', verso: passados.map((e) => e.titulo + ' (' + br(e.data) + ') — ' + horasDe(e) + ' horas'), pessoas };
      if (futuros.length) Object.assign(g, { situacao: 'aguardando', motivo: 'Ainda há encontros marcados (' + futuros.map((e) => br(e.data).slice(0, 5)).join(', ') + '). Gere depois do último encontro e dos relatórios.' });
      else if (semRel.length) Object.assign(g, { situacao: 'pendente', pendencias: semRel.map((e) => ({ txt: 'Falta o relatório do encontro "' + e.titulo + '" (' + br(e.data) + ').', href: '#/relatorio/' + e.id })) });
      else g.situacao = 'pronto';
      lista.push(g);
    });
    (D.eventos || []).forEach((v) => {
      const id = 'g-' + v.id; if (feitos[id]) { lista.push(feitos[id]); return; }
      const passou = v.data < AF.hoje();
      const g = { id, tipo: 'Evento', nome: v.nome, periodo: br(v.data), carga: v.horas, regra: 'Presença no evento', verso: [v.nome + ' — ' + v.horas + ' horas'],
        pessoas: (v.presentes || []).map((x) => ({ p: x.p, horas: v.horas })) };
      if (!passou) Object.assign(g, { situacao: 'aguardando', motivo: 'O evento ainda não aconteceu.' });
      else if (!(v.presentes || []).length) Object.assign(g, { situacao: 'pendente', pendencias: [{ txt: 'Nenhuma presença registrada no evento.', href: '#/presenca/' + v.id }] });
      else g.situacao = 'pronto';
      lista.push(g);
    });
    Object.keys(feitos).forEach((id) => { if (!lista.some((g) => g.id === id)) lista.push(feitos[id]); });
    D.paraGerar = lista;
  }
  const telaGerar = AF.TELAS.gerar;
  AF.TELAS.gerar = (partes) => { if (!partes[1] || !AF.estado.gerar) montarParaGerar(); return telaGerar(partes); };
  // Só a lista encaminhada fica guardada; a SEMEC recebe um e-mail e gera os certificados
  const gerarFinalOriginal = AF.ACOES.gerarFinal;
  AF.ACOES.gerarFinal = (el, ev) => {
    const G = AF.estado.gerar || {}; const id = G.id; const fora = G.fora || [];
    const revisado = { nome: G.nome, carga: G.carga, periodo: G.periodo, verso: String(G.verso || '').split('\n').filter(Boolean) };
    const avisoOriginal = AF.aviso; let avisoTeste = '';
    AF.aviso = (m) => { avisoTeste = m; };
    try { gerarFinalOriginal(el, ev); } finally { AF.aviso = avisoOriginal; }
    const g = D.paraGerar.find((x) => x.id === id);
    if (!g || g.situacao !== 'enviado') { if (avisoTeste) AF.aviso(avisoTeste); return; }
    Object.assign(g, revisado, { pessoas: g.pessoas.filter((x) => !fora.includes(x.p)).map((x) => Object.assign({ nome: (AF.pessoa(x.p) || {}).nome || '' }, x)), por: AF.formador.nome });
    AF.aviso('Lista encaminhada: ' + g.quantos + ' pessoas. A SEMEC recebe por e-mail, gera os certificados e eles chegam aos servidores.');
  };

  /* ---------- correções do grupo ---------- */
  const TEXTOS = { decidir: 'Gravando a decisão…', reabrir: 'Abrindo de novo…', buscarBase: 'Procurando…', anexo: 'Abrindo a lista…' };
  AF.corFazer = (acao, dados) => AF.api('formador.' + acao, dados, TEXTOS[acao]).then((r) => {
    if (acao === 'decidir' && r.lista) { D.correcoes = r.lista; D._corCarregadas = true; delete D.fichas[dados.id]; }
    if (acao === 'reabrir' && r && r.id) D.fichas[r.id] = r;
    return r;
  });
  function carregarLista() {
    if (D._corCarregando) return;
    D._corCarregando = true;
    AF.api('formador.correcoes').then((r) => { D.correcoes = r.lista; D._corCarregadas = true; }, falhou)
      .finally(() => { D._corCarregando = false; if (/^#\/(correcoes|inicio|$)/.test(location.hash || '#/')) AF.desenhar(true); });
  }
  const telaCorrecoes = AF.TELAS.correcoes;
  AF.TELAS.correcoes = (partes) => { if (!D._corCarregadas) carregarLista(); return telaCorrecoes(partes); };
  const telaCorrecao = AF.TELAS.correcao;
  const abrindo = {};
  AF.TELAS.correcao = (partes) => {
    const id = partes[1];
    if (id && !D.fichas[id] && !abrindo[id]) {
      abrindo[id] = true;
      AF.api('formador.ficha', { id }).then((f) => { D.fichas[id] = f; if (location.hash === '#/correcao/' + id) AF.desenhar(true); }, (e) => { falhou(e); location.hash = '#/correcoes'; })
        .finally(() => { delete abrindo[id]; });
    }
    return telaCorrecao(partes);
  };

  /* ---------- presença pelo QR da carteira (câmera) ---------- */
  AF.lerQrCamera = function (aoLer) {
    const caixa = document.createElement('div'); caixa.className = 'af-qr-camera'; caixa.setAttribute('role', 'dialog'); caixa.setAttribute('aria-label', 'Ler o QR da carteira');
    caixa.innerHTML = '<div><p><b>Aponte a câmera para o QR da carteira</b></p><video playsinline muted></video>' +
      '<label class="field"><span>Ou digite o código da carteira</span><input id="qrDigitado" autocomplete="off" style="text-transform:uppercase"></label>' +
      '<div class="af-acoes-linha"><button class="button button-primary" type="button" data-qr="ok">Usar o código digitado</button><button class="button button-ghost" type="button" data-qr="fechar">Fechar</button></div></div>';
    document.body.appendChild(caixa);
    const video = caixa.querySelector('video'); let fluxo = null; let parar = false;
    const fechar = () => { parar = true; if (fluxo) fluxo.getTracks().forEach((t) => t.stop()); caixa.remove(); };
    const achou = (txt) => { if (parar) return; fechar(); aoLer(String(txt || '').trim()); };
    caixa.addEventListener('click', (ev) => { const b = ev.target.closest('[data-qr]'); if (!b) return; if (b.dataset.qr === 'fechar') fechar(); else { const v = $('qrDigitado').value.trim(); if (v) achou(v); } });
    const usarJsQR = () => new Promise((ok, falha) => { if (window.jsQR) return ok(window.jsQR); const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js'; s.onload = () => ok(window.jsQR); s.onerror = falha; document.head.appendChild(s); });
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { video.remove(); return; }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(async (s) => {
      fluxo = s; video.srcObject = s; await video.play();
      const detector = 'BarcodeDetector' in window ? new window.BarcodeDetector({ formats: ['qr_code'] }) : null;
      const jsqr = detector ? null : await usarJsQR().catch(() => null);
      const tela = document.createElement('canvas'); const ctx = tela.getContext('2d', { willReadFrequently: true });
      const olhar = async () => {
        if (parar) return;
        try {
          if (detector) { const r = await detector.detect(video); if (r[0]) return achou(r[0].rawValue); }
          else if (jsqr && video.videoWidth) { tela.width = video.videoWidth; tela.height = video.videoHeight; ctx.drawImage(video, 0, 0); const r = jsqr(ctx.getImageData(0, 0, tela.width, tela.height).data, tela.width, tela.height); if (r) return achou(r.data); }
        } catch (_) { /* tenta no próximo quadro */ }
        setTimeout(olhar, 250);
      };
      olhar();
    }, () => { video.replaceWith(Object.assign(document.createElement('p'), { textContent: 'Não consegui abrir a câmera. Digite o código da carteira ou registre pelo nome.' })); });
  };
  AF.ACOES.lerQR = () => {
    const alvo = location.hash.split('/')[2];
    AF.lerQrCamera((codigo) => AF.api('presenca.qr', { codigo }, 'Conferindo a carteira…').then((p) => {
      if (!D.pessoas.some((x) => x.id === p.id)) D.pessoas.push({ id: p.id, nome: p.nome, cargo: p.cargo, escola: p.escola, turmas: [], emFormacao: true, certificados: [], presencas: [], _novo: true });
      const enc = AF.encontro(alvo); const pes = AF.pessoa(p.id);
      if (enc && enc.turma && pes && !AF.estaNa(pes, enc.turma)) pes.turmas = (pes.turmas || []).concat(enc.turma); // quem veio passa a ser da turma
      AF.estado.leitura = { alvo, p: p.id, como: 'QR' }; AF.estado.ultimo = null; AF.desenhar(true);
    }, falhou));
  };
})(window.AF);
