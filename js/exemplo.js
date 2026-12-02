/*
  DADOS DE EXEMPLO — só para testar as telas.
  Nomes e escolas inventados. Nenhum dado real, nenhum CPF.
  Na versão de verdade, estes dados vêm do Apps Script.
*/
window.EXEMPLO = {
  ilha: 'Grupo Educação Infantil',
  formadores: [
    { id: 'f1', nome: 'Ana Souza' },
    { id: 'f2', nome: 'Beatriz Lima' },
    { id: 'f3', nome: 'Carla Mendes' }
  ],
  pessoas: [
    { id: 'p1', nome: 'Maria Aparecida Souza', cargo: 'Professora', escola: 'CME Jardim das Flores', turma: 'Berçário — manhã',
      emFormacao: true, pedido: 'No Mais Infância ela ficou 4 h, foi o dia todo.',
      certificados: [
        { evento: 'Etapa I — Formação em Serviço', horas: '52 horas', data: '01/12/2026' },
        { evento: 'VIII Seminário de Educação Infantil', horas: '8 horas', data: '25/11/2026' }
      ],
      presencas: ['05/06 — Mais Infância (tarde)', '21/07 — Encontro de julho (manhã)', '21/10 — Escutar, brincar e descobrir'] },
    { id: 'p2', nome: 'Joana Lima', cargo: 'Professora', escola: 'CME Primavera', turma: 'Maternal I — tarde',
      emFormacao: true, certificados: [{ evento: 'Etapa I — Formação em Serviço', horas: '48 horas', data: '01/12/2026' }],
      presencas: ['05/06 — Mais Infância (dia todo)', '21/10 — Escutar, brincar e descobrir'] },
    { id: 'p3', nome: 'Paulo Rocha', cargo: 'Monitor', escola: 'CME Jardim das Flores', turma: 'Maternal II — manhã',
      emFormacao: false, certificados: [], presencas: [] },
    { id: 'p4', nome: 'Rosa Silva', cargo: 'Professora', escola: 'CME Sol Nascente', turma: 'Maternal II — manhã',
      emFormacao: true, certificados: [{ evento: 'Etapa I — Formação em Serviço', horas: '36 horas', data: '01/12/2026' }],
      presencas: ['21/07 — Encontro de julho (manhã)'] },
    { id: 'p5', nome: 'Teresa Andrade', cargo: 'Professora', escola: 'CME Primavera', turma: 'Berçário — manhã',
      emFormacao: true, certificados: [{ evento: 'Etapa I — Formação em Serviço', horas: '56 horas', data: '01/12/2026' }],
      presencas: ['05/06 — Mais Infância (dia todo)', '21/07 — Encontro de julho (manhã)'] },
    { id: 'p6', nome: 'Luciana Prado', cargo: 'Coordenadora pedagógica', escola: 'CME Sol Nascente', turma: 'Berçário — manhã',
      emFormacao: false, certificados: [], presencas: [] }
  ],
  proximos: [
    { data: 'Qua, 10/12', titulo: 'Encontro de dezembro — Berçário', hora: '13h às 17h', local: 'CME Jardim das Flores' },
    { data: 'Sex, 12/12', titulo: 'Encontro de dezembro — Maternal I e II', hora: '7h às 11h', local: 'On-line' }
  ]
};
