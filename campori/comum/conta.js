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
  if (r.token) { guarda.grava('sessao', r); guarda.grava('resultados', {}); await atualiza(); }
  return r;
}
export async function sai() { const s = sessao(); guarda.grava('sessao', null); guarda.grava('resultados', null); if (s) await api('sair', { p_token: s.token }); }
export const resultados = () => guarda.le('resultados', {}) || {}; // { jogo: { treino, valendo } }
const anota = (jogo, pontos, valendo) => {
  const r = resultados(), k = valendo ? 'valendo' : 'treino', x = r[jogo] ||= {};
  x[k] = Math.max(x[k] ?? 0, pontos); guarda.grava('resultados', r);
};
const daFila = id => guarda.le('fila', []).filter(x => x.de === id);
export async function atualiza() {
  const s = sessao(); if (!s) return;
  await reenvia();
  const r = await api('eu', { p_token: s.token });
  if (r.jogador) { guarda.grava('sessao', { ...s, jogador: r.jogador }); guarda.grava('resultados', r.resultados); for (const x of daFila(r.jogador.id)) anota(x.p_jogo, x.p_pontos, x.p_valendo); }
  else if (!r.rede) guarda.grava('sessao', null); // sessão vencida
}
// Cada resultado fica na fila até o banco confirmar: se a internet cair no fim da partida, ele vai depois.
export async function salva(jogo, pontos, tempoMs, valendo) {
  anota(jogo, pontos, valendo);
  const s = sessao(); if (!s) return { ok: true, local: true };
  guarda.grava('fila', [...guarda.le('fila', []), { de: s.jogador.id, p_jogo: jogo, p_pontos: Math.round(pontos), p_tempo_ms: Math.round(tempoMs), p_valendo: valendo }]);
  return reenvia();
}
// Partida valendo começada e não terminada (saiu, recarregou, acabou a bateria): pode recomeçar uma vez neste aparelho.
// shortcut: em outro aparelho a conta recomeça; se virar problema, abrir a partida no banco.
const chaveTentativa = jogo => `${jogador()?.id}:${jogo}`;
export const tentativas = jogo => guarda.le('tentativas', {})[chaveTentativa(jogo)] || 0;
export const anotaTentativa = (jogo, n) => guarda.grava('tentativas', { ...guarda.le('tentativas', {}), [chaveTentativa(jogo)]: n });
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
