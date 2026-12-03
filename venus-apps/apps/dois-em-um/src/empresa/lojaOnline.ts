// Loja online e posts do Instagram na web (as mesmas rotas do app Android). Lógica pura, testável sem navegador.

export interface Canal { id: string; plataforma: string; conta: string; nome: string; status: string; ultimoSync: number }
export interface Movimento { tipo: string; quantidade: number; criado: number }
export interface Auditoria {
  resumo: Record<string, number>;
  escondidos_com_estoque: { id: number; nome: string }[];
  sem_preco: { id: number; nome: string }[];
  sem_imagem: { id: number; nome: string }[];
}
export interface LinkCurto { codigo: string; curto: string; destino: string; cliques: number }
export interface Post {
  id: number; legenda: string; copy: string; hashtags: string[]; status: string; canal: string; imagem: string;
  produto_nome?: string; agendado_para: number | null; erro?: string;
}

export const MAXIMO_DE_CANAIS = 3;

export const quando = (ms: number) => (ms > 0 ? new Date(ms).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "nunca");

const MOVIMENTOS: Record<string, string> = { venda: "Baixa por venda", cancelamento: "Reposição (cancelamento)", devolucao: "Reposição (devolução)", reembolso: "Reposição (reembolso)" };
export const nomeDoMovimento = (tipo: string) => MOVIMENTOS[tipo] ?? tipo;

/** Linhas do resumo da auditoria, na ordem do app Android. */
export function linhasDaAuditoria(r: Record<string, number>): [string, number][] {
  const n = (k: string) => r[k] ?? 0;
  return [["Produtos", n("total")], ["Visíveis", n("visiveis")], ["Ocultos", n("ocultos")], ["Sem preço", n("sem_preco")], ["Sem estoque", n("sem_estoque")], ["Sem foto", n("sem_imagem")], ["Sem categoria", n("sem_categoria")], ["Fora de qualquer canal", n("sem_canal")]];
}

const STATUS: Record<string, string> = { sugerido: "Sugestão", agendado: "Programado", publicando: "Publicando…", publicado: "Publicado", erro: "Não saiu" };
export const nomeDoStatus = (s: string) => STATUS[s] ?? s;

/** Imagem efetiva do post (a do post ou a do produto) serve para o Instagram só se for um endereço https. */
export const imagemServe = (url: string | undefined | null) => /^https:\/\/\S+$/.test(String(url ?? "").trim());

/** Valor de <input type="datetime-local"> (hora do aparelho) → milissegundos; null se vazio, inválido ou no passado. */
export function dataDoCampo(valor: string, agora = Date.now()): number | null {
  const ms = valor ? new Date(valor).getTime() : NaN;
  return Number.isFinite(ms) && ms > agora ? ms : null;
}

/** Confere os dados de conexão do Instagram antes de mandar (o servidor confere de novo). */
export function erroDaConexao(igUserId: string, token: string): string {
  if (!/^\d{5,25}$/.test(igUserId.trim())) return "O ID da conta tem só números (não é o @ do perfil).";
  if (token.trim().length < 20) return "O token de acesso está curto demais. Copie inteiro.";
  return "";
}
