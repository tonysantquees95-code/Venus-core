import { useEffect, useMemo, useRef, useState } from "react";
import { botaoPrimario, botaoSuave, campo } from "../ajustes/Controles";
import { usePersistido } from "../hooks/usePersistido";
import { Qr } from "./Divulgacao";
import { SemConta, Situacao, useDaLoja, useLeitura } from "./daLoja";
import { useEmpresa } from "./EmpresaProvider";
import { useLojas } from "./LojasProvider";
import { SeletorDeLoja } from "./MinhasLojas";
import { centavosDe, dinheiro } from "./lojaAdmin";
import { chavePix, cpfValido, faltando, filtrar, lerEtiqueta, linhas, linkWhatsApp, pixCopiaECola, precoNoPix, regrasDoCaixa, somar, telefoneParaWhatsApp, textoDoRecibo, totalDe, type Carrinho, type Linha, type ProdutoDoCaixa } from "./caixa";

type Etapa = "produtos" | "pagamento" | "recibo";
type Forma = "Pix" | "Dinheiro" | "Cartão";
interface Concluida { numero: string; itens: Linha[]; forma: string; total: number; quando: string; vyntenial: boolean }

const bloco = "rounded-3xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-xl";
const redondo = "grid size-11 shrink-0 place-items-center rounded-full border border-white/15 bg-white/10 text-lg active:scale-95";

/** O Caixa em tela cheia, nas mesmas etapas do celular: produtos → pagamento → recibo. Sem cartão por aproximação e sem caderninho. */
export function TelaCaixa({ aoSair, aoGerenciarLojas }: { aoSair: () => void; aoGerenciarLojas: () => void }) {
  const { abertaId } = useLojas();
  // trocar de loja começa uma venda nova: o carrinho de uma loja nunca passa para a outra
  return <Balcao key={abertaId} aoSair={aoSair} aoGerenciarLojas={aoGerenciarLojas} />;
}

function Balcao({ aoSair, aoGerenciarLojas }: { aoSair: () => void; aoGerenciarLojas: () => void }) {
  const l = useDaLoja();
  const { empresa } = useEmpresa();
  const { dados, erro, carregar } = useLeitura<{ produtos: ProdutoDoCaixa[] }>("/loja/caixa/produtos");
  const produtos = dados?.produtos ?? [];
  const regras = useMemo(() => regrasDoCaixa(empresa.regras), [empresa.regras]);
  const [etapa, setEtapa] = useState<Etapa>("produtos");
  const [carrinho, setCarrinho] = useState<Carrinho>({});
  const [busca, setBusca] = useState("");
  const [forma, setForma] = useState<Forma | null>(null);
  const [concluida, setConcluida] = useState<Concluida | null>(null);
  const [saindo, setSaindo] = useState(false);
  const idDaVenda = useRef("");

  const cheias = linhas(carrinho, produtos);
  const itens = forma === "Pix" ? linhas(carrinho, produtos, (p) => precoNoPix(p, regras)) : cheias;
  const total = totalDe(itens);
  const unidades = cheias.reduce((s, i) => s + i.quantidade, 0);
  const sem = faltando(cheias);

  // a tela não apaga enquanto o caixa está aberto (onde o navegador permite)
  useEffect(() => {
    let trava: { release: () => Promise<void> } | null = null;
    let fechado = false;
    const pedir = () => (navigator as any).wakeLock?.request("screen").then((t: any) => { if (fechado) void t.release(); else trava = t; }).catch(() => {});
    const aoVoltar = () => document.visibilityState === "visible" && pedir();
    void pedir();
    document.addEventListener("visibilitychange", aoVoltar);
    return () => { fechado = true; document.removeEventListener("visibilitychange", aoVoltar); void trava?.release(); };
  }, []);

  const mexer = (sku: string, n: number) => { idDaVenda.current = ""; setCarrinho((c) => somar(c, sku, n)); };
  const novaVenda = () => { idDaVenda.current = ""; setCarrinho({}); setBusca(""); setForma(null); setConcluida(null); setEtapa("produtos"); void carregar(); };
  const sair = () => (unidades && etapa !== "recibo" && !saindo ? setSaindo(true) : aoSair());

  const confirmar = (comoRegistrar: string) => l.fazer(async () => {
    idDaVenda.current ||= crypto.randomUUID(); // se a internet cair, tentar de novo não registra duas vezes
    const r = await l.pedir<{ numero: string; totalCentavos: number; vyntenial: boolean }>("POST", "/loja/caixa/venda", {
      id: idDaVenda.current, forma: comoRegistrar, itens: itens.map((i) => ({ sku: i.produto.sku, quantidade: i.quantidade, precoCentavos: i.preco }))
    }).catch((e) => { void carregar(); throw e; }); // preço ou produto pode ter mudado: lê de novo
    setConcluida({ numero: r.numero, itens, forma: comoRegistrar, total: r.totalCentavos, quando: new Date().toLocaleDateString("pt-BR"), vyntenial: r.vyntenial });
    setEtapa("recibo");
  });

  const titulo = etapa === "produtos" ? "Produtos" : etapa === "pagamento" ? "Pagamento" : "Recibo";
  const voltar = etapa === "pagamento" ? () => { setForma(null); l.setAviso(""); setEtapa("produtos"); } : null;

  return (
    <div role="dialog" aria-modal="true" aria-label="Caixa" className="fixed inset-0 z-20 flex flex-col bg-fundo pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <header className="flex shrink-0 items-center gap-2 border-b border-borda bg-painel px-3 py-2">
        {voltar && <button type="button" className={botaoSuave} onClick={voltar}>‹ Voltar</button>}
        <h2 className="min-w-0 flex-1 truncate text-sm font-semibold uppercase tracking-widest"><span className="hidden sm:inline">Caixa · </span>{titulo}</h2>
        <button type="button" className={botaoSuave} onClick={sair}>Sair do caixa</button>
      </header>
      {saindo && (
        <div role="alertdialog" aria-label="Sair do caixa" className="flex shrink-0 flex-wrap items-center gap-2 border-b border-borda bg-painel px-4 py-3 text-sm">
          <span className="flex-1">Tem uma venda em andamento. Se sair, ela é descartada.</span>
          <button type="button" className={botaoPrimario} onClick={aoSair}>Sair</button>
          <button type="button" className={botaoSuave} onClick={() => setSaindo(false)}>Continuar vendendo</button>
        </div>
      )}

      <main className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-5xl space-y-4 p-4">
          {!l.logado ? <SemConta titulo="Caixa" /> : etapa === "produtos" ? (
            <>
              <SeletorDeLoja aoGerenciar={aoGerenciarLojas} />
              <form onSubmit={(e) => { e.preventDefault(); const p = lerEtiqueta(busca, produtos); if (p) { mexer(p.sku, 1); setBusca(""); } }}>
                <input className={campo} value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar produto ou ler etiqueta com o leitor" aria-label="Buscar produto" />
              </form>
              <Situacao erro={erro} carregando={!dados} aoTentar={() => void carregar()} />
              {dados && !produtos.length && <p className="text-sm text-suave">Nenhum produto com preço por aqui. Conecte um canal em Minha loja › Canais de venda, ou envie o catálogo pelo app do celular (Vitrine e catálogo).</p>}
              {!!produtos.length && !filtrar(produtos, busca).length && <p className="text-sm text-suave">Nenhum produto com esse nome.</p>}
              <ul className="grid gap-2 md:grid-cols-2">
                {filtrar(produtos, busca).slice(0, 200).map((p) => {
                  const q = carrinho[p.sku] ?? 0;
                  return (
                    <li key={p.sku} className={`flex items-center gap-2 rounded-2xl border p-3 ${q ? "border-venus bg-venus/15" : "border-white/10 bg-white/[0.06]"}`}>
                      <button type="button" className="min-w-0 flex-1 text-left" onClick={() => mexer(p.sku, 1)}>
                        <span className="line-clamp-2 block text-sm">{p.nome}</span>
                        <span className="text-xs text-suave">{dinheiro(p.preco)}{p.estoque != null && (p.estoque > 0 ? ` · ${p.estoque} un.` : " · sem estoque")}</span>
                      </button>
                      {q ? (
                        <>
                          <button type="button" className={redondo} aria-label={`Tirar um ${p.nome}`} onClick={() => mexer(p.sku, -1)}>−</button>
                          <span className="min-w-6 text-center font-semibold">{q}</span>
                          <button type="button" className={redondo} aria-label={`Pôr mais um ${p.nome}`} onClick={() => mexer(p.sku, 1)}>+</button>
                        </>
                      ) : <button type="button" className={botaoSuave} onClick={() => mexer(p.sku, 1)}>Adicionar</button>}
                    </li>
                  );
                })}
              </ul>
            </>
          ) : etapa === "pagamento" ? (
            <>
              <section className={bloco}>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-widest text-venus">Resumo da compra · confira</h3>
                <ul className="divide-y divide-white/10">
                  {itens.map((i) => <li key={i.produto.sku} className="flex justify-between gap-3 py-2 text-sm"><span>{i.quantidade} × {i.produto.nome}</span><b className="whitespace-nowrap">{dinheiro(i.quantidade * i.preco)}</b></li>)}
                </ul>
                <p className="mt-3 flex items-baseline justify-between"><span className="text-sm text-venus">TOTAL</span><b className="text-2xl">{dinheiro(total)}</b></p>
                {!!sem.length && <p className="mt-2 text-sm text-amber-300">Atenção: sem estoque suficiente de {sem.join(", ")}. A venda vai deixar o estoque zerado.</p>}
              </section>
              <div className="grid gap-2 sm:grid-cols-3" role="group" aria-label="Forma de pagamento">
                {(["Pix", "Dinheiro", "Cartão"] as Forma[]).filter((f) => (f === "Pix" ? regras.aceitaPix : f === "Cartão" ? regras.aceitaCartao : true)).map((f) => (
                  <button key={f} type="button" aria-pressed={forma === f} disabled={l.ocupado} className={forma === f ? botaoPrimario : botaoSuave} onClick={() => { l.setAviso(""); setForma(f); }}>
                    {forma === f ? "✓ " : ""}{f}{f === "Pix" && regras.descontoPix ? ` (${regras.descontoPix}% de desconto)` : ""}
                  </button>
                ))}
              </div>
              {forma === "Pix" && <Pix total={total} ocupado={l.ocupado} aoReceber={() => void confirmar("Pix")} />}
              {forma === "Dinheiro" && <Dinheiro total={total} ocupado={l.ocupado} aoReceber={() => void confirmar("Dinheiro")} />}
              {forma === "Cartão" && (
                <section className={bloco}>
                  <p className="text-sm text-suave">Passe {dinheiro(total)} na sua maquininha. Depois de aprovado, registre aqui.</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" className={botaoPrimario} disabled={l.ocupado} onClick={() => void confirmar("Cartão de crédito")}>Aprovado no crédito</button>
                    <button type="button" className={botaoPrimario} disabled={l.ocupado} onClick={() => void confirmar("Cartão de débito")}>Aprovado no débito</button>
                  </div>
                </section>
              )}
              {l.aviso && <p role="alert" className="text-sm text-rose-300">{l.aviso}</p>}
              <p className="text-xs text-suave">A venda só é registrada e o estoque só baixa quando você confirma o recebimento. Caderninho e cartão por aproximação ficam no app do celular.</p>
              {itens.some((i) => i.produto.origem === "app") && <p className="text-xs text-amber-300">Produtos enviados pelo celular: a baixa vale na vitrine, mas o estoque guardado no celular não muda. Acerte lá também.</p>}
            </>
          ) : concluida && <Recibo c={concluida} loja={empresa.loja} aoNova={novaVenda} />}
        </div>
      </main>

      {l.logado && etapa === "produtos" && (
        <footer className="shrink-0 border-t border-borda bg-painel p-3">
          <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-3">
            <div className="min-w-32 flex-1 whitespace-nowrap">
              <p className="text-xs text-suave">{unidades ? `${unidades} item(ns)` : "Nenhum produto ainda"}</p>
              <p className="text-xl font-semibold">{dinheiro(totalDe(cheias))}</p>
              {!!sem.length && <p className="truncate text-xs text-amber-300">Sem estoque suficiente: {sem.join(", ")}</p>}
            </div>
            {!!unidades && <button type="button" className={botaoSuave} onClick={() => setCarrinho({})}>Limpar</button>}
            <button type="button" className={botaoPrimario} disabled={!unidades} onClick={() => { setSaindo(false); setForma(null); setEtapa("pagamento"); }}>Finalizar venda</button>
          </div>
        </footer>
      )}
    </div>
  );
}

function Pix({ total, ocupado, aoReceber }: { total: number; ocupado: boolean; aoReceber: () => void }) {
  const { empresa } = useEmpresa();
  const { sufixo } = useLojas();
  const [chave, setChave] = usePersistido<string>(`venus:pix-chave${sufixo}`, "");
  const [digitada, setDigitada] = useState(chave);
  const [copiado, setCopiado] = useState(false);
  const codigo = chavePix(chave) ? pixCopiaECola(chave, empresa.loja, empresa.cidade, total) : "";
  return (
    <section className={`${bloco} text-center`}>
      {codigo ? (
        <>
          <div className="inline-block rounded-2xl bg-white p-3"><Qr texto={codigo} tamanho={220} /></div>
          <p className="mt-2 text-lg font-semibold">{dinheiro(total)}</p>
          <p className="text-xs text-suave">Confira no seu banco se o dinheiro caiu antes de confirmar.</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <button type="button" className={botaoPrimario} disabled={ocupado} onClick={aoReceber}>Recebi o Pix</button>
            <button type="button" className={botaoSuave} onClick={() => void navigator.clipboard.writeText(codigo).then(() => setCopiado(true))}>{copiado ? "Copiado" : "Copiar Pix copia e cola"}</button>
            <button type="button" className={botaoSuave} onClick={() => { setChave(""); setCopiado(false); }}>Trocar chave</button>
          </div>
        </>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); setChave(digitada.trim()); }}>
          <p className="mb-2 text-sm text-suave">Chave Pix da loja (fica guardada só neste aparelho).</p>
          <input className={campo} value={digitada} onChange={(e) => setDigitada(e.target.value)} placeholder="CPF, CNPJ, celular, e-mail ou chave aleatória" aria-label="Chave Pix da loja" />
          {digitada && !chavePix(digitada) && <p className="mt-2 text-sm text-amber-300">Essa chave não parece certa.</p>}
          <button className={`${botaoPrimario} mt-3`} disabled={!chavePix(digitada)}>Gerar QR Code</button>
        </form>
      )}
    </section>
  );
}

function Dinheiro({ total, ocupado, aoReceber }: { total: number; ocupado: boolean; aoReceber: () => void }) {
  const [texto, setTexto] = useState("");
  const recebido = centavosDe(texto);
  const troco = recebido != null && recebido >= total ? recebido - total : null;
  return (
    <section className={bloco}>
      <label className="block text-sm text-suave">Valor que o cliente entregou
        <input className={`${campo} mt-1 text-2xl`} inputMode="decimal" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="0,00" />
      </label>
      <p className="mt-2 text-lg" role="status">{troco != null ? <>Troco: <b>{dinheiro(troco)}</b></> : texto ? "Ainda não cobre o total." : ""}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={botaoPrimario} disabled={ocupado || troco == null} onClick={aoReceber}>Confirmar recebimento</button>
        <button type="button" className={botaoSuave} disabled={ocupado} onClick={aoReceber}>Valor exato</button>
      </div>
    </section>
  );
}

function Recibo({ c, loja, aoNova }: { c: Concluida; loja: string; aoNova: () => void }) {
  const [fone, setFone] = useState("");
  const [cpf, setCpf] = useState(""); // só vive nesta tela: vai no texto do WhatsApp e some
  const telefone = telefoneParaWhatsApp(fone);
  const documento = cpfValido(cpf);
  const invalido = (!!fone && !telefone) || (!!cpf && !documento);
  return (
    <section className={`${bloco} space-y-3`}>
      <h3 className="text-lg font-semibold">Venda {c.numero} registrada</h3>
      <p className="text-2xl font-semibold">{dinheiro(c.total)} <span className="text-sm font-normal text-suave">{c.forma}</span></p>
      <p className="text-sm text-suave">{c.vyntenial ? "O estoque baixou e a venda foi para o Vyntenial." : "O estoque baixou. A venda não foi enviada ao Vyntenial."}</p>
      <input className={campo} inputMode="tel" value={fone} onChange={(e) => setFone(e.target.value)} placeholder="WhatsApp do cliente (opcional)" aria-label="WhatsApp do cliente" />
      <input className={campo} inputMode="numeric" value={cpf} onChange={(e) => setCpf(e.target.value)} placeholder="CPF na nota (opcional)" aria-label="CPF na nota" />
      {invalido && <p className="text-sm text-amber-300">Confira o número digitado.</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={botaoSuave} disabled={invalido} onClick={() => window.open(linkWhatsApp(telefone, textoDoRecibo(loja, c.numero, c.quando, c.itens, c.forma, documento, dinheiro)), "_blank", "noopener")}>Enviar recibo no WhatsApp</button>
        <button type="button" className={botaoPrimario} onClick={aoNova}>Nova venda</button>
      </div>
    </section>
  );
}
