// Caixa da web e do computador: as mesmas contas do app Android (Pdv.kt e QrLocal.kt). Dinheiro em centavos. Lógica pura.

export interface ProdutoDoCaixa { sku: string; nome: string; preco: number; cheio: number; estoque: number | null; origem: "canal" | "app" }
export type Carrinho = Record<string, number>;
export interface Linha { produto: ProdutoDoCaixa; quantidade: number; preco: number }
export interface RegrasDoCaixa { aceitaPix: boolean; aceitaCartao: boolean; descontoPix: number; pixEmPromocao: boolean }

export function regrasDoCaixa(regras: Record<string, any> | null): RegrasDoCaixa {
  const p = regras?.pagamento ?? {};
  const pct = Number(p.pix_desconto_pct);
  return { aceitaPix: p.aceita_pix !== false, aceitaCartao: p.aceita_cartao !== false, descontoPix: pct > 0 && pct < 100 ? pct : 0, pixEmPromocao: p.pix_em_promocao === true };
}

export function somar(c: Carrinho, sku: string, n = 1): Carrinho {
  const q = (c[sku] ?? 0) + n;
  const novo = { ...c };
  if (q <= 0) delete novo[sku]; else novo[sku] = Math.min(q, 9999);
  return novo;
}

/** Preço de uma unidade no Pix; produto em promoção fica no preço de hoje, salvo se a regra deixar. */
export function precoNoPix(p: ProdutoDoCaixa, r: RegrasDoCaixa): number {
  if (!r.descontoPix || (p.cheio > p.preco && !r.pixEmPromocao)) return p.preco;
  return Math.round((p.preco * (100 - r.descontoPix)) / 100);
}

export const linhas = (c: Carrinho, produtos: ProdutoDoCaixa[], preco: (p: ProdutoDoCaixa) => number = (p) => p.preco): Linha[] =>
  produtos.filter((p) => c[p.sku]).map((p) => ({ produto: p, quantidade: c[p.sku]!, preco: preco(p) }));
export const totalDe = (l: Linha[]) => l.reduce((s, i) => s + i.quantidade * i.preco, 0);
export const faltando = (l: Linha[]) => l.filter((i) => i.produto.estoque != null && i.quantidade > i.produto.estoque).map((i) => i.produto.nome);

const semAcento = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "");
export const filtrar = (produtos: ProdutoDoCaixa[], busca: string) => {
  const f = semAcento(busca).toLowerCase().trim();
  return f ? produtos.filter((p) => semAcento(p.nome).toLowerCase().includes(f) || p.sku.toLowerCase() === f) : produtos;
};

/** Leitor de código no computador: ele "digita" o texto da etiqueta (venus:p:ID) ou o código do produto e dá Enter. */
export function lerEtiqueta(texto: string, produtos: ProdutoDoCaixa[]): ProdutoDoCaixa | null {
  const t = texto.trim();
  const sku = t.startsWith("venus:p:") ? t.slice(8) : t;
  return produtos.find((p) => p.sku === sku) ?? null;
}

// ---------- Pix (BR Code estático), igual ao do app
export function crc16(texto: string): string {
  let crc = 0xffff;
  for (const b of new TextEncoder().encode(texto)) {
    crc ^= b << 8;
    for (let i = 0; i < 8; i++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export function chavePix(chave: string): string | null {
  const c = chave.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c) || /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(c)) return c.toLowerCase();
  const d = c.replace(/\D/g, "");
  if (c.startsWith("+") && d.length >= 12) return `+${d}`;
  if (d.length === 11 && /^[1-9]{2}9/.test(d) && !/^(\d)\1{10}$/.test(d)) return `+55${d}`;
  return d.length === 11 || d.length === 14 ? d : null;
}

const campo = (id: string, v: string) => id + String(v.length).padStart(2, "0") + v;
const limpo = (t: string, max: number) => semAcento(t).replace(/[^A-Za-z0-9 .\-]/g, "").trim().slice(0, max);

export function pixCopiaECola(chave: string, nome: string, cidade: string, centavos: number): string {
  const k = chavePix(chave);
  if (!k) throw new Error("Chave Pix inválida. Use CPF, CNPJ, celular com DDD, e-mail ou chave aleatória.");
  const valor = centavos > 0 ? `${Math.floor(centavos / 100)}.${String(centavos % 100).padStart(2, "0")}` : "";
  const corpo = campo("00", "01") + campo("01", valor ? "12" : "11") + campo("26", campo("00", "br.gov.bcb.pix") + campo("01", k)) + campo("52", "0000") + campo("53", "986") +
    (valor ? campo("54", valor) : "") + campo("58", "BR") + campo("59", limpo(nome, 25) || "LOJA") + campo("60", limpo(cidade, 15) || "BRASIL") + campo("62", campo("05", "***")) + "6304";
  return corpo + crc16(corpo);
}

// ---------- recibo (CPF e WhatsApp opcionais; nada disso é guardado)
export function cpfValido(texto: string): string | null {
  const d = texto.replace(/\D/g, "");
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return null;
  const dv = (n: number) => {
    let soma = 0;
    for (let i = 0; i < n; i++) soma += Number(d[i]) * (n + 1 - i);
    const r = (soma * 10) % 11;
    return r === 10 ? 0 : r;
  };
  return dv(9) === Number(d[9]) && dv(10) === Number(d[10]) ? d : null;
}

export function telefoneParaWhatsApp(texto: string): string | null {
  let d = texto.replace(/\D/g, "");
  if (d.length >= 12 && d.length <= 13 && d.startsWith("55")) d = d.slice(2);
  if (d.length < 10 || d.length > 11 || Number(d.slice(0, 2)) < 11 || (d.length === 11 && d[2] !== "9")) return null;
  return `55${d}`;
}

export function textoDoRecibo(loja: string, numero: string, data: string, itens: Linha[], forma: string, cpf: string | null, dinheiro: (c: number) => string): string {
  const cpfBonito = cpf ? `${cpf.slice(0, 3)}.${cpf.slice(3, 6)}.${cpf.slice(6, 9)}-${cpf.slice(9)}` : "";
  return `*${loja || "Recibo"}*\nCompra nº ${numero} · ${data}\n\n` +
    itens.map((i) => `${i.quantidade}x ${i.produto.nome} — ${dinheiro(i.quantidade * i.preco)}\n`).join("") +
    `\n*Total: ${dinheiro(totalDe(itens))}* · ${forma}\n` + (cpf ? `CPF na nota: ${cpfBonito}\n` : "") +
    "\nDocumento sem valor fiscal.";
}

export const linkWhatsApp = (telefone55: string | null, texto: string) => `https://wa.me/${telefone55 ?? ""}?text=${encodeURIComponent(texto)}`;
