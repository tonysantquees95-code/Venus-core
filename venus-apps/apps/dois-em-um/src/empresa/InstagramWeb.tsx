import { useState } from "react";
import { botaoPrimario, botaoSuave, campo, Cartao } from "../ajustes/Controles";
import { BotaoDeApagar, SemConta, Situacao, useDaLoja, useLeitura } from "./daLoja";
import { Titulo } from "./Divulgacao";
import { dataDoCampo, erroDaConexao, imagemServe, nomeDoStatus, quando, type Post } from "./regrasDaLoja";

type Destinos = { destinos: { tipo: string; conectado: boolean }[] };
const conectadoAoInstagram = (d: Destinos | null) => !!d?.destinos.find((x) => x.tipo === "instagram")?.conectado;
const irPara = (alvo: string) => window.dispatchEvent(new CustomEvent("venus:abrir", { detail: { tela: "empresa", alvo } }));

function CartaoDoPost({ post, conectado, l, aoMudar }: { post: Post; conectado: boolean; l: ReturnType<typeof useDaLoja>; aoMudar: () => Promise<void> }) {
  const [legenda, setLegenda] = useState(post.legenda);
  const [imagem, setImagem] = useState(post.imagem ?? "");
  const [hora, setHora] = useState("");
  const feito = post.status === "publicado" || post.status === "publicando";
  const salvar = () => l.pedir("POST", `/marketing/fila/${post.id}/editar`, { legenda, canal: "instagram", ...(imagemServe(imagem) ? { imagem: imagem.trim() } : {}) });
  const titulo = `${post.produto_nome || "Post"} · ${nomeDoStatus(post.status)}`;
  return (
    <Cartao id={`fila-${post.id}`} titulo={titulo} descricao={post.agendado_para ? `Para ${quando(post.agendado_para)}` : undefined}>
      {imagemServe(imagem) && <img src={imagem} alt="" className="mb-2 h-32 w-32 rounded-xl object-cover" />}
      <textarea className={`${campo} min-h-24 text-sm`} maxLength={600} disabled={feito} aria-label="Legenda" value={legenda} onChange={(e) => setLegenda(e.target.value)} />
      {post.hashtags.length > 0 && <p className="mt-1 text-xs text-venus">{post.hashtags.map((h) => `#${h.replace(/^#/, "")}`).join(" ")}</p>}
      {post.erro && <p className="mt-2 text-xs text-amber-300">{post.erro}</p>}
      {!feito && (
        <>
          <input className={`${campo} mt-2 text-sm`} type="url" placeholder="Endereço https da foto" aria-label="Endereço da foto" value={imagem} onChange={(e) => setImagem(e.target.value)} />
          <input className={`${campo} mt-2 text-sm`} type="datetime-local" aria-label="Dia e hora para publicar" value={hora} onChange={(e) => setHora(e.target.value)} />
        </>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {!feito && (
          <>
            <button className={botaoPrimario} disabled={l.ocupado || !conectado} onClick={() => void l.fazer(async () => {
              const ms = dataDoCampo(hora);
              if (!ms) throw new Error("Escolha um dia e hora no futuro.");
              if (!imagemServe(imagem)) throw new Error("O Instagram precisa de uma foto com endereço https.");
              await salvar();
              await l.pedir("POST", `/marketing/fila/${post.id}/agendar`, { agendarPara: ms });
              await aoMudar();
              return `Programado para ${quando(ms)}.`;
            })}>Programar</button>
            <button className={botaoSuave} disabled={l.ocupado || !conectado} onClick={() => void l.fazer(async () => {
              if (!imagemServe(imagem)) throw new Error("O Instagram precisa de uma foto com endereço https.");
              await salvar();
              const r = await l.pedir<{ ok: boolean; erro?: string }>("POST", `/marketing/fila/${post.id}/publicar`, {});
              await aoMudar();
              return r.ok ? "Publicado no Instagram." : `Não saiu: ${r.erro}`;
            })}>Publicar agora</button>
            <button className={botaoSuave} disabled={l.ocupado} onClick={() => void l.fazer(async () => { await salvar(); await aoMudar(); return "Salvo."; })}>Salvar texto</button>
            {post.status === "agendado" && <button className={botaoSuave} disabled={l.ocupado} onClick={() => void l.fazer(async () => { await l.pedir("POST", `/marketing/fila/${post.id}/agendar`, { agendarPara: null }); await aoMudar(); return "Programação cancelada."; })}>Cancelar horário</button>}
          </>
        )}
        <button className={botaoSuave} onClick={() => void l.fazer(async () => { await navigator.clipboard.writeText(legenda); return "Legenda copiada."; })}>Copiar legenda</button>
        <BotaoDeApagar rotulo="Apagar" desabilitado={l.ocupado || post.status === "publicando"} aoConfirmar={() => void l.fazer(async () => { await l.pedir("DELETE", `/marketing/fila/${post.id}`); await aoMudar(); return "Apagado."; })} />
      </div>
    </Cartao>
  );
}

export function PostsNoInstagram() {
  const l = useDaLoja();
  const fila = useLeitura<{ fila: (Post)[] }>("/marketing/fila");
  const destinos = useLeitura<Destinos>("/marketing/destinos");
  if (!l.logado) return <SemConta titulo="Posts no Instagram" />;
  const conectado = conectadoAoInstagram(destinos.dados);
  return (
    <>
      <Titulo titulo="Posts no Instagram" descricao="Posts do feed com os produtos dos canais conectados: ajuste o texto e publique agora ou na hora marcada. Story continua no celular." />
      {destinos.dados && !conectado && (
        <p className="mb-3 text-sm text-amber-300">O Instagram ainda não está ligado na web. <button className="underline" onClick={() => irPara("conta")}>Conectar</button></p>
      )}
      <div className="mb-4 flex flex-wrap gap-2">
        <button className={botaoPrimario} disabled={l.ocupado} onClick={() => void l.fazer(async () => {
          const r = await l.pedir<{ criados: number[] }>("POST", "/marketing/sugestoes", { quantidade: 5 });
          await fila.carregar();
          return r.criados.length ? `${r.criados.length} sugestões criadas.` : "Sem produtos novos para sugerir. Confira os Canais de venda.";
        })}>{l.ocupado ? "Aguarde…" : "Criar sugestões"}</button>
        <button className={botaoSuave} onClick={() => void fila.carregar()}>Atualizar</button>
      </div>
      {l.aviso && <p role="status" className="mb-3 text-sm text-suave">{l.aviso}</p>}
      <Situacao erro={fila.erro} carregando={!fila.dados} aoTentar={() => void fila.carregar()} />
      {fila.dados && !fila.dados.fila.length && <p className="text-sm text-suave">Nenhum post na fila.</p>}
      <div className="grid gap-3 xl:grid-cols-2">
        {fila.dados?.fila.map((p) => <CartaoDoPost key={`${l.abertaId}-${p.id}`} post={p} conectado={conectado} l={l} aoMudar={fila.carregar} />)}
      </div>
    </>
  );
}

export function InstagramDaLoja() {
  const l = useDaLoja();
  const { dados, erro, carregar } = useLeitura<Destinos>("/marketing/destinos");
  const [id, setId] = useState("");
  const [token, setToken] = useState("");
  if (!l.logado) return <SemConta titulo="Instagram da loja" />;
  const conectado = conectadoAoInstagram(dados);
  return (
    <>
      <Titulo titulo="Instagram da loja" descricao="A ligação feita aqui serve para publicar pela web e pelo computador. Ela é separada da ligação do celular." />
      <Situacao erro={erro} carregando={!dados} aoTentar={() => void carregar()} />
      {dados && (
        <Cartao id="insta-conta" titulo={conectado ? "Conectado ✓" : "Conectar"} descricao="Use o ID da conta comercial e o token de acesso da Meta. O token vai direto para o servidor, é guardado cifrado e não fica neste aparelho.">
          <form className="grid max-w-xl gap-2" onSubmit={(e) => { e.preventDefault(); void l.fazer(async () => {
            const falta = erroDaConexao(id, token);
            if (falta) throw new Error(falta);
            await l.pedir("PUT", "/marketing/destinos/instagram", { igUserId: id.trim(), token: token.trim() });
            setId(""); setToken(""); await carregar();
            return "Instagram salvo. O primeiro post confirma se o token está certo.";
          }); }}>
            <input className={campo} inputMode="numeric" autoComplete="off" placeholder="ID da conta do Instagram (só números)" aria-label="ID da conta do Instagram" value={id} onChange={(e) => setId(e.target.value)} />
            <input className={campo} type="password" autoComplete="off" placeholder="Token de acesso" aria-label="Token de acesso" value={token} onChange={(e) => setToken(e.target.value)} />
            <button className={`${botaoPrimario} justify-self-start`} disabled={l.ocupado}>{conectado ? "Trocar conexão" : "Conectar"}</button>
          </form>
          <div className="mt-3 flex flex-wrap gap-2">
            <a className={botaoSuave} href="https://business.facebook.com/latest/home" target="_blank" rel="noreferrer noopener">Meta Business Suite ↗</a>
            {conectado && <BotaoDeApagar rotulo="Desconectar" desabilitado={l.ocupado} aoConfirmar={() => void l.fazer(async () => { await l.pedir("DELETE", "/marketing/destinos/instagram"); await carregar(); return "Instagram desconectado da web."; })} />}
          </div>
        </Cartao>
      )}
      {l.aviso && <p role="status" className="mt-4 text-sm text-suave">{l.aviso}</p>}
    </>
  );
}
