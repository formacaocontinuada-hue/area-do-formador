/*
  DADOS DE EXEMPLO — só para testar as telas.
  Nomes, escolas e e-mails inventados. Nenhum dado real, nenhum CPF.
  Na versão de verdade, estes dados vêm do Apps Script.
*/
window.EXEMPLO = {
  ano: 2026,
  ilha: 'Grupo Educação Infantil I',
  // Ilhas formativas: quem entra escolhe a ilha e recebe um código no e-mail institucional dela.
  // Aqui só o começo do e-mail, escondido. O e-mail completo fica no Apps Script, nunca no GitHub.
  ilhas: [
    { id: 'i1', nome: 'Grupo Educação Infantil I', detalhe: 'Berçário, Maternal I e II', email: 'fo•••••@edu.tangaradaserra.mt.gov.br' },
    { id: 'i2', nome: 'Grupo Educação Infantil II', detalhe: 'Maternal III, Pré I e II', email: 'fo•••••@edu.tangaradaserra.mt.gov.br' },
    { id: 'i3', nome: 'Grupo Anos Iniciais I', detalhe: '1º e 2º ano', email: 'fo•••••@edu.tangaradaserra.mt.gov.br' },
    { id: 'i4', nome: 'Grupo Anos Iniciais II', detalhe: '3º ao 5º ano', email: 'fo•••••@edu.tangaradaserra.mt.gov.br' },
    { id: 'i5', nome: 'Grupo Anos Finais', detalhe: '6º ao 9º ano', email: 'fo•••••@edu.tangaradaserra.mt.gov.br' },
    { id: 'i6', nome: 'Grupo Educação do Campo', detalhe: '', email: 'fo•••••@edu.tangaradaserra.mt.gov.br' },
    { id: 'i7', nome: 'Grupo Educação Indígena', detalhe: '', email: 'fo•••••@edu.tangaradaserra.mt.gov.br' },
    { id: 'i8', nome: 'Grupo Educação Especial', detalhe: '', email: 'ed•••••@edu.tangaradaserra.mt.gov.br' }
  ],
  formadores: [
    { id: 'f1', nome: 'Ana Souza', funcao: 'Formadora · coordena o grupo', email: 'ana.souza@exemplo.edu' },
    { id: 'f2', nome: 'Beatriz Lima', funcao: 'Formadora', email: 'beatriz.lima@exemplo.edu' },
    { id: 'f3', nome: 'Carla Mendes', funcao: 'Formadora', email: 'carla.mendes@exemplo.edu' }
  ],

  turmas: [
    { id: 't1', nome: 'Berçário — manhã', programa: 'Formação em Serviço — Etapa I', formador: 'f1' },
    { id: 't2', nome: 'Maternal I — tarde', programa: 'Formação em Serviço — Etapa I', formador: 'f2' },
    { id: 't3', nome: 'Maternal II — manhã', programa: 'Programa Mais Infância', formador: 'f3' }
  ],

  pessoas: [
    { id: 'p1', nome: 'Maria Aparecida Souza', cargo: 'Professora', escola: 'CME Jardim das Flores', turmas: ['t1', 't3'],
      emFormacao: true, pedido: 'No Mais Infância ela ficou 4 h, foi o dia todo.',
      certificados: [
        { evento: 'Etapa I — Formação em Serviço', horas: '52 horas', data: '01/12/2026' },
        { evento: 'VIII Seminário de Educação Infantil', horas: '8 horas', data: '25/11/2026' }
      ],
      presencas: ['05/06 — Mais Infância (tarde)', '21/07 — Encontro de julho (manhã)', '21/10 — Escutar, brincar e descobrir'] },
    { id: 'p2', nome: 'Joana Lima', cargo: 'Professora', escola: 'CME Primavera', turmas: ['t2'],
      emFormacao: true, certificados: [{ evento: 'Etapa I — Formação em Serviço', horas: '48 horas', data: '01/12/2026' }],
      presencas: ['05/06 — Mais Infância (dia todo)', '21/10 — Escutar, brincar e descobrir'] },
    { id: 'p3', nome: 'Paulo Rocha', cargo: 'Monitor', escola: 'CME Jardim das Flores', turmas: ['t3'],
      emFormacao: false, certificados: [], presencas: [] },
    { id: 'p4', nome: 'Rosa Silva', cargo: 'Professora', escola: 'CME Sol Nascente', turmas: ['t3'],
      emFormacao: true, certificados: [{ evento: 'Etapa I — Formação em Serviço', horas: '36 horas', data: '01/12/2026' }],
      presencas: ['21/07 — Encontro de julho (manhã)'] },
    { id: 'p5', nome: 'Teresa Andrade', cargo: 'Professora', escola: 'CME Primavera', turmas: ['t1'],
      emFormacao: true, certificados: [{ evento: 'Etapa I — Formação em Serviço', horas: '56 horas', data: '01/12/2026' }],
      presencas: ['05/06 — Mais Infância (dia todo)', '21/07 — Encontro de julho (manhã)'] },
    { id: 'p6', nome: 'Luciana Prado', cargo: 'Coordenadora pedagógica', escola: 'CME Sol Nascente', turmas: ['t1'],
      emFormacao: false, certificados: [], presencas: [] }
  ],

  encontros: [
    { id: 'e0', turma: 't1', titulo: 'Escutar, brincar e descobrir', data: '2026-10-21', inicio: '13:00', fim: '17:00', modo: 'Presencial',
      local: 'CME Jardim das Flores', presentes: [{ p: 'p1', hora: '13:04', como: 'QR' }, { p: 'p5', hora: '13:10', como: 'QR' }], relatorio: { feito: true } },
    { id: 'e1', turma: 't1', titulo: 'Encontro de dezembro — Berçário', data: '2026-12-10', inicio: '13:00', fim: '17:00', modo: 'Presencial',
      local: 'CME Jardim das Flores', presentes: [], relatorio: null },
    { id: 'e2', turma: 't2', titulo: 'Encontro de dezembro — Maternal I', data: '2026-12-12', inicio: '07:00', fim: '11:00', modo: 'On-line',
      local: 'Google Meet (o link vai no e-mail)', presentes: [], relatorio: null },
    { id: 'e3', turma: 't3', titulo: 'Mais Infância — brincadeiras de quintal', data: '2026-11-18', inicio: '07:00', fim: '11:00', modo: 'Presencial',
      local: 'CME Sol Nascente', presentes: [{ p: 'p4', hora: '07:05', como: 'Manual (documento)' }], relatorio: null }
  ],

  atividades: [
    { id: 'a1', turma: 't1', titulo: 'Leitura: o brincar no berçário', orientacao: 'Ler o texto e contar uma situação de brincadeira da sua turma.', prazo: '2026-12-15', horas: 2, entregues: 2 },
    { id: 'a2', turma: 't3', titulo: 'Registro em vídeo de uma brincadeira de quintal', orientacao: 'Gravar até 1 minuto e enviar pelo formulário.', prazo: '2026-12-05', horas: 3, entregues: 1 }
  ],

  // Regras do ano: quem define é a coordenação, na Área do Administrador. Aqui só se consulta.
  regras: {
    encontrosPrevistos: 6,
    programas: ['Formação em Serviço — Etapa I', 'Programa Mais Infância', 'Alfabetiza MT', 'Educação Especial na Infância'],
    certificados: [
      { nome: 'Etapa I — Formação em Serviço', soma: 'Encontros da turma + atividades a distância', carga: 'até 60 horas', quem: 'Formador da turma', quando: 'No fim do ano, depois de todos os relatórios' },
      { nome: 'Etapa II — Formação na escola', soma: 'Encontros feitos na escola', carga: 'até 40 horas', quem: 'Coordenação pedagógica da escola', quando: 'No fim do ano' },
      { nome: 'Eventos (seminários, semanas pedagógicas)', soma: 'Presença no evento', carga: 'a carga do evento', quem: 'Equipe que organizou', quando: 'Depois da conferência' }
    ]
  },

  // GERAR CERTIFICADOS — o que está pronto (ou quase) para virar certificado.
  // Tem lugar próprio: revisar as informações, revisar as pessoas e só então gerar e encaminhar.
  paraGerar: [
    { id: 'g1', nome: 'VIII Seminário de Educação Infantil', tipo: 'Evento', periodo: '25/11/2026', carga: 8, regra: 'Presença no evento',
      situacao: 'pronto', verso: ['Palestra de abertura — 2 horas', 'Oficinas por faixa etária — 4 horas', 'Mesa-redonda de encerramento — 2 horas'],
      pessoas: [{ p: 'p1', horas: 8 }, { p: 'p2', horas: 8 }, { p: 'p5', horas: 8 }, { p: 'p6', horas: 8 }, { p: 'p3', horas: 4, aviso: 'Registrou só a entrada da manhã' }] },
    { id: 'g2', nome: 'Programa Mais Infância 2026', tipo: 'Formação', periodo: 'agosto a novembro de 2026', carga: 40, regra: 'Encontros da turma',
      situacao: 'pendente', pendencias: [{ txt: 'Falta o relatório do encontro "Mais Infância — brincadeiras de quintal" (18/11/2026).', href: '#/relatorio/e3' }] },
    { id: 'g3', nome: 'Etapa I — Formação em Serviço 2026', tipo: 'Formação', periodo: 'março a dezembro de 2026', carga: 60, regra: 'Encontros da turma + atividades a distância',
      situacao: 'aguardando', motivo: 'Ainda há encontros marcados (10/12 e 12/12). Gere depois do último encontro e dos relatórios.' },
    { id: 'g4', nome: 'Formação de Formadores 2026', tipo: 'Formação', periodo: 'fevereiro a novembro de 2026', carga: 40, regra: 'Encontros da turma',
      situacao: 'enviado', enviado: '30/11/2026', quantos: 18 }
  ],

  // CORREÇÕES — pedidos das escolas para o grupo (exemplo inventado)
  correcoes: [
    { id: 'PED-000101', data: '02/12/2026 09:10', quemPediu: 'Escola: CME Jardim das Flores · Helena Martins', formacao: 'Etapa I — Formação em Rede', evento: '21/10/2026 — Escutar, brincar e descobrir',
      pessoa: 'Maria Aparecida Souza', tipo: 'HORAS', tipoNome: 'Carga horária errada', valor: '', descricao: 'Falta no certificado: 21/10/2026 — Escutar, brincar e descobrir.', situacao: 'ABERTO', situacaoNome: 'Aguardando avaliação', temAnexo: false },
    { id: 'PED-000102', lote: 'CONF-20261202', data: '02/12/2026 10:40', quemPediu: 'Escola: CME Primavera · Sílvia Ramos', formacao: 'Etapa III — VIII Seminário de Educação Infantil', evento: '',
      pessoa: 'Joana Lima', tipo: 'FALTA', tipoNome: 'Participou e não recebeu (pendente)', valor: 'Joana Lima', descricao: 'Conferência de presença (lista anexada).', situacao: 'ABERTO', situacaoNome: 'Aguardando avaliação', temAnexo: true },
    { id: 'PED-000090', data: '25/11/2026 14:02', quemPediu: 'Escola: CME Sol Nascente · Marcos Teixeira', formacao: 'ProLEEI', evento: '', pessoa: 'Rosa Silva', tipo: 'NOME', tipoNome: 'Nome errado no certificado',
      valor: 'Rosa Maria Silva', descricao: 'Nome certo: Rosa Maria Silva.', situacao: 'RESOLVIDO', situacaoNome: 'Resolvido', resposta: 'Nome corrigido.', temAnexo: false },
    { id: 'PED-000095', data: '01/12/2026 16:20', quemPediu: 'Escola: EM Vale Verde · Diretora', formacao: 'Etapa III — Palestra Setembro Amarelo', evento: '', pessoa: 'Carlos Henrique Dias', tipo: 'HORAS', tipoNome: 'Carga horária errada',
      valor: '3 h', descricao: 'Carga horária certa: 3 h.', situacao: 'ABERTO', situacaoNome: 'Aguardando avaliação', temAnexo: false, ajuda: true, responsavel: 'Administrador do Portal' }
  ],
  fichas: {},

  // Datas da rede (depois vêm do Google Agenda da SEMEC)
  calendario: [
    { data: '2026-12-18', o: 'Último dia letivo', tipo: 'Letivo' },
    { data: '2026-12-21', o: 'Início do recesso escolar', tipo: 'Recesso' },
    { data: '2027-02-09', o: 'Início do ano letivo de 2027', tipo: 'Letivo' }
  ],

  eventos: [
    { id: 'ev1', nome: 'IX Seminário de Educação Infantil', tipo: 'Seminário', data: '2027-03-20', local: 'Auditório da SEMEC', horas: 8,
      vagas: 200, inscritos: 146, espera: 0, externo: true, externos: 12,
      feito: { planejar: true, material: true, inscricoes: true, presenca: false, conferir: false, certificados: false },
      itens: ['Água mineral 500 ml — 300 unidades', 'Cordões para crachá — 250 unidades', 'Coffee break para 200 pessoas'],
      cerimonial: 'Abertura com a Secretária de Educação. Apresentação cultural das crianças do CME Primavera. Palestra de abertura.',
      presentes: [] },
    { id: 'ev2', nome: 'Semana Pedagógica 2027 — Educação Infantil', tipo: 'Semana pedagógica', data: '2027-02-02', local: 'CME Jardim das Flores', horas: 20,
      vagas: 80, inscritos: 0, espera: 0, externo: false, externos: 0,
      feito: { planejar: false, material: false, inscricoes: false, presenca: false, conferir: false, certificados: false },
      itens: [], cerimonial: '', presentes: [] }
  ],

  pedidosMaterial: [
    { id: 'm1', para: 'IX Seminário de Educação Infantil', por: 'Beatriz Lima', data: '28/11/2026', numero: 'Memorando 1234/2026', situacao: 'Enviado pelo 1Doc' }
  ],

  registro: [
    { quando: 'hoje, 09:12', quem: 'Beatriz Lima', oque: 'marcou o Encontro de dezembro — Maternal I' },
    { quando: 'ontem, 16:40', quem: 'Carla Mendes', oque: 'registrou 1 presença no Mais Infância — brincadeiras de quintal' },
    { quando: '28/11, 10:05', quem: 'Beatriz Lima', oque: 'guardou o pedido de material do IX Seminário' }
  ],

  // Meu perfil (do formador que está usando)
  perfil: {
    // aniversario: só dia e mês (MM-DD). No teste, a f1 faz aniversário hoje, para ver o "Feliz aniversário".
    f1: { cargo: 'Professora formadora', lotacao: 'SEMEC — Formação Continuada', codigo: 'TESTE-AF-0001', sobre: '', aniversario: (function () { const d = new Date(); return String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })() },
    f2: { cargo: 'Professora formadora', lotacao: 'SEMEC — Formação Continuada', codigo: 'TESTE-AF-0002', sobre: '', aniversario: '03-15' },
    f3: { cargo: 'Professora formadora', lotacao: 'SEMEC — Formação Continuada', codigo: 'TESTE-AF-0003', sobre: '', aniversario: '08-22' }
  },
  meusCertificados: [
    { evento: 'VIII Seminário de Educação Infantil', horas: '8 horas', data: '25/11/2026', papel: 'Organização' },
    { evento: 'Formação de Formadores 2026', horas: '40 horas', data: '30/11/2026', papel: 'Participante' }
  ],
  historico: [
    { ano: 2026, itens: [{ evento: 'Formação de Formadores 2026', horas: 40 }, { evento: 'VIII Seminário de Educação Infantil', horas: 8 }] },
    { ano: 2025, itens: [{ evento: 'Formação de Formadores 2025', horas: 40 }, { evento: 'Semana Pedagógica 2025', horas: 20 }] }
  ],

  proximos: [
    { data: 'Qua, 10/12', titulo: 'Encontro de dezembro — Berçário', hora: '13h às 17h', local: 'CME Jardim das Flores' },
    { data: 'Sex, 12/12', titulo: 'Encontro de dezembro — Maternal I', hora: '7h às 11h', local: 'On-line' }
  ]
};

// Fichas de exemplo (o que aparece ao abrir cada pedido)
(function (E) {
  const cat = [{ rotulo: '10/03/2026 — Encontro de março', turnos: ['MANHA'], doGrupo: false }, { rotulo: '21/10/2026 — Escutar, brincar e descobrir', turnos: ['MANHA', 'TARDE'], doGrupo: true }];
  E.correcoes.forEach((c) => {
    E.fichas[c.id] = Object.assign({}, c, {
      certificado: c.tipo === 'FALTA' ? null : { id: 'TESTE-' + c.id, formacao: c.formacao, ch: '52 h', data: '01/12/2026', temPdf: true },
      verso: c.formacao.indexOf('Etapa I') === 0 ? ['10/03/2026 — Encontro de março (manhã)'] : (c.formacao === 'ProLEEI' ? ['1º encontro (4 h)', '2º encontro (4 h)'] : []),
      catalogo: c.formacao.indexOf('Etapa I') === 0 ? cat : [], etapa1: c.formacao.indexOf('Etapa I') === 0, proleei: c.formacao === 'ProLEEI',
      presencas: c.formacao === 'ProLEEI' ? { itens: Array.from({ length: 25 }, (_, i) => ({ i, rotulo: i < 3 ? 'Semana Pedagógica ' + (i + 1) : (i < 20 ? (i - 2) + 'º encontro' : (i < 23 ? 'Tertúlia ' + (i - 19) : (i === 23 ? 'Plano de Ação' : 'Feira de Literatura'))), horas: i < 20 ? 4 : (i < 23 ? 2 : (i === 23 ? 30 : 10)), marcado: i === 3 || i === 4 })) } : null,
      permiteCh: c.formacao.indexOf('Etapa III') === 0, candidatos: c.tipo === 'FALTA' ? [{ ref: 'ID:p2', nome: 'Joana Lima', unidade: 'CME Primavera', cargo: 'Professora', cpfConfere: false }] : [],
      pessoaBase: { ref: 'ID:p1', nome: c.pessoa }, podeDecidir: c.situacao === 'ABERTO', podeCorrigirDeNovo: c.situacao === 'RESOLVIDO', historico: []
    });
  });
})(window.EXEMPLO);
