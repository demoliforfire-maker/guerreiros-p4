// Conta do jogador: login, resultados e ranking no Supabase. Sem rede, sem banco ou sem login, o jogo segue em treino.
const URL_API = 'https://ignzvlewkabzaetvvcby.supabase.co/rest/v1/rpc/';
const CHAVE = 'sb_publishable_31eUPN4_WdhvUg5VHSOjWA_EQUZVtHs'; // chave pública
const memoria = {};
export const guarda = {
  le(k, padrao = null) { try { const v = localStorage.getItem('campori-' + k); return v === null ? memoria[k] ?? padrao : JSON.parse(v); } catch { return memoria[k] ?? padrao; } },
  grava(k, v) { memoria[k] = v; try { v === null ? localStorage.removeItem('campori-' + k) : localStorage.setItem('campori-' + k, JSON.stringify(v)); } catch {} if (v === null) delete memoria[k]; },
};
// devolve os dados ou { erro, rede? }: rede = não chegou ao banco, vale tentar de novo depois
export async function api(funcao, dados = {}) {
  try {
    const r = await fetch(URL_API + funcao, { method: 'POST', headers: { apikey: CHAVE, 'content-type': 'application/json' }, body: JSON.stringify(dados), signal: AbortSignal.timeout?.(12000) });
    if (r.status === 404) return { erro: 'O cadastro ainda não foi ligado. Por enquanto, jogue no treino.', rede: true };
    if (!r.ok) return { erro: 'O servidor não respondeu. Tente de novo.', rede: true };
    return r.status === 204 ? {} : await r.json();
  } catch { return { erro: 'Sem internet. Tente de novo.', rede: true }; }
}
export const sessao = () => guarda.le('sessao'); // { token, jogador }
export const jogador = () => sessao()?.jogador || null;
export async function entra(funcao, dados) { // 'entrar' ou 'cadastrar'
  const r = await api(funcao, dados);
  if (r.token) {
    const antes = resultados();
    guarda.grava('sessao', r); guarda.grava('resultados', {});
    if (funcao === 'cadastrar' && !umaVez()) for (const jogo of Object.keys(antes)) poeNaFila(r.jogador.id, jogo, recorde(jogo, antes), 0); // o que fez sem conta vai junto
    if (funcao === 'entrar') guarda.grava('jornada', 0); // o "Vamos jogar" recomeça com quem entrou
    if (r.jogador.visual) guarda.grava('visualNovo', null);
    await atualiza();
  }
  return r;
}
export async function sai() { const s = sessao(); guarda.grava('sessao', null); guarda.grava('resultados', null); guarda.grava('jornada', 0); if (s) await api('sair', { p_token: s.token }); }
export const resultados = () => guarda.le('resultados', {}) || {}; // { jogo: { treino: pontos, modos: { modo: pontos } } }, da rodada atual
export const recorde = (jogo, de = resultados()) => { const x = de[jogo]; return x ? Math.max(x.treino ?? 0, x.valendo ?? 0) : null; };
// Com conta, cada jogo vale uma vez por rodada (o banco confere). Terminou todos, pode reiniciar. Sem conta é treino livre.
export const JOGOS_RODADA = ['tiro', 'escalada', 'labirinto', 'estilingue', 'uniforme', 'bandeiras', 'roleta', 'cross', 'mochila', 'socorros'];
export const umaVez = () => !!jogador()?.rodada; // o banco antigo não manda a rodada: aí vale o recorde, como antes
export const jaJogou = (jogo, modo = '') => umaVez() && modo in (resultados()[jogo]?.modos || (resultados()[jogo] ? { '': 1 } : {}));
export const faltam = () => JOGOS_RODADA.filter(j => !resultados()[j]).length;
const anota = (jogo, pontos, modo = '') => {
  if (jaJogou(jogo, modo)) return;
  const r = resultados(), modos = { ...r[jogo]?.modos, [modo]: pontos }; r[jogo] = { treino: Math.max(recorde(jogo) ?? 0, pontos), modos }; guarda.grava('resultados', r);
};
export function comecou(jogo, modo = '') { const s = sessao(); if (umaVez()) api('comecar', { p_token: s.token, p_jogo: jogo, p_modo: modo }); }
export async function reiniciar() {
  const s = sessao(); if (!s) return { erro: 'Entre com seu nome.' };
  await reenvia(); if (daFila(s.jogador.id).length) return { erro: 'Ainda há pontos para enviar. Confira a internet e tente de novo.' };
  const r = await api('reiniciar', { p_token: s.token });
  if (r.ok) { guarda.grava('sessao', { ...s, jogador: r.jogador }); guarda.grava('resultados', {}); guarda.grava('jornada', 0); }
  return r;
}
const poeNaFila = (de, jogo, pontos, tempoMs, modo) => guarda.grava('fila', [...guarda.le('fila', []), { de, p_jogo: jogo, p_pontos: Math.round(pontos), p_tempo_ms: Math.round(tempoMs), p_valendo: false, ...(umaVez() ? { p_modo: modo } : {}) }]);
const daFila = id => guarda.le('fila', []).filter(x => x.de === id);
export async function atualiza() {
  const s = sessao(); if (!s) return;
  await reenvia();
  const r = await api('eu', { p_token: s.token });
  if (r.jogador) { guarda.grava('sessao', { ...s, jogador: r.jogador }); guarda.grava('resultados', r.resultados); for (const x of daFila(r.jogador.id)) anota(x.p_jogo, x.p_pontos, x.p_modo);
    if (guarda.le('visualNovo')) await salvaVisual(); else if (r.jogador.visual) guarda.grava('visual', r.jogador.visual);
  }
  else if (!r.rede) guarda.grava('sessao', null); // sessão vencida
}
// Cada resultado fica na fila até o banco confirmar: se a internet cair no fim da partida, ele vai depois.
export async function salva(jogo, pontos, tempoMs, modo = '') {
  anota(jogo, Math.round(pontos), modo);
  const s = sessao(); if (!s) return { ok: true, local: true };
  poeNaFila(s.jogador.id, jogo, pontos, tempoMs, modo);
  return reenvia();
}
let enviando = null;
export function reenvia() {
  return enviando ||= (async () => {
    let ultimo = { ok: true };
    for (;;) {
      const s = sessao(), item = s && daFila(s.jogador.id)[0];
      if (!item) return ultimo;
      const { de, ...dados } = item;
      ultimo = await api('salvar_resultado', { p_token: s.token, ...dados });
      if (ultimo.rede || /Espere|Entre de novo/.test(ultimo.erro || '')) return ultimo; // continua na fila
      const fila = guarda.le('fila', []); fila.splice(fila.findIndex(x => JSON.stringify(x) === JSON.stringify(item)), 1); guarda.grava('fila', fila);
    }
  })().finally(() => { enviando = null; });
}
// aparência e classe do boneco: do cadastro ou, sem login, do que foi escolhido no aparelho
export const visual = () => {
  const v = guarda.le('visual', {}) || {}, j = jogador();
  return { corte: 'curto', pele: '#c98a5c', cabelo: '#3a2418', ...v, classe: j?.classe || v.classe || 'amigo' };
};
// guarda o personagem na conta (aparece no ranking e nos outros aparelhos)
export async function salvaVisual() {
  guarda.grava('visualNovo', true); // até o banco confirmar, vale o deste aparelho
  const s = sessao(); if (!s) return;
  const { classe, ...v } = visual(), r = await api('salvar_visual', { p_token: s.token, p_visual: v });
  if (r.ok) guarda.grava('visualNovo', null), guarda.grava('sessao', { ...s, jogador: { ...s.jogador, visual: v } });
}
