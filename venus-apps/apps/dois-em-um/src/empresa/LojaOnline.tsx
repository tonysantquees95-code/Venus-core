import { useState } from "react";
import { botaoPrimario, botaoSuave, campo, Cartao } from "../ajustes/Controles";
import { BotaoDeApagar, SemConta, Situacao, useDaLoja, useLeitura } from "./daLoja";
import { Qr, Titulo } from "./Divulgacao";
import { linhasDaAuditoria, MAXIMO_DE_CANAIS, nomeDoMovimento, quando, type Auditoria, type Canal, type LinkCurto, type Movimento } from "./regrasDaLoja";
import { useVitrine } from "./vitrineWeb";

const abrirFora = (url: string) => window.open(url, "_blank", "noopener");
const Aviso = ({ texto }: { texto: string }) => (texto ? <p role="status" className="mt-4 text-sm text-suave">{texto}</p> : null);

export function CanaisDeVenda() {
  const l = useDaLoja();
  const { dados, erro, carregar } = useLeitura<{ canais: Canal[] }>("/canais");
  const [site, setSite] = useState({ url: "", chave: "", nome: "" });
  const [taxas, setTaxas] = useState<Record<string, string>>({});
  const [movimentos, setMovimentos] = useState<Movimento[] | null>(null);
  if (!l.logado) return <SemConta titulo="Canais de venda" />;
  const canais = dados?.canais ?? [];

  const conectar = (plataforma: string) => l.fazer(async () => {
    const r = await l.pedir<{ url: string }>("GET", `/canais/oauth/${plataforma}/iniciar`);
    if (!r.url?.startsWith("https://")) throw new Error("O servidor não devolveu o endereço de autorização.");
    abrirFora(r.url);
    return "Autorize no navegador e depois toque em “Atualizar a lista”.";
  });

  return (
    <>
      <Titulo titulo="Canais de venda" descricao="Nuvemshop, Mercado Livre e site próprio (até 3) com um estoque só: vendeu em um, baixa em todos." />
      <Situacao erro={erro} carregando={!dados} aoTentar={() => void carregar()} />
      {dados && (
        <div className="space-y-4">
          {canais.map((c) => (
            <Cartao key={c.id} id={`canal-${c.id}`} titulo={`${c.nome} · ${c.conta}`} descricao={`Última sincronização: ${quando(c.ultimoSync)}. ${c.status === "ok" ? "Funcionando." : `Atenção: ${c.status}`}`}>
              <div className="flex flex-wrap items-center gap-2">
                <button className={botaoPrimario} disabled={l.ocupado} onClick={() => void l.fazer(async () => {
                  const r = await l.pedir<{ produtos?: { total?: number; divergentes?: number }; pedidos?: { total?: number } }>("POST", `/canais/${c.id}/sincronizar`, {});
                  await carregar();
                  return `Pronto: ${r.produtos?.total ?? 0} produtos, ${r.pedidos?.total ?? 0} pedidos, ${r.produtos?.divergentes ?? 0} com saldo diferente entre canais.`;
                })}>Sincronizar agora</button>
                <input className={`${campo} max-w-32`} inputMode="decimal" placeholder="Taxa %" aria-label={`Taxa da plataforma ${c.nome}`} value={taxas[c.id] ?? ""} onChange={(e) => setTaxas({ ...taxas, [c.id]: e.target.value })} />
                <button className={botaoSuave} disabled={l.ocupado || !taxas[c.id]} onClick={() => void l.fazer(async () => {
                  const pct = Number((taxas[c.id] ?? "").replace(",", "."));
                  if (!Number.isFinite(pct)) throw new Error("Digite um número, por exemplo 12.");
                  await l.pedir("PUT", `/bi/canais/${c.id}/taxa`, { percentual: pct });
                  return "Taxa salva. O painel usa quando a plataforma não informa a taxa real.";
                })}>Salvar taxa</button>
                <BotaoDeApagar rotulo="Desconectar" desabilitado={l.ocupado} aoConfirmar={() => void l.fazer(async () => { await l.pedir("DELETE", `/canais/${c.id}`); await carregar(); return "Canal desconectado."; })} />
              </div>
            </Cartao>
          ))}
          {canais.length >= MAXIMO_DE_CANAIS ? <p className="text-sm text-suave">Limite de 3 canais atingido. Desconecte um para conectar outro.</p> : (
            <Cartao id="canal-novo" titulo={`Conectar (${canais.length}/${MAXIMO_DE_CANAIS})`} descricao="Você autoriza no navegador; o catálogo e os pedidos entram sozinhos.">
              <div className="flex flex-wrap gap-2">
                <button className={botaoPrimario} disabled={l.ocupado} onClick={() => void conectar("nuvemshop")}>Nuvemshop</button>
                <button className={botaoPrimario} disabled={l.ocupado} onClick={() => void conectar("mercadolivre")}>Mercado Livre</button>
                <button className={botaoSuave} onClick={() => void carregar()}>Atualizar a lista</button>
              </div>
              <form className="mt-4 grid gap-2 sm:grid-cols-3" onSubmit={(e) => { e.preventDefault(); void l.fazer(async () => {
                const r = await l.pedir<{ sincronizacao?: { total?: number } }>("POST", "/canais", { plataforma: "proprio", ...site });
                setSite({ url: "", chave: "", nome: "" }); await carregar();
                return `Conectado! ${r.sincronizacao?.total ?? 0} produtos importados.`;
              }); }}>
                <input className={campo} type="url" required placeholder="https://meusite.com.br" aria-label="Endereço do site próprio" value={site.url} onChange={(e) => setSite({ ...site, url: e.target.value })} />
                <input className={campo} type="password" required autoComplete="off" placeholder="Chave de acesso" aria-label="Chave de acesso do site" value={site.chave} onChange={(e) => setSite({ ...site, chave: e.target.value })} />
                <input className={campo} placeholder="Apelido (opcional)" aria-label="Apelido do canal" value={site.nome} onChange={(e) => setSite({ ...site, nome: e.target.value })} />
                <button className={`${botaoSuave} sm:col-span-3 sm:justify-self-start`} disabled={l.ocupado}>Conectar site próprio</button>
              </form>
            </Cartao>
          )}
          <Cartao id="canal-estoque" titulo="Movimentos de estoque" descricao="Baixas por venda e reposições por cancelamento, devolução ou reembolso.">
            <button className={botaoSuave} disabled={l.ocupado} onClick={() => void l.fazer(async () => { setMovimentos((await l.pedir<{ eventos: Movimento[] }>("GET", "/estoque/eventos")).eventos); })}>Ver movimentos</button>
            {movimentos && (movimentos.length
              ? <ul className="mt-3 space-y-1 text-sm">{movimentos.slice(0, 40).map((m, i) => <li key={i}>{quando(m.criado)} · {nomeDoMovimento(m.tipo)} · {m.quantidade} un.</li>)}</ul>
              : <p className="mt-3 text-sm text-suave">Nenhum movimento ainda.</p>)}
          </Cartao>
        </div>
      )}
      <Aviso texto={l.aviso} />
    </>
  );
}

export function AuditoriaDoCatalogo() {
  const l = useDaLoja();
  const { dados, erro, carregar } = useLeitura<Auditoria>("/bi/auditoria");
  if (!l.logado) return <SemConta titulo="Auditoria do catálogo" />;
  const listas = dados ? [["Ocultos com estoque (vale mostrar)", dados.escondidos_com_estoque], ["Sem preço", dados.sem_preco], ["Sem foto", dados.sem_imagem]] as const : [];
  return (
    <>
      <Titulo titulo="Auditoria do catálogo" descricao="Produtos ocultos, sem preço, sem foto e o que mais pede atenção nos canais conectados." />
      <Situacao erro={erro} carregando={!dados} aoTentar={() => void carregar()} />
      {dados && (
        <>
          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {linhasDaAuditoria(dados.resumo).map(([nome, n]) => <div key={nome} className="rounded-2xl border border-white/10 bg-white/[0.06] p-3"><dt className="text-xs text-suave">{nome}</dt><dd className="text-2xl font-semibold">{n}</dd></div>)}
          </dl>
          <div className="mt-4 grid gap-3 xl:grid-cols-3">
            {listas.map(([titulo, itens], i) => itens.length > 0 && (
              <Cartao key={titulo} id={`aud-${i}`} titulo={titulo}><ul className="list-disc space-y-1 pl-5 text-sm">{itens.slice(0, 8).map((p) => <li key={p.id}>{p.nome}</li>)}</ul></Cartao>
            ))}
          </div>
          {!dados.resumo.total && <p className="mt-3 text-sm text-suave">Nenhum produto dos canais ainda. Conecte um canal em Canais de venda.</p>}
          <button className={`${botaoSuave} mt-4`} onClick={() => void carregar()}>Atualizar</button>
        </>
      )}
    </>
  );
}

export function LinksCurtos() {
  const l = useDaLoja();
  const { dados, erro, carregar } = useLeitura<{ links: LinkCurto[] }>("/links");
  const vitrine = useVitrine();
  const [destino, setDestino] = useState("");
  const [qr, setQr] = useState("");
  if (!l.logado) return <SemConta titulo="Links curtos" />;
  const criar = (url: string) => l.fazer(async () => { await l.pedir("POST", "/links", { destino: url }); setDestino(""); await carregar(); return "Link criado."; });
  return (
    <>
      <Titulo titulo="Links curtos" descricao="Um endereço curto para divulgar a loja ou um produto, com a contagem de cliques." />
      <form className="mb-4 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); void criar(destino); }}>
        <input className={`${campo} max-w-md flex-1`} required placeholder="https://endereço para encurtar" aria-label="Endereço para encurtar" value={destino} onChange={(e) => setDestino(e.target.value)} />
        <button className={botaoPrimario} disabled={l.ocupado}>Criar link</button>
        {vitrine.info?.url && <button type="button" className={botaoSuave} disabled={l.ocupado} onClick={() => void criar(vitrine.info!.url)}>Link da minha vitrine</button>}
      </form>
      <Situacao erro={erro} carregando={!dados} aoTentar={() => void carregar()} />
      {dados && !dados.links.length && <p className="text-sm text-suave">Você ainda não criou nenhum link.</p>}
      <div className="grid gap-3 xl:grid-cols-2">
        {dados?.links.map((k) => (
          <Cartao key={k.codigo} id={`link-${k.codigo}`} titulo={k.curto.replace(/^https:\/\//, "")} descricao={`${k.cliques} ${k.cliques === 1 ? "clique" : "cliques"}`}>
            <p className="break-all text-xs text-suave">{k.destino}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button className={botaoSuave} onClick={() => void l.fazer(async () => { await navigator.clipboard.writeText(k.curto); return "Link copiado."; })}>Copiar</button>
              <button className={botaoSuave} aria-expanded={qr === k.codigo} onClick={() => setQr(qr === k.codigo ? "" : k.codigo)}>QR Code</button>
              <BotaoDeApagar rotulo="Apagar" desabilitado={l.ocupado} aoConfirmar={() => void l.fazer(async () => { await l.pedir("DELETE", `/links/${k.codigo}`); await carregar(); return "Link apagado."; })} />
            </div>
            {qr === k.codigo && <div className="mt-3 inline-block rounded-2xl bg-white p-3"><Qr texto={k.curto} tamanho={160} /></div>}
          </Cartao>
        ))}
      </div>
      <Aviso texto={l.aviso} />
    </>
  );
}
