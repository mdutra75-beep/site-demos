/* Escola Aurora — dados editáveis do site (contatos, idades, publicações). */
window.SITE = {
  email: 'contato@ceiaurora.com.br',
  instagram: 'https://www.instagram.com/auroraeducacao/',
  /* canal que a escola usa para formações, cursos e materiais */
  waPesquisa: 'https://wa.me/message/F55GMWT7EJFHB1',

  unidades: {
    bercario: {
      nome: 'Espaço Bebês', unidade: 'Unidade I', whatsapp: '5541999442129', tel: '(41) 99944-2129',
      endereco: 'Rua Celestino Junior, 383 · Mercês', consulta: 'Rua Celestino Junior, 383 - Mercês, Curitiba - PR'
    },
    infantil: {
      nome: 'Educação Infantil', unidade: 'Unidade I', whatsapp: '5541999594829', tel: '(41) 99959-4829',
      endereco: 'Rua Desembargador Vieira Cavalcanti, 158 · Mercês', consulta: 'Rua Desembargador Vieira Cavalcanti, 158 - Mercês, Curitiba - PR'
    },
    fundamental: {
      nome: 'Ensino Fundamental I e II', unidade: 'Unidade II', whatsapp: '5541999909497', tel: '(41) 99990-9497',
      endereco: 'Rua Eugênio Flor, 364 · Abranches', consulta: 'Rua Eugênio Flor, 364 - Abranches, Curitiba - PR'
    }
  },

  /* régua de idade: posição = idade em anos (0 = bebê) */
  idades: [
    { n: '3', u: 'meses +', nivel: 'bercario', turma: 'Espaço Bebês' },
    { n: '1', u: 'ano',     nivel: 'bercario', turma: 'Espaço Bebês' },
    { n: '2', u: 'anos',    nivel: 'infantil', turma: 'Módulo Sol' },
    { n: '3', u: 'anos',    nivel: 'infantil', turma: 'Módulo Lua' },
    { n: '4', u: 'anos',    nivel: 'infantil', turma: 'Módulo Estrela' },
    { n: '5', u: 'anos',    nivel: 'infantil', turma: 'Módulo Terra' },
    { n: '6', u: 'anos',    nivel: 'fundamental', turma: '1º ano' },
    { n: '7', u: 'anos',    nivel: 'fundamental', turma: '2º ano' },
    { n: '8', u: 'anos',    nivel: 'fundamental', turma: '3º ano' },
    { n: '9', u: 'anos',    nivel: 'fundamental', turma: '4º ano' },
    { n: '10', u: 'anos',   nivel: 'fundamental', turma: '5º ano' },
    { n: '11', u: 'anos',   nivel: 'fundamental', turma: '6º ano' },
    { n: '12', u: 'anos',   nivel: 'fundamental', turma: '7º ano' },
    { n: '13', u: 'anos',   nivel: 'fundamental', turma: '8º ano' },
    { n: '14', u: 'anos',   nivel: 'fundamental', turma: '9º ano' }
  ],

  niveis: {
    bercario: {
      cor: '#FFBA1F',
      foto: 'assets/bebe-espelho.webp',
      alt: 'Bebê brincando de bruços diante de um espelho no Espaço Bebês',
      pontos: ['Movimento livre e brincadeira espontânea', 'Um adulto de referência em cada cuidado', 'Troca, sono e alimentação como parte do currículo']
    },
    infantil: {
      cor: '#D71F43',
      foto: 'assets/areia.webp',
      alt: 'Duas crianças da Educação Infantil brincando com areia no quintal',
      pontos: ['Quintal com terra, água, areia, árvores e canteiros', 'Setores de construção, papel, luz, jogos, leitura e vida prática', 'Pequenos projetos de investigação com professores e atelieristas']
    },
    fundamental: {
      cor: '#8DBB2E',
      foto: 'assets/luz-desenho.webp',
      alt: 'Estudantes do Fundamental desenhando sobre a mesa de luz',
      pontos: ['Projetos de pesquisa em pequenos grupos', 'Ateliês de desenho, pintura, modelagem, dança, luz e sombra', 'Autogestão do tempo, com o currículo nacional como base']
    }
  }
};
