// Regras das ideias de post no computador: as mesmas do celular (VariedadeDePosts.kt). Mudou lá, mude aqui.
// Lógica pura, testada em teste/variedade.test.mjs.

export const HASHTAGS = 5;
export type TipoDeIdeia = "Oferta" | "Dica" | "Pergunta" | "Bastidor" | "Produto";

const limpo = (t: string) => t.normalize("NFD").replace(/\p{Mn}+/gu, "").toLowerCase();

const OFERTA = /r\$|\b(ofertas?|promocao|promocoes|promo|descontos?|liquidacao|cupom|frete gratis|black friday|queima|leve \d|imperdivel)\b|\d+ ?% ?(off|de desconto)/;
const BASTIDOR = /\b(bastidores?|por tras|nosso dia|dia a dia da loja|embalando|preparando os pedidos|como (a gente )?(prepara|embala)|nossa historia|quem somos)\b/;
const DICA = /\b(dicas?|como (escolher|usar|cuidar|combinar|guardar|lavar|montar)|passo a passo|voce sabia|aprenda|guia)\b/;
const PERGUNTA = /\b(enquete|qual (e )?(o |a )?(seu|sua)|voce prefere|conta (pra|para) (a )?gente|me conta|responde (aqui|nos comentarios))\b/;

const MARCA_HASHTAG = /#[\p{L}\p{M}\p{N}_]+/gu;
const RESERVA = ["lojaonline", "comprelocal", "pequenosnegocios", "novidades", "apoielocal", "empreendedorismo", "compreonline"];
const NOMES_VAZIOS = new Set(["sualoja", "minhaloja", "aloja", "loja"]);

export const semHashtags = (legenda: string) =>
  legenda.replace(MARCA_HASHTAG, "").replace(/[ \t]+(?=\n|$)/g, "").replace(/[ \t]{2,}/g, " ").replace(/\n{3,}/g, "\n\n").trim();

export function classificar(titulo: string, legenda: string): TipoDeIdeia {
  const corpo = semHashtags(legenda);
  const t = limpo(`${titulo}\n${corpo}`);
  const primeira = limpo(corpo).trim().split(/(?<=[.!?])\s|\n/)[0]!.trim();
  if (OFERTA.test(t)) return "Oferta";
  if (BASTIDOR.test(t)) return "Bastidor";
  if (DICA.test(t)) return "Dica";
  if (PERGUNTA.test(t) || primeira.endsWith("?") || titulo.trim().endsWith("?")) return "Pergunta";
  return "Produto";
}

export function comoHashtag(texto: string): string | null {
  const t = limpo(texto).replace(/[^a-z0-9]/g, "");
  return t.length >= 3 && t.length <= 30 && !/^\d+$/.test(t) && !NOMES_VAZIOS.has(t) ? t : null;
}

const unicas = (l: (string | null)[]) => [...new Set(l.filter((x): x is string => !!x))];
export const hashtagsDe = (legenda: string) => unicas((legenda.match(MARCA_HASHTAG) ?? []).map((m) => comoHashtag(m.slice(1))));

export interface ContextoDasHashtags { ramo?: string; cidade?: string; marca?: string }

/** Exatamente 5 hashtags no fim: cidade e marca (quando há), as que a IA escolheu para o post e, se faltar, ramo e lista geral. */
export function comCincoHashtags(legenda: string, c: ContextoDasHashtags, recentes: string[][] = []): string {
  const corpo = semHashtags(legenda);
  const cidade = comoHashtag((c.cidade ?? "").split(/[,(/]| - /)[0]!);
  const marca = comoHashtag(c.marca ?? "");
  const fixas = unicas([cidade, marca]);
  const ramo = c.ramo ?? "";
  const extras = unicas([comoHashtag(ramo), ...ramo.split(/[,/]| e /).map(comoHashtag), ...RESERVA]);
  const meio = unicas([...hashtagsDe(legenda), ...extras]).filter((t) => !fixas.includes(t));
  const doMeio = meio.slice(0, HASHTAGS - fixas.length);
  const montar = () => unicas([...doMeio, cidade, marca]).slice(0, HASHTAGS);
  let tags = montar();
  const igual = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));
  if (recentes.some((r) => igual(r, tags))) {
    for (const nova of meio.filter((t) => !tags.includes(t))) {
      if (!doMeio.length) break;
      doMeio[doMeio.length - 1] = nova;
      tags = montar();
      if (!recentes.some((r) => igual(r, tags))) break;
    }
  }
  const linha = tags.map((t) => `#${t}`).join(" ");
  return corpo ? `${corpo}\n\n${linha}` : linha;
}

const SEM_PESO = new Set("para pra com que uma umas uns dos das seu sua seus suas nos nas por mais como esta este essa esse hoje voce nossa nosso loja post story".split(" "));
const palavras = (t: string) => limpo(t).split(/[^a-z0-9]+/).filter(Boolean);
const miolo = (t: string) => new Set(palavras(t).filter((p) => p.length >= 3 && !SEM_PESO.has(p)));

export function tituloParecido(a: string, b: string): boolean {
  const x = miolo(a), y = miolo(b);
  if (!x.size || !y.size) return false;
  const juntas = [...x].filter((p) => y.has(p)).length;
  return juntas / new Set([...x, ...y]).size >= 0.6;
}

export const comecoDaLegenda = (legenda: string) => palavras(semHashtags(legenda)).slice(0, 4).join(" ");
export function mesmoComeco(a: string, b: string): boolean {
  const x = comecoDaLegenda(a);
  return x.split(" ").length >= 3 && x === comecoDaLegenda(b);
}

export const parecidas = (a: { titulo: string; legenda: string }, b: { titulo: string; legenda: string }) =>
  tituloParecido(a.titulo, b.titulo) || mesmoComeco(a.legenda, b.legenda);

/** Tira das ideias novas as parecidas com as que já existem (ou entre elas). */
export function semRepetidas<T extends { titulo: string; legenda: string }>(novas: T[], existentes: { titulo: string; legenda: string }[]): { boas: T[]; repetidas: number } {
  const boas: T[] = [];
  for (const n of novas) if (![...existentes, ...boas].some((e) => parecidas(n, e))) boas.push(n);
  return { boas, repetidas: novas.length - boas.length };
}
