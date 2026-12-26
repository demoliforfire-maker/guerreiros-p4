// Todo o conteúdo vem de referencias/caderno-texto.txt. Não inventar texto bíblico.
const VOTO = '“Pela graça de Deus, serei puro, bondoso e leal; guardarei a Lei do Desbravador, serei um servo de Deus e um amigo de todos.”';
const LEI = ['Observar a devoção matinal', 'Cumprir fielmente a parte que me corresponde', 'Cuidar do meu corpo', 'Manter a consciência limpa',
  'Ser cortês e obediente', 'Andar com reverência na casa de Deus', 'Ter sempre um cântico no coração', 'Ir aonde Deus mandar'];
const BEM = ['Pobres de espírito', 'Os que choram', 'Mansos', 'Os que têm fome e sede de justiça', 'Misericordiosos',
  'Limpos de coração', 'Pacificadores', 'Perseguidos por causa da justiça'];
const FRUTO = ['Amor', 'Alegria', 'Paz', 'Longanimidade', 'Benignidade', 'Bondade', 'Fidelidade', 'Mansidão', 'Domínio próprio'];
const APOSTOLOS = ['Simão Pedro', 'André', 'Tiago, filho de Zebedeu', 'João', 'Filipe', 'Bartolomeu', 'Tomé', 'Mateus',
  'Tiago, filho de Alfeu', 'Tadeu (Judas, filho de Tiago)', 'Simão, o Zelote', 'Judas Iscariotes'];
const IGREJAS = ['Éfeso', 'Esmirna', 'Pérgamo', 'Tiatira', 'Sardes', 'Filadélfia', 'Laodiceia'];

export const sorteia = a => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; }
  return b;
};
// pergunta: texto, certa, erradas, assuntos (um por par de conteúdo) e grupo (para a cota da rodada)
const q = (p, c, erradas, tags, k = '') => ({ p, c, erradas, tags: tags.split(' '), k });
const outras = (lista, c) => sorteia(lista.filter(x => x !== c)).slice(0, 3);
// perguntas de ordem a partir de uma lista
const ordem = (k, lista, depois, posicao) => [
  ...lista.slice(0, -1).map((x, i) => q(depois(x), lista[i + 1], outras(lista.filter(y => y !== x), lista[i + 1]), `${k}${i} ${k}${i + 1}`, k)),
  ...lista.map((x, i) => q(posicao(i + 1), x, outras(lista, x), `${k}${i}`, k)),
];
// sobre a própria classe (P3 e P4 do caderno)
const daClasse = (nome, cor, idade, pos, antes, depois) => [
  q(`Qual é a cor da classe ${nome}?`, cor, outras(['Azul', 'Vermelho', 'Verde', 'Cinza', 'Bordô', 'Amarelo'], cor), 'cor', 'classe'),
  q(`Que idade tem quem faz a classe ${nome}?`, idade, outras(['10 anos', '11 anos', '12 anos', '13 anos', '14 anos', '15 anos'], idade), 'idade', 'classe'),
  q(`Na ordem das classes, ${nome} é a…`, pos, outras(['1ª classe', '2ª classe', '3ª classe', '4ª classe', '5ª classe', '6ª classe'], pos), 'ordem', 'classe'),
  ...(antes ? [q(`Que classe vem antes de ${nome}?`, antes, outras(CLASSES.filter(x => x !== nome), antes), 'ordem', 'classe')] : []),
  q(`Que classe vem depois de ${nome}?`, depois, outras(CLASSES.filter(x => x !== nome), depois), 'ordem', 'classe'),
];
const CLASSES = ['Amigo', 'Companheiro', 'Pesquisador', 'Pioneiro', 'Excursionista', 'Guia'];

export const BANCO = {
  amigo: [
    q('Daniel 1:8 fala de quê?', 'Decisão e fidelidade a Deus', ['A vida cristã como corrida', 'As qualidades do Espírito', 'O respeito ao próximo'], 'd-resumo', 'd'),
    q('Qual texto fala de decisão e fidelidade a Deus?', 'Daniel 1:8', ['Mateus 7:12', 'Mateus 5:3', 'Gálatas 5:22'], 'd-resumo', 'd'),
    q('Quem decidiu ser fiel a Deus, mesmo com pressão contrária?', 'Daniel', ['Mateus', 'Paulo', 'André'], 'd-quem', 'd'),
    q('Daniel decidiu ser fiel a Deus mesmo com…', 'pressão contrária', ['muito cansaço', 'pouco tempo livre', 'saudade de casa'], 'd-pressao', 'd'),
    q('Qual destas é uma palavra-chave de Daniel 1:8?', 'Convicção', ['Consideração', 'Respeito', 'Bondade'], 'd-chave', 'd'),
    q('Qual destas é uma palavra-chave do texto de Daniel?', 'Domínio próprio', ['Amor ao próximo', 'Consideração', 'Respeito'], 'd-chave', 'd'),
    q('Daniel 1:8 mostra alguém que…', 'decidiu ser fiel a Deus', ['ensinou a regra de ouro', 'comparou a vida a uma corrida', 'anunciou as três mensagens'], 'd-resumo', 'd'),
    q('Qual texto ensina a regra de ouro?', 'Mateus 7:12', ['Daniel 1:8', 'Mateus 5:3', 'Gálatas 5:22'], 'm-regra', 'm'),
    q('Mateus 7:12 é conhecido como…', 'a regra de ouro', ['o fruto do Espírito', 'a primeira mensagem', 'o voto à Bíblia'], 'm-regra', 'm'),
    q('O que ensina a regra de ouro?', 'Tratar os outros como queremos ser tratados', ['Cumprir a parte que me corresponde', 'Andar com reverência na casa de Deus', 'Ter sempre um cântico no coração'], 'm-ensina', 'm'),
    q('Como devo tratar os outros, segundo Mateus 7:12?', 'Como gostaria de ser tratado', ['Do mesmo jeito que me tratam', 'Conforme cada um merecer', 'Bem, só se for meu amigo'], 'm-ensina', 'm'),
    q('Qual destas é uma palavra-chave de Mateus 7:12?', 'Respeito', ['Convicção', 'Disciplina', 'Decisão'], 'm-chave', 'm'),
    q('Qual destas é uma palavra-chave da regra de ouro?', 'Consideração', ['Perseverança', 'Fidelidade', 'Convicção'], 'm-chave', 'm'),
    ...daClasse('Amigo', 'Azul', '10 anos', '1ª classe', null, 'Companheiro'),
  ],
  companheiro: [
    q('Como o Voto do Desbravador começa?', 'Pela graça de Deus', ['Pelo amor de Cristo', 'Com a ajuda do clube', 'Pela fé em Jesus'], 'v-inicio', 'v'),
    q('Complete o Voto: “serei puro, …”', 'bondoso e leal', ['fiel e forte', 'manso e feliz', 'justo e cortês'], 'v-qual', 'v'),
    q('No Voto, o que prometo guardar?', 'A Lei do Desbravador', ['O Lema do Desbravador', 'O Alvo do Desbravador', 'A devoção matinal'], 'v-guardar', 'v'),
    q('No Voto, serei um servo de quem?', 'De Deus', ['Do clube', 'Do próximo', 'Da igreja'], 'v-servo', 'v'),
    q('No Voto, serei um amigo de quem?', 'De todos', ['Da unidade', 'Do clube', 'Dos mais novos'], 'v-amigo', 'v'),
    q('No Voto, ser “bondoso” significa…', 'Agir com bondade', ['Ser fiel aos compromissos', 'Buscar pureza nas atitudes', 'Servir a Deus'], 'v-qual', 'v'),
    q('Qual destas frases é o Voto do Desbravador?', VOTO, ['“O amor de Cristo me motiva.”', '“A mensagem do advento a todo o mundo em minha geração.”', '“Salvar do pecado e guiar no serviço.”'], 'v-inicio v-qual', 'v'),
    q('Em 1 Coríntios 9:24-27, a vida cristã é como…', 'uma corrida', ['uma escalada', 'um acampamento', 'um labirinto'], 'c-corrida', 'c'),
    q('Que texto compara a vida cristã a uma corrida?', '1 Coríntios 9:24-27', ['Mateus 7:12', 'Gálatas 5:22-23', 'Daniel 1:8'], 'c-corrida', 'c'),
    q('Quem compara a vida cristã a uma corrida?', 'Paulo', ['Daniel', 'Pedro', 'João'], 'c-quem', 'c'),
    q('Qual destas é uma ideia de 1 Coríntios 9:24-27?', 'Perseverança', ['Consideração', 'Reverência', 'Longanimidade'], 'c-ideias', 'c'),
    q('1 Coríntios 9:24-27 ensina disciplina, foco e…', 'domínio próprio', ['amor ao próximo', 'reverência', 'um cântico no coração'], 'c-ideias', 'c'),
    q('O prêmio cristão vale mais que um prêmio…', 'passageiro', ['de ouro', 'do clube', 'de equipe'], 'c-premio', 'c'),
    ...daClasse('Companheiro', 'Vermelho', '11 anos', '2ª classe', 'Amigo', 'Pesquisador'),
  ],
  pesquisador: ordem('lei', LEI, x => `Na Lei, o que vem depois de “${x}”?`, n => `Qual é o ${n}º item da Lei do Desbravador?`),
  pioneiro: [
    q('Qual é o Lema do Desbravador?', '“O amor de Cristo me motiva.”', ['“Salvar do pecado e guiar no serviço.”', '“A mensagem do advento a todo o mundo em minha geração.”', '“Ir aonde Deus mandar.”'], 'lema', 'ideal'),
    q('Qual é o Alvo do Desbravador?', '“A mensagem do advento a todo o mundo em minha geração.”', ['“O amor de Cristo me motiva.”', '“Salvar do pecado e guiar no serviço.”', '“Ter sempre um cântico no coração.”'], 'alvo', 'ideal'),
    ...ordem('bem', BEM, x => `Nas bem-aventuranças, o que vem depois de “${x}”?`, n => `Qual é a ${n}ª bem-aventurança?`),
  ],
  excursionista: [
    ...ordem('apo', APOSTOLOS, x => `Na lista do caderno, quem vem depois de ${x}?`, n => `Quem é o ${n}º na lista dos 12 apóstolos?`),
    ...ordem('fru', FRUTO, x => `No fruto do Espírito, o que vem depois de “${x}”?`, n => `Qual é a ${n}ª qualidade do fruto do Espírito?`),
  ],
  guia: [
    q('Onde está a 1ª mensagem angélica?', 'Apocalipse 14:6-7', ['Apocalipse 14:8', 'Apocalipse 14:9-12', 'Mateus 5:3-10'], 'msg1', 'msg'),
    q('Qual mensagem anuncia a queda de Babilônia?', 'A 2ª mensagem', ['A 1ª mensagem', 'A 3ª mensagem', 'Nenhuma das três'], 'msg2', 'msg'),
    q('“Temer a Deus e dar-Lhe glória” é de qual mensagem?', 'A 1ª mensagem', ['A 2ª mensagem', 'A 3ª mensagem', 'Nenhuma das três'], 'msg1', 'msg'),
    q('Qual mensagem alerta contra a adoração à besta e à sua imagem?', 'A 3ª mensagem', ['A 1ª mensagem', 'A 2ª mensagem', 'Nenhuma das três'], 'msg3', 'msg'),
    ...ordem('igr', IGREJAS, x => `Qual igreja vem depois de ${x}?`, n => `Qual é a ${n}ª igreja do Apocalipse?`),
  ],
};

// quantas de cada grupo a rodada garante
export const COTAS = { amigo: { d: 2, m: 2 }, companheiro: { v: 2, c: 2 }, pioneiro: { ideal: 1, bem: 4 }, excursionista: { apo: 2, fru: 2 }, guia: { msg: 1 } };
// duas perguntas podem cair juntas se não são do mesmo assunto e nenhuma mostra a resposta da outra
export const compativeis = (a, b) => !a.tags.some(t => b.tags.includes(t))
  && !a.p.toLowerCase().includes(b.c.toLowerCase()) && !b.p.toLowerCase().includes(a.c.toLowerCase());

export function rodada(classe, n = 5) {
  for (let tentativa = 0; tentativa < 200; tentativa++) {
    const monte = sorteia(BANCO[classe]), escolhidas = [];
    const pega = (vale, quantas) => {
      for (const x of monte) {
        if (quantas <= 0) break;
        if (vale(x) && !escolhidas.includes(x) && escolhidas.every(y => compativeis(x, y))) { escolhidas.push(x); quantas--; }
      }
      return quantas <= 0;
    };
    const cotas = Object.entries(COTAS[classe] || {});
    if (!cotas.every(([k, v]) => pega(x => x.k === k, v))) continue;
    // Pioneiro fica com um só de Alvo ou Lema
    if (!pega(x => x.k !== 'ideal', n - escolhidas.length)) continue;
    return sorteia(escolhidas).map(x => ({ ...x, ops: sorteia([x.c, ...x.erradas]) }));
  }
  throw new Error('não deu para montar a rodada de ' + classe);
}
