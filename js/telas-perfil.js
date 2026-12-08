/* Meu perfil: foto, capa, dados institucionais, crachá com QR, meus certificados (CPF + dia/mês só aqui), histórico */
(function (AF) {
  'use strict';
  const { D, esc, iniciais, guia, cartao, painel, linha, lista, pill, botao, link, acoes, campo } = AF;
  // Título de exibição do seminário emitido com a antiga etiqueta da aba.
  const tituloCertificado = (nome) => /^cert[ _]+semalfa[ _]+2026$/i.test(String(nome || '').trim())
    ? 'Seminário AlfabetizaMT' : nome;
  const CAPAS = { azul: 'Azul', dourado: 'Dourado', verde: 'Verde', vinho: 'Vinho' };
  AF.estado.certLiberado = false; // só na memória: some ao fechar a página

  const meu = () => {
    const base = D.perfil[AF.formador.id];
    const salvo = AF.ler('af-perfil-' + AF.formador.id) || {};
    return Object.assign({ capa: 'azul', foto: '', sobre: base.sobre }, base, salvo);
  };
  const guardar = (mudou) => { const atual = AF.ler('af-perfil-' + AF.formador.id) || {}; AF.gravar('af-perfil-' + AF.formador.id, Object.assign(atual, mudou)); };
  const foto = (P, cls) => P.foto ? '<img class="' + cls + '" src="' + P.foto + '" alt="Sua foto">' : '<span class="' + cls + ' af-sem-foto" aria-hidden="true">' + esc(iniciais(AF.formador.nome)) + '</span>';

  AF.TELAS.perfil = () => {
    const P = meu(); const f = AF.formador;
    return {
      titulo: 'Meu perfil', lugar: 'perfil', caminho: [['Meu perfil']],
      html: (AF.ehAniversario(f.id) ? '<div class="af-aniver">' + guia(AF.figAniversario(f.id), '<b>Hoje é o seu dia! 🎂</b> Feliz aniversário, ' + esc(f.nome.split(' ')[0]) + '!') + '</div>' : '') +
        '<section class="af-capa capa-' + esc(P.capa) + '">' + foto(P, 'af-foto-perfil') +
          '<div><h2>' + esc(f.nome) + '</h2><p>' + esc(P.cargo) + ' · ' + esc(D.ilha) + '</p>' + (P.sobre ? '<p class="af-sobre">"' + esc(P.sobre) + '"</p>' : '') + '</div></section>' +
        '<div class="tool-grid">' +
          cartao('#/cracha', 'qr-code', 'Meu crachá', 'Seu QR para registrar presença.', true) +
          cartao('#/meus-certificados', 'certificados-emitido', 'Meus certificados', 'Ver e baixar os seus certificados.') +
          cartao('#/historico', 'historico', 'Histórico formativo', 'Tudo o que você fez, ano por ano.') +
        '</div>' +
        painel('Do seu jeito', 'Personalizar', guia('trocar-foto', 'Ponha uma <b>foto</b> e escolha a <b>cor da capa</b>. Fica guardado neste aparelho.') +
          campo('Sua foto', '<input type="file" accept="image/*" data-muda="fotoPerfil">') +
          (P.foto ? acoes(botao('tirarFoto', 'Tirar a foto', 'button-ghost')) : '') +
          '<p class="af-rotulo">Cor da capa</p><div class="af-chips">' + Object.keys(CAPAS).map((k) => '<button class="af-chip af-cor cor-' + k + '" type="button" data-acao="capa" data-v="' + k + '" aria-pressed="' + (P.capa === k) + '">' + CAPAS[k] + '</button>').join('') + '</div>' +
          campo('Uma frase sobre você', '<input type="text" id="pSobre" maxlength="90" value="' + esc(P.sobre) + '" placeholder="Ex.: Apaixonada por brincar e aprender">') +
          acoes(botao('guardarSobre', 'Guardar a frase', 'button-ghost'))) +
        painel('Dados institucionais', 'Seus dados', '<dl class="data-list">' +
          [['Nome', f.nome], ['Cargo', P.cargo], ['Lotação', P.lotacao], ['Grupo formativo', D.ilha], ['E-mail institucional', f.email]]
            .concat(P.aniversario ? [['Aniversário', P.aniversario.slice(3) + '/' + P.aniversario.slice(0, 2)]] : [])
            .map((r) => '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>').join('') + '</dl>' +
          '<p class="af-quando">Algum dado errado? Fale com o <a href="https://formacaocontinuada-hue.github.io/central-certificados-semec/entrar-em-contato.html?de=formador">Contato Administrativo do Portal SEMEC</a>.</p>') +
        painel('Conta', 'Quem está usando', '<p>Você entrou como <b>' + esc(f.nome) + '</b>.</p>' + acoes(botao('trocar', 'Não sou eu: trocar', 'button-ghost')))
    };
  };

  AF.TELAS.cracha = () => {
    const P = meu(); const f = AF.formador;
    return {
      titulo: 'Meu crachá', lugar: 'perfil', caminho: [['Meu perfil', '#/perfil'], ['Meu crachá']],
      html: guia('qr-code', 'Este é o <b>mesmo QR da carteira funcional</b>. Mostre na hora de registrar presença em qualquer formação.') +
        '<section class="af-cracha"><div class="af-cracha-topo"><img src="' + AF.PORTAL + 'assets/marca/brasao-tangara.webp" alt=""><span>Prefeitura de Tangará da Serra<br><b>SEMEC</b></span></div>' +
          foto(P, 'af-foto-cracha') + '<h2>' + esc(f.nome) + '</h2><p>' + esc(P.cargo) + '</p>' +
          (P.codigo ? '<div id="qrCracha" class="af-qr" role="img" aria-label="QR do crachá"></div><p class="af-codigo">' + esc(P.codigo) + '</p>'
            : '<p class="af-quando">O QR aparece aqui quando a sua carteira funcional for emitida (pela sua escola ou pela SEMEC, no Quadro de servidores).</p>') + '</section>' +
        '<p class="af-quando af-teste">No teste o QR é de exemplo. O de verdade vem da carteira funcional.</p>',
      depois: () => { if (P.codigo) desenharQR(P.codigo); }
    };
  };
  function desenharQR(txt) {
    const alvo = document.getElementById('qrCracha'); if (!alvo) return;
    const fazer = () => { try { alvo.innerHTML = ''; new window.QRCode(alvo, { text: txt, width: 180, height: 180, colorDark: '#062a5a', colorLight: '#ffffff' }); } catch (e) { alvo.textContent = txt; } };
    if (window.QRCode) { fazer(); return; }
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';
    s.onload = fazer; s.onerror = () => { alvo.textContent = 'Sem internet para desenhar o QR agora.'; };
    document.head.appendChild(s);
  }

  AF.TELAS['meus-certificados'] = () => {
    const caminho = [['Meu perfil', '#/perfil'], ['Meus certificados']];
    if (!AF.estado.certLiberado) {
      const dias = Array.from({ length: 31 }, (_, i) => i + 1); const meses = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
      return {
        titulo: 'Meus certificados', lugar: 'perfil', caminho,
        html: guia('seguranca', 'Para ver os <b>seus</b> certificados, confirme o <b>CPF</b> e o <b>dia e mês do aniversário</b>. Só aqui pedimos isso, e nada fica guardado no aparelho.') +
          '<section class="panel af-form">' +
          campo('CPF', '<input type="text" id="cCpf" inputmode="numeric" autocomplete="off" maxlength="14" placeholder="000.000.000-00" data-mascara="cpf">') +
          '<div class="af-dois">' + campo('Dia do aniversário', '<select id="cDia"><option value="">Dia</option>' + dias.map((d) => '<option>' + d + '</option>').join('') + '</select>') +
          campo('Mês', '<select id="cMes"><option value="">Mês</option>' + meses.map((m, i) => '<option value="' + (i + 1) + '">' + m + '</option>').join('') + '</select>') + '</div>' +
          acoes(botao('liberarCert', 'Ver meus certificados')) +
          '<p class="af-quando af-teste">No teste, qualquer CPF com 11 números funciona.</p><p class="af-quando">O CPF só é conferido com o cadastro; não fica guardado.</p></section>'
      };
    }
    return {
      titulo: 'Meus certificados', lugar: 'perfil', caminho,
      html: guia('certificados-emitido', 'Aqui estão os seus certificados. Toque para abrir ou baixar.') +
        painel('Certificados', 'Seus certificados', D.meusCertificados.map((c) =>
          AF.certLinha({ titulo: tituloCertificado(c.evento), meta: c.papel + ' · ' + c.data + ' · ' + c.horas,
            botoes: [{ acao: 'teste', txt: 'Ver', extra: ' data-t="abrir" data-id="' + esc(c.id || '') + '"' }, { acao: 'teste', txt: 'Baixar', extra: ' data-t="baixar" data-id="' + esc(c.id || '') + '"' }] })).join('')) +
        acoes(botao('sairCert', 'Sair dos meus certificados', 'button-ghost'))
    };
  };

  AF.TELAS.historico = () => ({
    titulo: 'Histórico formativo', lugar: 'perfil', caminho: [['Meu perfil', '#/perfil'], ['Histórico formativo']],
    html: guia('historico', 'A sua trajetória de formação, ano por ano.') +
      D.historico.map((h) => {
        const tot = h.itens.reduce((s, i) => s + i.horas, 0);
        return painel(String(h.ano), 'Ano de ' + h.ano, lista(h.itens.map((i) => '<div class="af-linha"><span><span class="af-nome">' + esc(tituloCertificado(i.evento)) + '</span></span><span class="af-horas">' + i.horas + ' h</span></div>')), tot + ' horas');
      }).join('') +
      (D.historico.length ? '' : '<section class="panel"><p>Para ver o seu histórico, confirme os seus dados em <b>Meus certificados</b>. Depois ele aparece aqui, ano por ano.</p>' + acoes(link('#/meus-certificados', 'Ir para Meus certificados')) + '</section>')
  });

  /* ações */
  AF.MUDANCAS.fotoPerfil = (input) => {
    const fl = input.files && input.files[0]; if (!fl) return;
    const r = new FileReader();
    r.onload = () => {
      // reduz a foto para caber no aparelho
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas'); const lado = 240; c.width = lado; c.height = lado;
        const s = Math.min(img.width, img.height); c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, lado, lado);
        guardar({ foto: c.toDataURL('image/jpeg', 0.85) }); AF.aviso('Foto trocada.'); AF.desenhar(true);
      };
      img.src = r.result;
    };
    r.readAsDataURL(fl);
  };
  AF.ACOES.tirarFoto = () => { guardar({ foto: '' }); AF.desenhar(true); };
  AF.ACOES.capa = (el) => { guardar({ capa: el.dataset.v }); AF.desenhar(true); };
  AF.ACOES.guardarSobre = () => { guardar({ sobre: document.getElementById('pSobre').value.trim() }); AF.aviso('Frase guardada.'); AF.desenhar(true); };
  AF.ACOES.liberarCert = () => {
    const cpf = document.getElementById('cCpf'); const nums = cpf.value.replace(/\D/g, '');
    if (nums.length !== 11) { AF.aviso('O CPF precisa ter 11 números.'); return; }
    if (!document.getElementById('cDia').value || !document.getElementById('cMes').value) { AF.aviso('Escolha o dia e o mês do aniversário.'); return; }
    cpf.value = ''; // não guarda o CPF em lugar nenhum
    AF.estado.certLiberado = true; AF.desenhar();
  };
  AF.ACOES.sairCert = () => { AF.estado.certLiberado = false; location.hash = '#/perfil'; };
  AF.MASCARAS = { cpf: (v) => v.replace(/\D/g, '').slice(0, 11).replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2') };
})(window.AF);
