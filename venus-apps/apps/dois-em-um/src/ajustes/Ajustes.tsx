import { useEffect, useMemo, useState } from "react";
import { saudeDoServidor } from "@venus/nucleo";
import { noDesktop, ponteDesktop } from "../desktop/ponte";
import { useId } from "../id/IdProvider";
import { HolographicOrb, useTema } from "../theming";
import { Cartao, Chave, botaoSuave } from "./Controles";
import { Novidades, Termos, Tour } from "../apresentacao/Apresentacao";
import { NOVIDADES, novasDesde } from "../apresentacao/dados";
import { ContaLogada, Entrar, MeusDispositivos } from "./Conta";
import { buscar, CATALOGO, CATEGORIAS, type Categoria } from "./logica";
import { usePreferencias } from "./Preferencias";
import { CartaoVoz } from "./CartaoVoz";
import { FeedbackDoApp } from "./FeedbackDoApp";
import { AprenderDoApp } from "./AprenderDoApp";
import { useConversas } from "../sessao/ConversasProvider";

function Servidor() {
  const [estado, setEstado] = useState<{ online: boolean; ms: number | null }>({ online: false, ms: null });
  useEffect(() => {
    let parar = false;
    const medir = async () => {
      const t0 = performance.now();
      try { await saudeDoServidor(); if (!parar) setEstado({ online: true, ms: Math.round(performance.now() - t0) }); }
      catch { if (!parar) setEstado({ online: false, ms: null }); }
    };
    void medir();
    const t = setInterval(medir, 15_000);
    const off = ponteDesktop()?.aoStatusDoServidor((s) => setEstado({ online: s.online, ms: s.ms }));
    return () => { parar = true; clearInterval(t); off?.(); };
  }, []);
  return (
    <p className="flex items-center gap-2 text-sm">
      <span className={`size-3 rounded-full ${estado.online ? "bg-emerald-400" : "bg-rose-400"}`} aria-hidden />
      {estado.online ? `Conectado${estado.ms !== null ? ` (${estado.ms} ms)` : ""}` : "Sem conexão com o servidor"}
    </p>
  );
}

/** Só no Windows: versão instalada, botão "Verificar atualizações" e instalação com um toque. */
function Atualizacoes() {
  const ponte = ponteDesktop();
  const [estado, setEstado] = useState<{ texto: string; nova?: string; ocupado: boolean; pct: number | null; pronta: boolean }>({ texto: "", ocupado: false, pct: null, pronta: false });
  useEffect(() => ponte?.aoProgressoDaAtualizacao(({ baixado, total, pronta }) => {
    const pct = pronta ? 100 : total > 0 ? Math.min(100, Math.round((baixado / total) * 100)) : null;
    setEstado((e) => ({ ...e, ocupado: !pronta, pronta: !!pronta, pct, texto: pronta ? "Pronta para instalar." : total > 0 ? `Baixando… ${pct}%` : "Baixando…" }));
  }), [ponte]);
  if (!ponte) return null;
  const verificar = async () => {
    setEstado({ texto: "Consultando…", ocupado: true, pct: null, pronta: false });
    const r = await ponte.verificarAtualizacao();
    setEstado(r.erro ? { texto: r.erro, ocupado: false, pct: null, pronta: false } : r.disponivel ? { texto: `Tem uma versão nova: ${r.nova}.`, nova: r.nova, ocupado: false, pct: null, pronta: false } : { texto: `A Valenial AI já está na versão mais nova (${r.atual}).`, ocupado: false, pct: null, pronta: false });
  };
  const baixar = async () => {
    setEstado((e) => ({ ...e, texto: "Baixando…", ocupado: true, pct: 0 }));
    const r = await ponte.baixarAtualizacao();
    setEstado((e) => r.ok ? (r.pronta ? { ...e, ocupado: false, pronta: true, pct: 100, texto: "Pronta para instalar." } : { ...e, ocupado: false, pct: null, texto: "Abri o download no navegador." }) : { ...e, ocupado: false, pct: null, texto: r.erro ?? "Não consegui baixar." });
  };
  const instalar = async () => {
    setEstado((e) => ({ ...e, ocupado: true, texto: "Atualizando… a Valenial AI abre de novo em instantes." }));
    const r = await ponte.instalarAtualizacao();
    if (!r.ok) setEstado((e) => ({ ...e, ocupado: false, texto: r.erro ?? "Não consegui atualizar." }));
  };
  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-300">Versão instalada: {ponte.versao}. A Valenial AI confere sozinha a cada poucas horas e pergunta antes de baixar. Depois de baixar, você escolhe a hora de instalar.</p>
      <div className="flex flex-wrap gap-2">
        <button className={botaoSuave} disabled={estado.ocupado} onClick={() => void verificar()}>Verificar atualizações</button>
        {estado.nova && !estado.pronta && <button className={botaoSuave} disabled={estado.ocupado} onClick={() => void baixar()}>Baixar {estado.nova}</button>}
        {estado.pronta && <button className={botaoSuave} disabled={estado.ocupado} onClick={() => void instalar()}>Instalar agora</button>}
      </div>
      {estado.pct !== null && (
        <div className="h-2 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={estado.pct}>
          <div className="h-full rounded-full bg-gradient-to-r from-violet-400 to-cyan-300 transition-all" style={{ width: `${estado.pct}%` }} />
        </div>
      )}
      {estado.texto && <p className="text-sm" role="status">{estado.texto}</p>}
    </div>
  );
}

/** Ajustes no formato do celular (TelaDeAjustes.kt): orbe no topo, busca, uma aba por seção e cartões de vidro. */
export function Ajustes({ aoAbrirTema, alvo }: { aoAbrirTema: () => void; alvo?: string }) {
  const [sobre, setSobre] = useState<"" | "tour" | "termos" | "novidades" | "feedback" | "aprender">("");
  const { prefs, definir } = usePreferencias();
  const { sessao } = useId();
  const { tema } = useTema();
  const { novaConversa } = useConversas();
  const [termo, setTermo] = useState("");
  const [categoria, setCategoria] = useState<Categoria>(() => CATALOGO.find((i) => i.id === alvo)?.categoria ?? "conta");
  const achados = useMemo(() => new Set(buscar(termo).map((i) => i.id)), [termo]);
  const buscando = termo.trim() !== "";
  const mostra = (id: string, cat: Categoria) => achados.has(id) && (buscando || categoria === cat);
  const algumNaCategoria = (cat: Categoria) => [...achados].some((id) => buscar(termo).find((i) => i.id === id)?.categoria === cat);

  useEffect(() => {
    const c = CATALOGO.find((i) => i.id === alvo)?.categoria;
    if (c) { setCategoria(c); setTermo(""); setTimeout(() => document.getElementById(`aj-${alvo}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 200); }
  }, [alvo]);

  // Busca: leva direto ao primeiro resultado.
  useEffect(() => {
    if (!termo.trim()) return;
    const primeiro = buscar(termo)[0];
    if (primeiro) document.getElementById(`aj-${primeiro.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [termo]);

  const Titulo = ({ cat }: { cat: Categoria }) =>
    algumNaCategoria(cat) && buscando ? <h2 className="mt-2 text-xs font-semibold uppercase tracking-widest text-suave">{CATEGORIAS.find((c) => c.id === cat)!.nome}</h2> : null;
  const nenhum = achados.size === 0;

  return (
    <section aria-label="Ajustes" className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-[linear-gradient(180deg,#0A0F24,#04050C_55%,#000)]">
      <div className="mx-auto w-full max-w-3xl px-4 pb-[calc(2.5rem+env(safe-area-inset-bottom))] pt-4 md:px-8">
        <header className="flex flex-col items-center gap-1">
          <HolographicOrb tamanho={72} />
          <h1 className="text-sm font-semibold uppercase tracking-[0.3em]">Ajustes</h1>
        </header>
        <input
          type="search"
          value={termo}
          onChange={(e) => setTermo(e.target.value)}
          placeholder="Buscar nos ajustes…"
          aria-label="Buscar nos ajustes"
          className="mt-3 w-full rounded-full border border-white/15 bg-white/[0.06] px-4 py-2.5 text-sm outline-none placeholder:text-suave focus:border-venus"
        />
        <div role="tablist" aria-label="Seções dos ajustes" className="my-3 flex flex-wrap justify-center gap-2">
          {CATEGORIAS.map((c) => {
            const ativa = !buscando && categoria === c.id;
            return (
              <button key={c.id} type="button" role="tab" aria-selected={ativa} onClick={() => { setCategoria(c.id); setTermo(""); }}
                className={`min-h-10 rounded-full border px-4 text-sm transition-colors ${ativa ? "border-venus bg-venus/20 font-semibold text-venus ring-1 ring-venus" : "border-white/15 bg-white/[0.06] text-suave hover:text-texto"}`}>
                {c.nome}
              </button>
            );
          })}
        </div>

        {nenhum && <p className="mt-10 text-center text-suave">Nada encontrado para “{termo}”. Tente outra palavra.</p>}

        <div className="space-y-3">
          <Titulo cat="conta" />
          {mostra("conta", "conta") && <Cartao id="conta" titulo="Vetorial ID" descricao="Um login só para Valenial AI, Vindexial e Vortexial em todos os aparelhos.">{sessao ? <ContaLogada /> : <Entrar />}</Cartao>}
          {mostra("licenca", "conta") && <Cartao id="licenca" titulo="Planos e pagamento" descricao="A partir de R$ 49,90 por mês, com 7 dias de teste grátis. Escolha o plano e pague no cartão (todo mês) ou no Pix/débito (30 dias) na seção Conta acima." />}

          {mostra("dispositivos", "conta") && <Cartao id="dispositivos" titulo="Meus dispositivos" descricao="Onde a sua conta está conectada agora."><MeusDispositivos /></Cartao>}
          {mostra("sobre", "conta") && (
            <Cartao id="sobre" titulo="Sobre a Valenial AI" descricao="Rever a apresentação, ler os termos, ver o que mudou e contar o que achou. A Valenial AI está em fase de testes (beta): o seu feedback nos ajuda a melhorar.">
            <div className="flex flex-wrap gap-2">
              <button type="button" className={botaoSuave} onClick={() => setSobre("aprender")}>Aprender a usar a Valenial AI</button>
              <button type="button" className={botaoSuave} onClick={() => setSobre("tour")}>Rever a apresentação</button>
              <button type="button" className={botaoSuave} onClick={() => setSobre("termos")}>Termos de uso</button>
              <button type="button" className={botaoSuave} onClick={() => setSobre("novidades")}>O que há de novo</button>
              <button type="button" className={botaoSuave} onClick={() => setSobre("feedback")}>Enviar feedback</button>
              <button type="button" className={botaoSuave} onClick={() => setSobre("feedback")}>Reportar um erro</button>
            </div>
          </Cartao>
          )}

          <Titulo cat="voz" />
          {mostra("voz", "voz") && <Cartao id="voz" titulo="Voz da Valenial AI" descricao="Escolha a voz, a velocidade e o tom, como no celular."><CartaoVoz /></Cartao>}
          {mostra("falarRespostas", "voz") && <Chave id="falarRespostas" titulo="Responder em voz alta" descricao="Lê em voz alta o que a Valenial AI responde." ligado={prefs.falarRespostas} aoMudar={(v) => definir("falarRespostas", v)} />}

          <Titulo cat="loja" />
          {mostra("cadastroLoja", "loja") && (
            <Cartao id="cadastroLoja" titulo="Cadastro guiado da loja" descricao="Não tem loja ainda, ou quer refazer? Escolha o nicho, o nome, o logo e as cores. Dá para pular o que quiser.">
              <button type="button" className={botaoSuave} onClick={() => window.dispatchEvent(new Event("venus:criar-loja"))}>Abrir o passo a passo</button>
            </Cartao>
          )}
          {mostra("canais", "loja") && <Cartao id="canais" titulo="Canais de venda" descricao="Nuvemshop, Mercado Livre e o seu site (até 3) são conectados na Central da loja do app Android, e o estoque sincroniza sozinho." />}

          {mostra("pagamentos", "loja") && (
            <Cartao id="pagamentos" titulo="Pagamentos e chaves do lojista" descricao="O que é seu e o que a Vetorial Tech já entrega.">
              <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-300">
                <li><b>Seu:</b> a chave de pagamento (Mercado Pago ou InfinitePay). Sem ela, link de cobrança, Pix e conferência automática de pagamento não funcionam. Cada lojista usa a sua, e o dinheiro cai direto na sua conta.</li>
                <li><b>Seu:</b> os dados da empresa, o nicho, as formas de pagamento aceitas e as lojas conectadas (Nuvemshop, Mercado Livre, site). Cada conta tem os seus, separados dos de outros lojistas.</li>
                <li><b>Sem site?</b> Cadastre a loja direto na Valenial AI: ela cria o catálogo e os links de cobrança para você.</li>
                <li><b>Da Vetorial Tech:</b> a inteligência artificial, a sincronização e o login unificado. Não precisa de chave de IA.</li>
                <li>Entre com qualquer e-mail, pessoal ou da empresa: ele vira o seu login Vetorial ID em todos os apps.</li>
              </ul>
            </Cartao>
          )}
          {mostra("alertasDaLoja", "loja") && <Chave id="alertasDaLoja" titulo="Alertas da loja" descricao="Pedido novo, estoque baixo e pagamentos." ligado={prefs.alertasDaLoja} aoMudar={(v) => definir("alertasDaLoja", v)} />}
          {mostra("painelDoDia", "loja") && <Chave id="painelDoDia" titulo="Painel do dia" descricao="Uma vez por dia, ao abrir a Valenial AI, aparece um resumo curto no chat: a loja e uma dica." ligado={prefs.painelDoDia} aoMudar={(v) => definir("painelDoDia", v)} />}

          <Titulo cat="aparencia" />
          {mostra("tema", "aparencia") && (
            <Cartao id="tema" titulo="Tema, cores e orbe" descricao="Mude cores, modelo do orbe e ícones. Vale para todos os seus aparelhos.">
              <div className="flex items-center gap-4">
                <HolographicOrb tamanho={96} />
                <div className="flex gap-2" aria-label="Cores atuais">
                  {[tema.cores.destaque, tema.cores.secundaria].map((c, i) => <span key={i} className="size-8 rounded-full ring-2 ring-white/30" style={{ background: `rgb(${c.r} ${c.g} ${c.b})` }} />)}
                </div>
                <button className={`${botaoSuave} ml-auto`} onClick={aoAbrirTema}>Personalizar</button>
              </div>
            </Cartao>
          )}

          <Titulo cat="memoria" />
          {mostra("conversas", "memoria") && (
            <Cartao id="conversas" titulo="Conversas" descricao="As conversas ficam salvas no menu. Comece uma nova ou procure no histórico.">
              <div className="flex flex-wrap gap-2">
                <button type="button" className={botaoSuave} onClick={novaConversa}>Nova conversa</button>
                <button type="button" className={botaoSuave} onClick={() => window.dispatchEvent(new CustomEvent("venus:abrir", { detail: { tela: "empresa", alvo: "historico" } }))}>Buscar no histórico</button>
              </div>
            </Cartao>
          )}

          <Titulo cat="sistema" />
          {mostra("notificacoes", "sistema") && <Chave id="notificacoes" titulo="Notificações" descricao="Avisos do sistema para pedidos, estoque e lembretes." ligado={prefs.notificacoes} aoMudar={(v) => {
            definir("notificacoes", v);
            if (v && !noDesktop() && typeof Notification !== "undefined" && Notification.permission === "default") void Notification.requestPermission();
          }} />}
          {mostra("iniciarComOSistema", "sistema") && noDesktop() && <Chave id="iniciarComOSistema" titulo="Iniciar com o sistema" descricao="Abre junto com o computador, escondida na bandeja. Vale só neste computador." ligado={prefs.iniciarComOSistema} aoMudar={(v) => definir("iniciarComOSistema", v)} />}

          {mostra("atualizacoes", "sistema") && noDesktop() && <Cartao id="atualizacoes" titulo="Atualizações"><Atualizacoes /></Cartao>}

          {mostra("servidor", "sistema") && <Cartao id="servidor" titulo="Diagnóstico de conexão"><Servidor /></Cartao>}

          {sobre === "tour" && <div className="fixed inset-0 z-50 flex flex-col bg-fundo"><div className="mx-auto flex min-h-0 w-full max-w-lg flex-1 flex-col px-5 pb-4 pt-6"><Tour aoTerminar={() => setSobre("")} aoFechar={() => setSobre("")} rotuloFinal="Fechar" /></div></div>}
          {sobre === "termos" && <Termos aoFechar={() => setSobre("")} />}
          {sobre === "feedback" && <FeedbackDoApp aoFechar={() => setSobre("")} />}
          {sobre === "aprender" && <AprenderDoApp aoFechar={() => setSobre("")} />}
          {sobre === "novidades" && <Novidades itens={novasDesde(0, NOVIDADES)} aoFechar={() => setSobre("")} />}
        </div>
      </div>
    </section>
  );
}
