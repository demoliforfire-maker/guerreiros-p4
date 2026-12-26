// Todo o conteúdo vem de referencias/caderno-texto.txt. Não inventar texto bíblico.
import { guarda } from './conta.js';

const LEI = ['Observar a devoção matinal', 'Cumprir fielmente a parte que me corresponde', 'Cuidar do meu corpo', 'Manter a consciência limpa',
  'Ser cortês e obediente', 'Andar com reverência na casa de Deus', 'Ter sempre um cântico no coração', 'Ir aonde Deus mandar'];
const BEM = ['Pobres de espírito', 'Os que choram', 'Mansos', 'Os que têm fome e sede de justiça', 'Misericordiosos',
  'Limpos de coração', 'Pacificadores', 'Perseguidos por causa da justiça'];
const FRUTO = ['Amor', 'Alegria', 'Paz', 'Longanimidade', 'Benignidade', 'Bondade', 'Fidelidade', 'Mansidão', 'Domínio próprio'];
const APOSTOLOS = ['Simão Pedro', 'André', 'Tiago, filho de Zebedeu', 'João', 'Filipe', 'Bartolomeu', 'Tomé', 'Mateus',
  'Tiago, filho de Alfeu', 'Tadeu (Judas, filho de Tiago)', 'Simão, o Zelote', 'Judas Iscariotes'];
const IGREJAS = ['Éfeso', 'Esmirna', 'Pérgamo', 'Tiatira', 'Sardes', 'Filadélfia', 'Laodiceia'];
const CLASSES = ['Amigo', 'Companheiro', 'Pesquisador', 'Pioneiro', 'Excursionista', 'Guia'];
const CORES = ['Azul', 'Vermelho', 'Verde', 'Cinza', 'Bordô', 'Amarelo'];
const IDADES = ['10 anos', '11 anos', '12 anos', '13 anos', '14 anos', '15 anos'];
const ESTUDA = ['Daniel 1:8 e Mateus 7:12', 'O Voto e 1 Coríntios 9:24-27', 'A Lei do Desbravador', 'O Alvo, o Lema e Mateus 5:3-10',
  'Os 12 apóstolos e Gálatas 5:22-23', 'Apocalipse 14:6-12 e as 7 igrejas'];
const POS = Array.from({ length: 12 }, (_, i) => `${i + 1}ª`); // “posição”

export const sorteia = a => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; }
  return b;
};
// pergunta: texto, certa, erradas, assuntos (duas com assunto igual não caem juntas) e grupo (para a cota da rodada)
const q = (p, c, erradas, tags, k = '') => ({ p, c, erradas, tags: tags.split(' '), k });
const outras = (lista, c) => sorteia(lista.filter(x => x !== c)).slice(0, 3);
const sem = (lista, x) => lista.filter(y => y !== x);
const seta = a => a.join(' → ');

/* Todos os formatos de uma lista em ordem. curtos: nomes pequenos para as sequências.
   fora: o que com certeza NÃO é da lista (para o "qual não faz parte"). */
function ordem(k, lista, curtos, fora, t) {
  const tag = (...i) => i.map(x => k + x).join(' ');
  return [
    ...lista.slice(1).map((x, i) => q(t.depois(lista[i]), x, outras(sem(lista, lista[i]), x), tag(i, i + 1), k)),
    ...lista.slice(0, -1).map((x, i) => q(t.antes(lista[i + 1]), x, outras(sem(lista, lista[i + 1]), x), tag(i, i + 1), k)),
    ...lista.map((x, i) => q(t.qual(i + 1), x, outras(lista, x), tag(i), k)),
    ...lista.map((x, i) => q(t.posicao(x), POS[i], outras(POS.slice(0, lista.length), POS[i]), tag(i), k)),
    ...curtos.slice(2).map((_, i) => {
      const [a, b, c] = curtos.slice(i, i + 3);
      return q(`${t.nome}: qual é a ordem certa, da ${POS[i]} à ${POS[i + 2]} posição?`, seta([a, b, c]),
        sorteia([[a, c, b], [b, a, c], [b, c, a], [c, a, b], [c, b, a]]).slice(0, 3).map(seta), tag(i, i + 1, i + 2), k);
    }),
    ...fora.map(x => q(t.nao, x, sorteia(lista).slice(0, 3), `nao-${k}`, k)),
  ];
}

// sobre a própria classe (P3 e P4 do caderno)
const daClasse = i => {
  const nome = CLASSES[i], c = (p, certa, lista, tag) => q(p, certa, outras(lista, certa), tag, 'classe');
  return [
    c(`Qual é a cor da classe ${nome}?`, CORES[i], CORES, 'cor'),
    c(`O distintivo ${CORES[i].toLowerCase()} é de qual classe?`, nome, CLASSES, 'cor'),
    c(`Que idade tem quem faz a classe ${nome}?`, IDADES[i], IDADES, 'idade'),
    c(`Qual é a classe de quem tem ${IDADES[i]}?`, nome, CLASSES, 'idade'),
    c(`Na ordem das classes, ${nome} é a…`, `${i + 1}ª classe`, CLASSES.map((_, j) => `${j + 1}ª classe`), 'ordem'),
    c(`Qual é a ${i + 1}ª classe regular?`, nome, CLASSES, 'ordem'),
    ...(i ? [c(`Que classe vem antes de ${nome}?`, CLASSES[i - 1], sem(CLASSES, nome), 'ordem')] : []),
    ...(i < 5 ? [c(`Que classe vem depois de ${nome}?`, CLASSES[i + 1], sem(CLASSES, nome), 'ordem')] : []),
    c(`No P1, o que a classe ${nome} estuda?`, ESTUDA[i], ESTUDA, 'estuda'),
    c(`Qual classe estuda ${ESTUDA[i].replace(/^(O|A|Os) /, m => m.toLowerCase())} no P1?`, nome, CLASSES, 'estuda'),
  ];
};

// ---- Amigo: Daniel 1:8 e Mateus 7:12 ----
const CHAVES_D = ['Decisão', 'Fidelidade', 'Domínio próprio', 'Convicção'], CHAVES_M = ['Respeito', 'Bondade', 'Consideração', 'Amor ao próximo'];
const OUTROS_TEXTOS = ['Mateus 5:3-10', 'Apocalipse 14:6-12', '1 Coríntios 9:24-27'];
const daniel = [
  ['Daniel 1:8 fala de quê?', 'Decisão e fidelidade a Deus', ['A vida cristã como corrida', 'As 9 qualidades do Espírito', 'As três mensagens angélicas'], 'd-resumo'],
  ['Qual texto fala de decisão e fidelidade a Deus?', 'Daniel 1:8', ['Mateus 7:12', 'Mateus 5:3-10', 'Apocalipse 14:8'], 'd-resumo'],
  ['Quem decidiu ser fiel a Deus, mesmo com pressão contrária?', 'Daniel', ['Mateus', 'Paulo', 'André'], 'd-quem d-resumo'],
  ['Daniel decidiu ser fiel a Deus mesmo com…', 'pressão contrária', ['muito cansaço', 'pouco tempo livre', 'saudade de casa'], 'd-pressao'],
  ['Complete: “Daniel decidiu ser fiel a …”', 'Deus', ['um rei', 'sua cidade', 'seus colegas'], 'd-resumo'],
  ['Complete: “Daniel … ser fiel a Deus.”', 'decidiu', ['esqueceu de', 'deixou de', 'desistiu de'], 'd-resumo'],
  ['Daniel 1:8 mostra fidelidade a Deus, mesmo quando é…', 'difícil', ['divertido', 'elogiado', 'de noite'], 'd-pressao'],
  ['Daniel 1:8 mostra alguém que…', 'decidiu ser fiel a Deus', ['ensinou a regra de ouro', 'comparou a vida a uma corrida', 'anunciou a queda de Babilônia'], 'd-resumo'],
  ['Em qual classe se estuda Daniel 1:8?', 'Amigo', ['Companheiro', 'Pioneiro', 'Guia'], 'd-classe estuda'],
  ...CHAVES_D.map(w => ['Qual destas é uma palavra-chave de Daniel 1:8?', w, outras(CHAVES_M, ''), 'd-chave']),
  ...CHAVES_M.map(w => ['Qual destas NÃO é palavra-chave de Daniel 1:8?', w, outras(CHAVES_D, ''), 'd-chave m-chave']),
  ...['Decisão', 'Convicção'].map(w => [`“${w}” é palavra-chave de qual texto?`, 'Daniel 1:8', ['Mateus 7:12', ...sorteia(OUTROS_TEXTOS).slice(0, 2)], 'd-chave']),
].map(x => q(...x, 'd'));
const mateus = [
  ['Qual texto ensina a regra de ouro?', 'Mateus 7:12', ['Daniel 1:8', 'Mateus 5:3-10', 'Gálatas 5:22-23'], 'm-regra'],
  ['Mateus 7:12 é conhecido como…', 'a regra de ouro', ['o fruto do Espírito', 'a primeira mensagem', 'o Voto à Bíblia'], 'm-regra'],
  ['Complete: Mateus 7:12 é a “regra de …”', 'ouro', ['prata', 'ferro', 'bronze'], 'm-regra'],
  ['O que ensina a regra de ouro?', 'Tratar os outros como queremos ser tratados', ['Cumprir a parte que me corresponde', 'Andar com reverência na casa de Deus', 'Ter sempre um cântico no coração'], 'm-ensina'],
  ['Como devo tratar os outros, segundo Mateus 7:12?', 'Como gostaria de ser tratado', ['Do mesmo jeito que me tratam', 'Conforme cada um merecer', 'Bem, só se for meu amigo'], 'm-ensina'],
  ['Complete: “tratar os outros como gostaríamos de ser …”', 'tratados', ['lembrados', 'obedecidos', 'servidos'], 'm-ensina'],
  ['Complete: “trate os … como quer ser tratado”', 'outros', ['amigos', 'líderes', 'parentes'], 'm-ensina'],
  ['“Trate os outros como quer ser tratado” resume qual texto?', 'Mateus 7:12', ['Daniel 1:8', '1 Coríntios 9:24-27', 'Mateus 5:3-10'], 'm-ensina m-regra'],
  ['Em qual classe se estuda Mateus 7:12?', 'Amigo', ['Companheiro', 'Pesquisador', 'Excursionista'], 'm-classe estuda'],
  ...CHAVES_M.map(w => ['Qual destas é uma palavra-chave de Mateus 7:12?', w, outras(CHAVES_D, ''), 'm-chave']),
  ...CHAVES_D.map(w => ['Qual destas NÃO é palavra-chave de Mateus 7:12?', w, outras(CHAVES_M, ''), 'm-chave d-chave']),
  ...['Respeito', 'Consideração', 'Amor ao próximo'].map(w => [`“${w}” é palavra-chave de qual texto?`, 'Mateus 7:12', ['Daniel 1:8', ...sorteia(OUTROS_TEXTOS).slice(0, 2)], 'm-chave']),
].map(x => q(...x, 'm'));

// ---- Companheiro: Voto e 1 Coríntios 9:24-27 ----
const VOTO = '“Pela graça de Deus, serei puro, bondoso e leal; guardarei a Lei do Desbravador, serei um servo de Deus e um amigo de todos.”';
const PARTES = ['Pela graça de Deus', 'serei puro, bondoso e leal', 'guardarei a Lei do Desbravador', 'serei um servo de Deus', 'um amigo de todos'];
const FORA_VOTO = ['“O amor de Cristo me motiva”', '“Ter sempre um cântico no coração”', '“Guiar no serviço”', '“A todo o mundo em minha geração”'];
const voto = [
  ['Como o Voto do Desbravador começa?', 'Pela graça de Deus', ['Pelo amor de Cristo', 'Com a ajuda do clube', 'Pela fé em Jesus'], 'v-inicio'],
  ['Como o Voto do Desbravador termina?', 'um amigo de todos', ['um servo de Deus', 'puro, bondoso e leal', 'a Lei do Desbravador'], 'v-fim v-amigo'],
  ['Complete o Voto: “Pela graça de …”', 'Deus', ['Cristo', 'Jesus', 'todos'], 'v-inicio'],
  ['Complete o Voto: “serei puro, …”', 'bondoso e leal', ['fiel e forte', 'manso e feliz', 'justo e cortês'], 'v-qual'],
  ['Complete o Voto: “serei …, bondoso e leal”', 'puro', ['fiel', 'manso', 'cortês'], 'v-qual'],
  ['Complete o Voto: “serei puro, … e leal”', 'bondoso', ['obediente', 'corajoso', 'alegre'], 'v-qual'],
  ['Complete o Voto: “serei puro, bondoso e …”', 'leal', ['manso', 'forte', 'justo'], 'v-qual'],
  ['Complete o Voto: “guardarei a … do Desbravador”', 'Lei', ['Promessa', 'Bandeira', 'Marcha'], 'v-guardar'],
  ['No Voto, o que prometo guardar?', 'A Lei do Desbravador', ['O Lema do Desbravador', 'O Alvo do Desbravador', 'A devoção matinal'], 'v-guardar'],
  ['Complete o Voto: “serei um … de Deus”', 'servo', ['soldado', 'mensageiro', 'aluno'], 'v-servo'],
  ['No Voto, serei um servo de quem?', 'De Deus', ['Do clube', 'Do próximo', 'Da igreja'], 'v-servo'],
  ['Complete o Voto: “e um … de todos”', 'amigo', ['líder', 'guia', 'exemplo'], 'v-amigo'],
  ['No Voto, serei um amigo de quem?', 'De todos', ['Da unidade', 'Do clube', 'Dos mais novos'], 'v-amigo'],
  ['Qual destas frases é o Voto do Desbravador?', VOTO, ['“O amor de Cristo me motiva.”', '“A mensagem do advento a todo o mundo em minha geração.”', '“Salvar do pecado e guiar no serviço.”'], 'v-inicio v-qual'],
  ...PARTES.slice(1).map((x, i) => [`No Voto, o que vem logo depois de “${PARTES[i]}”?`, x, outras(sem(PARTES, PARTES[i]), x), 'v-ordem']),
  ...PARTES.slice(0, -1).map((x, i) => [`No Voto, o que vem logo antes de “${PARTES[i + 1]}”?`, x, outras(sem(PARTES, PARTES[i + 1]), x), 'v-ordem']),
  ...FORA_VOTO.map(x => ['Qual destas NÃO está nas palavras do Voto?', x, sorteia(['“Pela graça de Deus”', '“Puro, bondoso e leal”', '“Um servo de Deus”', '“Um amigo de todos”']).slice(0, 3), 'v-nao']),
  ...[['“Pela graça de Deus”', 'Depender da graça de Deus'], ['ser “puro”', 'Buscar pureza nas atitudes'], ['ser “bondoso”', 'Agir com bondade'],
    ['ser “leal”', 'Ser fiel aos compromissos'], ['“guardar a Lei”', 'Viver os princípios da Lei'], ['ser “um amigo de todos”', 'Tratar todos como amigos']]
    .map(([a, b], _, t) => [`No Voto, ${a} significa…`, b, outras(t.map(y => y[1]), b), 'v-sentido v-qual']),
].map(x => q(...x, 'v'));
const IDEIAS = ['Disciplina', 'Perseverança', 'Foco', 'Domínio próprio'], FORA_C = ['Respeito', 'Consideração', 'Reverência', 'Amor ao próximo'];
const corrida = [
  ['Em 1 Coríntios 9:24-27, a vida cristã é como…', 'uma corrida', ['uma escalada', 'um acampamento', 'um labirinto'], 'c-corrida'],
  ['Que texto compara a vida cristã a uma corrida?', '1 Coríntios 9:24-27', ['Mateus 7:12', 'Gálatas 5:22-23', 'Daniel 1:8'], 'c-corrida'],
  ['Quem compara a vida cristã a uma corrida?', 'Paulo', ['Daniel', 'Pedro', 'João'], 'c-quem c-corrida'],
  ['Complete: “Paulo compara a vida cristã a uma …”', 'corrida', ['batalha', 'viagem', 'construção'], 'c-corrida'],
  ['O prêmio cristão vale mais que um prêmio…', 'passageiro', ['eterno', 'celestial', 'para sempre'], 'c-premio'],
  ['Em 1 Coríntios 9, o que vale mais que um prêmio passageiro?', 'O prêmio cristão', ['Um troféu de ouro', 'Uma medalha do clube', 'Um kit de cordas'], 'c-premio'],
  ...IDEIAS.map(w => ['Qual destas é uma ideia de 1 Coríntios 9:24-27?', w, outras(FORA_C, ''), 'c-ideias']),
  ...FORA_C.map(w => ['Qual destas NÃO está no resumo de 1 Coríntios 9:24-27?', w, outras(IDEIAS, ''), 'c-ideias']),
].map(x => q(...x, 'c'));

// ---- Pioneiro: Alvo, Lema (e Objetivo) ----
const ALVO = '“A mensagem do advento a todo o mundo em minha geração.”', LEMA = '“O amor de Cristo me motiva.”', OBJ = '“Salvar do pecado e guiar no serviço.”';
const ideais = [
  ['Qual é o Lema do Desbravador?', LEMA, [ALVO, OBJ, '“Ir aonde Deus mandar.”'], 'lema'],
  ['Qual é o Alvo do Desbravador?', ALVO, [LEMA, OBJ, '“Ter sempre um cântico no coração.”'], 'alvo'],
  ['Qual é o Objetivo dos Desbravadores?', OBJ, [LEMA, ALVO, '“Observar a devoção matinal.”'], 'objetivo'],
  [`${LEMA} é o quê?`, 'O Lema', ['O Alvo', 'O Voto', 'O Objetivo'], 'lema'],
  [`${ALVO} é o quê?`, 'O Alvo', ['O Lema', 'O Voto', 'O Objetivo'], 'alvo'],
  [`${OBJ} é o quê?`, 'O Objetivo', ['O Lema', 'O Voto', 'O Alvo'], 'objetivo'],
  ['Lema: “O … de Cristo me motiva.”', 'amor', ['poder', 'exemplo', 'nome'], 'lema'],
  ['Lema: “O amor de … me motiva.”', 'Cristo', ['Deus', 'todos', 'Pai'], 'lema'],
  ['Lema: “O amor de Cristo me …”', 'motiva', ['guia', 'salva', 'anima'], 'lema'],
  ['Alvo: “A mensagem do … a todo o mundo…”', 'advento', ['Evangelho', 'amor', 'juízo'], 'alvo'],
  ['Alvo: “A mensagem do advento a todo o … em minha geração.”', 'mundo', ['país', 'clube', 'povo'], 'alvo'],
  ['Alvo: “…a todo o mundo em minha …”', 'geração', ['cidade', 'vida', 'igreja'], 'alvo'],
].map(x => q(...x, 'ideal'));

// ---- Guia: três mensagens angélicas ----
const NUM = ['A 1ª mensagem', 'A 2ª mensagem', 'A 3ª mensagem'], REF = ['Apocalipse 14:6-7', 'Apocalipse 14:8', 'Apocalipse 14:9-12'];
const IDEIAS_MSG = [['Evangelho eterno a todas as nações', 0], ['Temer a Deus e dar-Lhe glória', 0], ['Chegou a hora do juízo', 0], ['Adorar o Criador', 0],
  ['A queda de Babilônia', 1], ['Alerta contra sistemas religiosos contrários à verdade de Deus', 1],
  ['Alerta contra a adoração à besta e à sua imagem', 2], ['Chamado à fidelidade e à perseverança', 2], ['Obediência aos mandamentos de Deus e fé em Jesus', 2]];
const msgs = [
  ...IDEIAS_MSG.flatMap(([x, m], i) => [
    [`“${x}” é de qual mensagem?`, NUM[m], [...sem(NUM, NUM[m]), 'Nenhuma das três'], `msg${i} msg-n${m}`],
    [`Em qual texto está: “${x}”?`, REF[m], [...sem(REF, REF[m]), 'Mateus 5:3-10'], `msg${i} msg-n${m}`],
  ]),
  ...NUM.map((n, m) => [`Onde está ${n.replace('A', 'a').replace('mensagem', 'mensagem angélica')}?`, REF[m], [...sem(REF, REF[m]), 'Mateus 5:3-10'], `msg-n${m}`]),
  ...NUM.map((n, m) => [`Qual mensagem está em ${REF[m]}?`, n, [...sem(NUM, n), 'Nenhuma das três'], `msg-n${m}`]),
  // "NÃO é": só 1ª e 3ª têm três ideias no caderno para servir de distrator
  ...[[0, 4], [0, 6], [0, 7], [2, 1], [2, 3], [2, 4]].map(([m, i]) => [`Qual destas NÃO é da ${m + 1}ª mensagem angélica?`, IDEIAS_MSG[i][0],
    sorteia(IDEIAS_MSG.filter(y => y[1] === m)).slice(0, 3).map(y => y[0]), 'msg-n0 msg-n1 msg-n2']),
  ['Em que trecho estão as três mensagens angélicas?', 'Apocalipse 14:6-12', ['Apocalipse 2 e 3', 'Mateus 5:3-10', 'Gálatas 5:22-23'], 'msg-trecho msg-n0'],
  ['Quantas são as mensagens angélicas?', '3', ['2', '7', '9'], 'msg-quantas'],
].map(x => q(...x, 'msg'));

const semPonto = x => x.toLowerCase();
export const BANCO = {
  amigo: [...daniel, ...mateus, ...daClasse(0)],
  companheiro: [...voto, ...corrida, ...daClasse(1)],
  pesquisador: [
    ...ordem('lei', LEI, ['devoção', 'fielmente', 'corpo', 'consciência', 'cortês', 'reverência', 'cântico', 'aonde'],
      [LEMA.slice(1, -2), OBJ.slice(1, -2), 'A mensagem do advento a todo o mundo'], {
        nome: 'Lei', depois: x => `Na Lei, o que vem depois de “${x}”?`, antes: x => `Na Lei, o que vem antes de “${x}”?`,
        qual: n => `Qual é o ${n}º item da Lei do Desbravador?`, posicao: x => `Na Lei, em que posição está “${x}”?`, nao: 'Qual destas NÃO faz parte da Lei do Desbravador?' }),
    ...[['Observar a … matinal', 'devoção', ['oração', 'leitura', 'reunião']], ['Cumprir … a parte que me corresponde', 'fielmente', ['alegremente', 'rapidamente', 'somente']],
      ['Cuidar do meu …', 'corpo', ['uniforme', 'clube', 'próximo']], ['Manter a … limpa', 'consciência', ['barraca', 'mochila', 'roupa']],
      ['Ser … e obediente', 'cortês', ['puro', 'leal', 'bondoso']], ['Andar com … na casa de Deus', 'reverência', ['alegria', 'pressa', 'coragem']],
      ['Ter sempre um … no coração', 'cântico', ['versículo', 'sonho', 'desejo']], ['Ir … Deus mandar', 'aonde', ['quando', 'como', 'se']]]
      .map(([p, c, e], i) => q(`Complete a Lei: “${p}”`, c, e, `lei${i}`, 'lei')),
    ...daClasse(2),
  ],
  pioneiro: [
    ...ideais,
    ...ordem('bem', BEM, ['Pobres', 'Choram', 'Mansos', 'Fome e sede', 'Misericordiosos', 'Limpos', 'Pacificadores', 'Perseguidos'],
      ['Longanimidade', 'Fidelidade', 'Alegria', 'Benignidade'], {
        nome: 'Bem-aventuranças', depois: x => `Nas bem-aventuranças, o que vem depois de “${x}”?`, antes: x => `Nas bem-aventuranças, o que vem antes de “${x}”?`,
        qual: n => `Qual é a ${n}ª bem-aventurança?`, posicao: x => `Em que posição está a bem-aventurança “${x}”?`, nao: 'Qual destas NÃO é uma das bem-aventuranças?' }),
    ...daClasse(3),
  ],
  excursionista: [
    ...ordem('apo', APOSTOLOS, ['Pedro', 'André', 'Tiago (Zebedeu)', 'João', 'Filipe', 'Bartolomeu', 'Tomé', 'Mateus', 'Tiago (Alfeu)', 'Tadeu', 'Simão Zelote', 'Iscariotes'],
      ['Paulo', 'Daniel'], {
        nome: '12 apóstolos', depois: x => `Na lista do caderno, quem vem depois de ${x}?`, antes: x => `Na lista do caderno, quem vem antes de ${x}?`,
        qual: n => `Quem é o ${n}º na lista dos 12 apóstolos?`, posicao: x => `Em que posição da lista dos apóstolos está ${x}?`, nao: 'Quem NÃO está na lista dos 12 apóstolos?' }),
    ...ordem('fru', FRUTO, FRUTO, ['Perseverança', 'Disciplina', 'Respeito', 'Convicção'], {
      nome: 'Fruto do Espírito', depois: x => `No fruto do Espírito, o que vem depois de “${x}”?`, antes: x => `No fruto do Espírito, o que vem antes de “${x}”?`,
      qual: n => `Qual é a ${n}ª qualidade do fruto do Espírito?`, posicao: x => `No fruto do Espírito, em que posição está “${x}”?`, nao: 'Qual destas NÃO é do fruto do Espírito?' }),
    ...daClasse(4),
  ],
  guia: [
    ...msgs,
    ...ordem('igr', IGREJAS, IGREJAS, ['Babilônia'], {
      nome: 'Igrejas do Apocalipse', depois: x => `Qual igreja vem depois de ${x}?`, antes: x => `Qual igreja vem antes de ${x}?`,
      qual: n => `Qual é a ${n}ª igreja do Apocalipse?`, posicao: x => `Em que posição está a igreja de ${x}?`, nao: 'Qual destas NÃO é uma das sete igrejas?' }),
    ...daClasse(5),
  ],
};

// quantas de cada grupo a rodada tenta garantir
export const COTAS = { amigo: { d: 1, m: 1 }, companheiro: { v: 1, c: 1 }, pioneiro: { ideal: 1, bem: 1 }, excursionista: { apo: 1, fru: 1 }, guia: { msg: 1, igr: 1 } };
const mostra = (a, b) => semPonto(a.p).includes(semPonto(b.c)) || semPonto(b.p).includes(semPonto(a.c));
// duas perguntas podem cair juntas se não são do mesmo assunto e nenhuma mostra a resposta da outra
export const compativeis = (a, b) => !a.tags.some(t => b.tags.includes(t)) && !mostra(a, b);
export const chave = x => `${x.p}|${x.c}`;

/* n perguntas: a maioria da classe e 1 ou 2 de revisão das outras. Guarda no aparelho as já vistas:
   uma pergunta só volta quando o monte daquela classe acaba. */
export function rodada(classe, n = 5) {
  let vistas = guarda.le('vistas', []);
  if (!Array.isArray(vistas)) vistas = [];
  const quando = new Map(vistas.map((k, i) => [k, i]));
  // sorteio que puxa na frente os enunciados com várias respostas: só cabe um por rodada
  const pesado = lista => { const n = {}; for (const x of lista) n[x.p] = (n[x.p] || 0) + 1; return lista.map(x => [Math.random() ** (1 / n[x.p] ** 2), x]).sort((a, b) => b[0] - a[0]).map(y => y[1]); };
  const monta = lista => [pesado(lista.filter(x => !quando.has(chave(x)))), lista.filter(x => quando.has(chave(x))).sort((a, b) => quando.get(chave(a)) - quando.get(chave(b)))];
  const escolhidas = [];
  const pega = (monte, quantas, vale = compativeis) => {
    for (const x of monte) {
      if (quantas <= 0) break;
      if (!escolhidas.includes(x) && escolhidas.every(y => vale(x, y))) { escolhidas.push(x); quantas--; }
    }
    return quantas;
  };
  const frouxa = (a, b) => a.p !== b.p && !mostra(a, b); // o assunto pode repetir antes de a pergunta repetir
  const revisao = n < 3 ? 0 : 1 + (Math.random() < .5 ? 1 : 0), minhas = n - revisao;
  const [novas, velhas] = monta(BANCO[classe]);
  for (const [k, v] of Object.entries(COTAS[classe] || {})) pega(novas.filter(x => x.k === k), Math.min(v, minhas - escolhidas.length));
  let falta = pega(novas, minhas - escolhidas.length);
  falta = pega(novas, falta, frouxa);
  falta = pega(novas, falta, (a, b) => !mostra(a, b)); // fim do monte: até o mesmo enunciado com outra resposta
  const acabou = falta > 0;
  pega(velhas, falta);
  const [deFora, jaVistas] = monta(Object.keys(BANCO).filter(c => c !== classe).flatMap(c => BANCO[c]));
  pega(jaVistas, pega(deFora, n - escolhidas.length));
  const agora = escolhidas.map(chave), daClasseChaves = new Set(acabou ? BANCO[classe].map(chave) : []);
  guarda.grava('vistas', [...vistas.filter(k => !agora.includes(k) && !daClasseChaves.has(k)), ...agora]);
  return sorteia(escolhidas).map(x => ({ ...x, ops: sorteia([x.c, ...x.erradas]) }));
}
