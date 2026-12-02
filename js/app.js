/*
  ÁREA DO FORMADOR — Fase 1 (esqueleto para testar)
  Mesmo padrão visual do Portal: topo branco, menu ☰ lateral, cartões com o Tangará.
  - Uma entrada só: escolhe o nome uma vez, o aparelho lembra.
  - Toda tela tem o caminho "Início › ..." e o botão Voltar (ida e volta).
  - O Tangará guia em cada tela.
  Nesta fase só a consulta funciona (Meu grupo e a página da pessoa), com dados de exemplo.
*/
(function () {
  'use strict';

  const D = window.EXEMPLO;
  const PORTAL = window.PORTAL || 'portal/';
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const iniciais = (n) => String(n).split(/\s+/).filter((w) => w.length > 2).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  // Imagens novas do Tangará ficam nesta área (assets/mascote); as antigas vêm do Portal.
  const PROPRIAS = ['area-formador-01','area-formador-02','area-formador-03','area-formador-04','area-formador-05','area-formador-06','bom-dia','boa-tarde','boa-noite','qr-code','presenca','documentos','sem-resultados','cursos','perfil','historico','certificados-emitido','atencao'];
  const mascote = (fig) => (PROPRIAS.includes(fig) ? 'assets/mascote/' : PORTAL + 'assets/mascote/') + 'tangara-' + fig + '.webp';

  /* ---------- quem está usando (guardado só neste aparelho) ---------- */
  const CHAVE = 'af-formador';
  function lerFormador() { try { return JSON.parse(localStorage.getItem(CHAVE) || 'null'); } catch (e) { return null; } }
  function guardarFormador(f) { try { localStorage.setItem(CHAVE, JSON.stringify(f)); } catch (e) { /* segue sem lembrar */ } }
  function esquecerFormador() { try { localStorage.removeItem(CHAVE); } catch (e) { /* nada */ } }
  let formador = lerFormador();

  /* ---------- aviso rápido ---------- */
  let avisoT;
  function aviso(t) { const a = $('aviso'); a.textContent = t; a.hidden = false; clearTimeout(avisoT); avisoT = setTimeout(() => { a.hidden = true; }, 3500); }

  /* ---------- peças das telas (componentes do Portal) ---------- */
  function guia(fig, html) {
    return '<div class="af-guia"><img src="' + mascote(fig) + '" alt=""><div class="af-balao">' + html + '</div></div>';
  }
  function cartao(href, fig, titulo, sub, destaque) {
    return '<a class="tool-card' + (destaque ? ' af-destaque' : '') + '" href="' + href + '">' +
      '<img class="tool-card-icon" src="' + mascote(fig) + '" alt="" width="88" height="88">' +
      '<strong>' + esc(titulo) + '</strong><small>' + esc(sub) + '</small></a>';
  }
  function painel(kicker, titulo, corpo, lado) {
    return '<section class="panel"><div class="panel-heading"><div><p class="kicker">' + esc(kicker) + '</p><h2>' + esc(titulo) + '</h2></div>' +
      (lado ? '<span>' + esc(lado) + '</span>' : '') + '</div>' + corpo + '</section>';
  }
  function titulo(kicker, h2, p) {
    return '<section class="page-heading"><p class="kicker">' + esc(kicker) + '</p><h2>' + esc(h2) + '</h2>' + (p ? '<p>' + p + '</p>' : '') + '</section>';
  }
  const RODAPE = '<footer class="site-footer"><strong>Portal SEMEC</strong><span>Secretaria Municipal de Educação de Tangará da Serra</span></footer>';
  function pessoaPorId(id) { return D.pessoas.find((p) => p.id === id); }

  /* ---------- telas ---------- */
  const TELAS = {
    entrada() {
      return {
        entrada: true, titulo: 'Entrada',
        html: '<div class="auth-shell"><section class="auth-intro"><span class="auth-brand"><img src="' + PORTAL + 'assets/marca/brasao-tangara.webp" alt="Brasão de Tangará da Serra">' +
          '<span><strong>Prefeitura Municipal de Tangará da Serra</strong><small>SEMEC — Secretaria Municipal de Educação</small></span></span>' +
          '<p class="auth-kicker">Portal SEMEC</p><h2>Área do Formador</h2></section>' +
          '<section class="auth-card" aria-labelledby="entrada-titulo"><img class="auth-mascot" src="' + mascote('boas-vindas') + '" alt="">' +
          '<p class="auth-kicker">' + esc(D.ilha) + '</p><h1 id="entrada-titulo">Quem está usando?</h1>' +
          '<p>Toque no seu nome. Este aparelho vai lembrar de você, e você não precisa escolher de novo.</p>' +
          '<div class="af-nomes">' + D.formadores.map((f) => '<button type="button" data-formador="' + esc(f.id) + '"><span class="af-ini">' + esc(iniciais(f.nome)) + '</span>' + esc(f.nome) + '</button>').join('') + '</div>' +
          '</section></div>'
      };
    },

    inicio() {
      const hora = new Date().getHours();
      const saud = hora < 12 ? 'Bom dia' : (hora < 18 ? 'Boa tarde' : 'Boa noite');
      const pedidos = D.pessoas.filter((p) => p.pedido);
      return {
        titulo: 'Início do Formador', caminho: [],
        html: guia(hora < 12 ? 'bom-dia' : (hora < 18 ? 'boa-tarde' : 'boa-noite'), '<b>' + saud + ', ' + esc(formador.nome.split(' ')[0]) + '!</b> O que você quer fazer hoje? Toque num dos cartões. O menu ☰ lá em cima também leva a todos os lugares.') +
          '<div class="tool-grid">' +
            cartao('#/presenca', 'qr-code', 'Registrar presença', 'Ler o QR do crachá no encontro ou no evento.', true) +
            cartao('#/formacoes', 'area-formador-05', 'Marcar um encontro', 'Escolher a turma, o dia e o lugar.') +
            cartao('#/grupo', 'area-formador-04', 'Ver meu grupo', 'As pessoas das suas formações, com certificados e presenças.') +
            cartao('#/eventos', 'gerar-evento', 'Organizar um evento', 'Seminário, semana pedagógica e outros eventos.') +
            cartao('#/material', 'documentos', 'Pedir material', 'Pedido para a logística, pronto para o 1Doc.') +
          '</div>' +
          (pedidos.length ? painel('Precisa de você', 'Pedidos de correção', pedidos.map((p) =>
            '<div class="af-pedido"><p><b>' + esc(p.escola) + '</b> pediu correção para <b>' + esc(p.nome) + '</b>: "' + esc(p.pedido) + '"</p>' +
            '<span class="af-quando">Pedido de correção · hoje</span><div class="af-acoes-linha"><a class="button button-primary" href="#/pessoa/' + p.id + '">Ver e responder</a></div></div>').join(''), pedidos.length + (pedidos.length > 1 ? ' pedidos' : ' pedido')) : '') +
          painel('Agenda', 'Próximos encontros', '<div class="af-lista">' + D.proximos.map((e) =>
            '<div class="af-linha"><span><span class="af-nome">' + esc(e.titulo) + '</span><span class="af-sub">' + esc(e.data) + ' · ' + esc(e.hora) + ' · ' + esc(e.local) + '</span></span></div>').join('') + '</div>')
      };
    },

    grupo(params) {
      const filtro = params.filtro || 'todos';
      const termo = (params.termo || '').trim().toLowerCase();
      const ok = (p) => (filtro === 'todos' || (filtro === 'pedido' && p.pedido) || (filtro === 'fora' && !p.emFormacao)) &&
        (!termo || p.nome.toLowerCase().includes(termo) || p.escola.toLowerCase().includes(termo));
      const lista = D.pessoas.filter(ok);
      const chip = (v, t) => '<button class="af-chip" type="button" data-filtro="' + v + '" aria-pressed="' + (filtro === v) + '">' + t + '</button>';
      return {
        titulo: 'Meu grupo', caminho: [['Meu grupo']],
        html: guia('area-formador-03', 'Aqui estão as <b>' + D.pessoas.length + ' pessoas</b> do seu grupo formativo em 2026. Toque num nome para ver os certificados e as presenças.') +
          '<section class="panel"><label class="af-busca"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/></svg>' +
            '<span class="sr-only">Procurar pelo nome ou pela escola</span><input id="busca" type="search" placeholder="Procurar pelo nome ou pela escola" value="' + esc(params.termo || '') + '" autocomplete="off"></label>' +
          '<div class="af-chips">' + chip('todos', 'Todos') + chip('pedido', 'Com pedido') + chip('fora', 'Sem formação') + '</div></section>' +
          painel(D.ilha, 'Pessoas do grupo', lista.length ? '<div class="af-lista">' + lista.map((p) =>
            '<a class="af-linha" href="#/pessoa/' + p.id + '"><span class="af-ini">' + esc(iniciais(p.nome)) + '</span><span><span class="af-nome">' + esc(p.nome) + '</span>' +
            '<span class="af-sub">' + esc(p.cargo) + ' · ' + esc(p.escola) + '</span>' +
            (p.pedido ? '<span class="pill pill-waiting">Pedido de correção</span>' : (!p.emFormacao ? '<span class="pill pill-muted">Sem formação este ano</span>' : '')) +
            '</span><span class="af-seta" aria-hidden="true">›</span></a>').join('') + '</div>'
            : guia('sem-resultados', 'Não achei ninguém assim. Confira a escrita ou toque em <b>Todos</b>.'), lista.length + ' de ' + D.pessoas.length) +
          '<p class="af-quando">Pôr e tirar pessoas do grupo e trocar de turma chega na próxima fase.</p>'
      };
    },

    pessoa(params) {
      const p = pessoaPorId(params.id);
      if (!p) return { titulo: 'Pessoa', caminho: [['Meu grupo', '#/grupo'], ['Pessoa']], html: guia('404', 'Não encontrei essa pessoa. Volte para <a href="#/grupo">Meu grupo</a>.') };
      const certs = p.certificados.length ? p.certificados.map((c) =>
        '<div class="af-cert"><div class="af-cert-topo"><span class="pill pill-ok">Emitido</span><span class="af-quando">' + esc(c.data) + '</span></div>' +
        '<p><b>' + esc(c.evento) + '</b><br>' + esc(c.horas) + '</p>' +
        '<div class="af-acoes-linha"><button class="button button-ghost" type="button" data-teste="abrir">Abrir</button><button class="button button-ghost" type="button" data-teste="baixar">Baixar</button>' +
        '<button class="button button-primary" type="button" data-teste="corrigir">Corrigir</button></div></div>').join('')
        : guia('certificados-emitido', esc(p.nome.split(' ')[0]) + ' ainda não tem certificado em 2026.');
      return {
        titulo: p.nome.split(' ')[0], caminho: [['Meu grupo', '#/grupo'], [p.nome]],
        html: '<section class="panel"><div class="af-pessoa-topo"><span class="af-ini grande">' + esc(iniciais(p.nome)) + '</span><div><h2>' + esc(p.nome) + '</h2><p>' + esc(p.cargo) + ' · ' + esc(p.escola) + '<br>Turma: ' + esc(p.turma) + '</p></div></div></section>' +
          (p.pedido ? guia('atencao', 'A escola pediu uma correção. Confira e escolha <b>Corrigir</b> ou <b>Não procede</b>.') + '<div class="af-pedido"><p><b>Pedido da escola</b><br>"' + esc(p.pedido) + '"</p><div class="af-acoes-linha"><button class="button button-primary" type="button" data-teste="corrigir">Corrigir</button><button class="button button-ghost" type="button" data-teste="naoprocede">Não procede</button></div></div>' : '') +
          painel('Certificados', 'Certificados de 2026', certs, p.certificados.length ? String(p.certificados.length) : '') +
          painel('Presenças', 'Encontros em que esteve', p.presencas.length ? '<div class="af-lista">' + p.presencas.map((x) => '<div class="af-linha"><span class="pill pill-ok">Presente</span><span>' + esc(x) + '</span></div>').join('') + '</div>'
            : guia('presenca', 'Nenhuma presença registrada este ano.'))
      };
    },

    construcao(params) {
      const C = {
        presenca: ['Registrar presença', 'qr-code', ['Escolher o encontro ou o evento', 'Ler o QR do crachá: aparece a foto, o nome e o cargo; você confirma', 'Esqueceu o crachá: registro manual com documento, também com a foto', 'Funciona sem internet e envia sozinho quando a conexão volta']],
        formacoes: ['Formações', 'cursos', ['Planejamento seguindo as regras do ano', 'Turmas dos programas, com as pessoas do grupo', 'Marcar um encontro: o Tangará pergunta uma coisa de cada vez', 'Relatório do encontro no modelo pronto', 'Atividades a distância, com aviso no e-mail']],
        eventos: ['Eventos', 'gerar-evento', ['Lista de tarefas em ordem: planejar, pedir material, abrir inscrições, presença, conferir, gerar certificados', 'Inscrições com vagas; o público de fora recebe o QR no e-mail', 'Cerimonial e itens de licitação']],
        equipe: ['Minha equipe', 'area-formador-02', ['Os formadores da sua ilha', 'Cada ação leva o nome de quem fez']],
        material: ['Pedir material', 'documentos', ['Escolher os itens e as quantidades', 'O texto formal sai pronto, com botão Copiar', 'O passo a passo para enviar pelo 1Doc à logística']],
        perfil: ['Meu perfil', 'perfil', ['Sua foto e seus dados institucionais', 'Seu crachá com o QR', 'Seus certificados e seu histórico formativo']]
      }[params.lugar];
      return {
        titulo: C[0], caminho: [[C[0]]],
        html: '<section class="panel"><div class="state-panel"><img src="' + mascote(C[1]) + '" alt=""><h2>' + esc(C[0]) + ' está sendo construído</h2><p>Logo você vai poder:</p></div>' +
          '<div class="af-construcao"><ul>' + C[2].map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul></div></section>' +
          (params.lugar === 'perfil' ? painel('Conta', 'Quem está usando', '<p>Você entrou como <b>' + esc(formador.nome) + '</b>.</p><div class="af-acoes-linha"><button class="button button-ghost" type="button" data-trocar>Não sou eu: trocar</button></div>') : '') +
          '<div class="af-acoes-linha"><a class="button button-primary" href="#/inicio">Voltar para o Início</a></div>'
      };
    }
  };

  /* ---------- rotas ---------- */
  let estadoGrupo = { filtro: 'todos', termo: '' };
  function rota() {
    const h = (location.hash || '#/inicio').slice(2).split('/');
    if (!formador) return { tela: 'entrada', params: {} };
    switch (h[0]) {
      case 'grupo': return { tela: 'grupo', params: estadoGrupo, lugar: 'grupo' };
      case 'pessoa': return { tela: 'pessoa', params: { id: h[1] }, lugar: 'grupo' };
      case 'presenca': case 'formacoes': case 'eventos': case 'equipe': case 'material': case 'perfil':
        return { tela: 'construcao', params: { lugar: h[0] }, lugar: h[0] };
      default: return { tela: 'inicio', params: {}, lugar: 'inicio' };
    }
  }

  function desenhar(manterFoco) {
    const r = rota();
    const t = TELAS[r.tela](r.params);
    const entrada = !!t.entrada;
    document.body.classList.toggle('auth-page', entrada);
    $('topo').hidden = entrada;
    $('conteudo').className = entrada ? 'auth-main' : 'main';
    if (entrada) {
      $('tela').className = '';
      $('tela').innerHTML = t.html;
    } else {
      $('tela').className = 'content';
      const caminho = '<nav class="af-caminho" aria-label="Você está em">' +
        (r.tela !== 'inicio' ? '<a class="af-voltar" href="#" data-voltar>‹ Voltar</a>' : '') +
        '<a href="#/inicio">Início</a>' + (t.caminho || []).map((c) => ' › ' + (c[1] ? '<a href="' + c[1] + '">' + esc(c[0]) + '</a>' : '<span>' + esc(c[0]) + '</span>')).join('') + '</nav>';
      $('tela').innerHTML = caminho + t.html + RODAPE;
      $('tituloTela').textContent = t.titulo;
      $('quemIni').textContent = iniciais(formador.nome);
      $('quemNome').textContent = formador.nome;
      $('quemIlha').textContent = D.ilha;
      document.querySelectorAll('#menu-lateral [data-lugar]').forEach((a) => {
        if (a.dataset.lugar === r.lugar) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      });
    }
    document.title = t.titulo + ' | Área do Formador';
    if (!manterFoco) { window.scrollTo(0, 0); $('conteudo').focus({ preventScroll: true }); }
  }

  /* ---------- menu ☰ (mesmo comportamento do Portal) ---------- */
  const menu = $('menu-lateral');
  const botaoMenu = document.querySelector('.menu-toggle');
  const fundo = document.querySelector('.backdrop');
  function abrirMenu() {
    menu.classList.add('is-open'); menu.removeAttribute('inert'); fundo.hidden = false;
    document.body.classList.add('menu-open'); botaoMenu.setAttribute('aria-expanded', 'true');
    const primeiro = menu.querySelector('a, button'); if (primeiro) primeiro.focus();
  }
  function fecharMenu(devolverFoco) {
    if (!menu.classList.contains('is-open')) return;
    menu.classList.remove('is-open'); menu.setAttribute('inert', ''); fundo.hidden = true;
    document.body.classList.remove('menu-open'); botaoMenu.setAttribute('aria-expanded', 'false');
    if (devolverFoco) botaoMenu.focus();
  }
  botaoMenu.addEventListener('click', abrirMenu);
  document.querySelectorAll('[data-menu-close]').forEach((b) => b.addEventListener('click', () => fecharMenu(true)));
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') fecharMenu(true); });
  menu.addEventListener('click', (ev) => { if (ev.target.closest('a')) fecharMenu(false); });
  $('marcaMenu').src = PORTAL + 'assets/marca/emblema-portal-semec.webp';
  $('linkPortal').href = PORTAL + 'index.html';

  function trocar() { esquecerFormador(); formador = null; fecharMenu(false); location.hash = '#/inicio'; desenhar(); }

  /* ---------- cliques ---------- */
  document.addEventListener('click', (ev) => {
    const f = ev.target.closest('[data-formador]');
    if (f) { formador = D.formadores.find((x) => x.id === f.dataset.formador); guardarFormador(formador); location.hash = '#/inicio'; desenhar(); return; }
    const c = ev.target.closest('[data-filtro]');
    if (c) { estadoGrupo = Object.assign({}, estadoGrupo, { filtro: c.dataset.filtro }); desenhar(true); return; }
    if (ev.target.closest('[data-voltar]')) { ev.preventDefault(); if (history.length > 1) history.back(); else location.hash = '#/inicio'; return; }
    if (ev.target.closest('[data-trocar]') || ev.target.closest('#btnTrocarMenu')) { trocar(); return; }
    const teste = ev.target.closest('[data-teste]');
    if (teste) {
      aviso({ abrir: 'No teste o certificado não abre: os dados são de exemplo.', baixar: 'No teste o certificado não baixa: os dados são de exemplo.',
        corrigir: 'Corrigir chega na próxima fase.', naoprocede: 'Responder pedidos chega na próxima fase.' }[teste.dataset.teste]);
    }
  });
  document.addEventListener('input', (ev) => {
    if (ev.target.id !== 'busca') return;
    estadoGrupo = Object.assign({}, estadoGrupo, { termo: ev.target.value });
    const pos = ev.target.selectionStart;
    desenhar(true);
    const b = $('busca'); b.focus(); try { b.setSelectionRange(pos, pos); } catch (e) { /* nada */ }
  });
  window.addEventListener('hashchange', () => desenhar());

  desenhar();
})();
