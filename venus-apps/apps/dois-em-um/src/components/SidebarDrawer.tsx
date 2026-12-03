import { useEffect, useMemo, useRef, useState, type TouchEvent } from "react";
import { useConversas } from "../sessao/ConversasProvider";
import { agrupar } from "../sessao/logica";
import { IconeAjustes, IconeChat, IconeEmpresa, IconeLixeira, IconeMais, IconeNomeado, IconeRobo, IconeTema } from "./Icones";
import { useId } from "../id/IdProvider";
import { Foto } from "../id/Avatar";
import { textoDaAssinatura } from "../id/perfil";
import { HolographicOrb } from "../theming";
import { BarraSuite } from "./BarraSuite";
import type { Tela } from "../tipos";

interface Props {
  aberto: boolean;
  aoFechar: () => void;
  /** Chamado depois de "Nova conversa" ou de escolher uma do histórico (o App volta para o chat). */
  aoNavegar: () => void;
  /** Abre uma tela do app (Robô, Minha loja, Aparência, Ajustes) e fecha a gaveta. */
  aoIr: (t: Tela) => void;
  roboLigado: boolean;
}

/** Menu lateral em gaveta: botão "Nova conversa" em destaque + histórico salvo. */
export function SidebarDrawer({ aberto, aoFechar, aoNavegar, aoIr, roboLigado }: Props) {
  const { sessao, conta } = useId();
  const irPara = (tela: "empresa" | "ajustes", alvo: string) => { window.dispatchEvent(new CustomEvent("venus:abrir", { detail: { tela, alvo } })); aoFechar(); };
  const { ativa, historico, novaConversa, abrir, excluir, apagarHistorico } = useConversas();
  const [confirmar, setConfirmar] = useState<string | null>(null); // id, ou "tudo"
  const gaveta = useRef<HTMLElement>(null);
  const toqueX = useRef<number | null>(null);
  const grupos = useMemo(() => agrupar(historico), [historico]);

  // Esc fecha; foco entra na gaveta ao abrir e volta ao botão de origem ao fechar; fundo não rola.
  useEffect(() => {
    if (!aberto) {
      setConfirmar(null);
      return;
    }
    const origem = document.activeElement as HTMLElement | null;
    const rolagem = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    gaveta.current?.querySelector<HTMLButtonElement>(".atalho")?.focus();
    const aoTeclar = (e: KeyboardEvent) => e.key === "Escape" && aoFechar();
    document.addEventListener("keydown", aoTeclar);
    return () => {
      document.removeEventListener("keydown", aoTeclar);
      document.body.style.overflow = rolagem;
      origem?.focus?.();
    };
  }, [aberto, aoFechar]);

  const iniciar = () => {
    novaConversa();
    aoNavegar();
  };
  const escolher = (id: string) => {
    abrir(id);
    aoNavegar();
  };

  // Arrastar a gaveta para a esquerda fecha.
  const aoTocar = (e: TouchEvent) => (toqueX.current = e.touches[0]?.clientX ?? null);
  const aoSoltar = (e: TouchEvent) => {
    const fim = e.changedTouches[0]?.clientX;
    if (toqueX.current !== null && fim !== undefined && fim - toqueX.current < -60) aoFechar();
    toqueX.current = null;
  };

  return (
    <>
      <div
        onClick={aoFechar}
        aria-hidden
        className={`fixed inset-0 z-30 bg-black/45 transition-opacity duration-300 ${aberto ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <aside
        ref={gaveta}
        role="dialog"
        aria-modal="true"
        aria-label="Menu e histórico de conversas"
        aria-hidden={!aberto}
        onTouchStart={aoTocar}
        onTouchEnd={aoSoltar}
        className={`fixed inset-y-0 left-0 z-40 transition-[transform,visibility] duration-300 ease-out ${aberto ? "visible translate-x-0" : "invisible -translate-x-full"}`}
      >
        {/* menu padrão da suíte (modelo: Painel Dev); o histórico de conversas fica dentro dele */}
        <BarraSuite
          nome="Valenial AI" sub="Vetorial Tech" logo={aberto ? <HolographicOrb tamanho={44} /> : null}
          aba="chat" ir={(id) => (id === "chat" ? aoNavegar() : id === "meusite" ? irPara("empresa", "meusite") : aoIr(id as Tela))} aoFechar={aoFechar} className="barra-gaveta"
          itens={[
            { id: "chat", rotulo: "Conversa", icone: <IconeChat width={19} height={19} /> },
            { id: "robo", rotulo: "Valen Robô", icone: <IconeRobo className="size-5" /> },
            { id: "empresa", rotulo: "Minha loja", icone: <IconeEmpresa className="size-5" /> },
            { id: "caixa", rotulo: "Caixa", icone: <IconeNomeado nome="caixa" className="size-5" /> },
            { id: "meusite", rotulo: "Criar meu site", icone: <IconeNomeado nome="site" className="size-5" /> },
            { id: "tema", rotulo: "Aparência", icone: <IconeTema className="size-5" /> },
            { id: "ajustes", rotulo: "Ajustes", icone: <IconeAjustes className="size-5" /> }
          ]}
          grupos={[["Assistente", ["chat", "robo"]], ["Negócio", ["empresa", "caixa", "meusite"]], ["Sistema", ["tema", "ajustes"]]]}
          atalhos={[
            { rotulo: "Nova conversa", icone: <IconeMais width={22} height={22} />, fazer: iniciar },
            { rotulo: "Caixa", icone: <IconeNomeado nome="caixa" className="size-5" />, fazer: () => aoIr("caixa") },
            { rotulo: "Robô", icone: <IconeRobo className="size-5" />, fazer: () => aoIr("robo") },
            { rotulo: "Buscar no histórico", icone: <IconeNomeado nome="conversas" className="size-5" />, fazer: () => irPara("empresa", "historico") }
          ]}
          rodape={<>
            {sessao && (
              <button type="button" onClick={() => irPara("ajustes", "conta")} className="mb-2 flex w-full items-center gap-3 text-left">
                <Foto nome={conta?.usuario.nome ?? sessao.usuario.nome} email={sessao.usuario.email} foto={conta?.usuario.foto} tamanho={40} />
                <span className="min-w-0">
                  <span className="block truncate text-sm text-texto">{conta?.usuario.nome || sessao.usuario.nome || sessao.usuario.email}</span>
                  <span className="block truncate">{textoDaAssinatura(conta?.licenca)}</span>
                </span>
              </button>
            )}
            <div className="truncate">{roboLigado ? "Robô ligado: respondendo clientes" : "Robô desligado"}</div>
            {historico.length > 0 && (
              <div className="mt-1">
            {confirmar === "tudo" ? (
              <button type="button" onClick={() => { apagarHistorico(); setConfirmar(null); }} className="w-full rounded-xl bg-red-500/90 py-2 text-sm font-semibold text-white">
                Toque de novo para apagar tudo
              </button>
            ) : (
              <button type="button" onClick={() => setConfirmar("tudo")} className="w-full py-2 text-sm text-suave hover:text-texto">
                Apagar todo o histórico
              </button>
            )}
              </div>
            )}
          </>}
        >
          <section aria-label="Conversas salvas" className="pr-2">
          {grupos.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-suave">Suas conversas aparecem aqui.</p>
          ) : (
            grupos.map((g) => (
              <section key={g.rotulo} className="mb-3">
                <h3 className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-widest text-suave">{g.rotulo}</h3>
                <ul className="flex flex-col gap-0.5">
                  {g.itens.map((c) => {
                    const atual = c.id === ativa.id;
                    return (
                      <li key={c.id} className={`group flex items-center rounded-xl ${atual ? "bg-venus/10" : "hover:bg-white/5"}`}>
                        <button
                          type="button"
                          onClick={() => escolher(c.id)}
                          aria-current={atual ? "true" : undefined}
                          className="flex min-w-0 flex-1 items-center gap-3 px-3 py-3 text-left"
                        >
                          <IconeChat width={18} height={18} className={atual ? "text-venus" : "text-suave"} />
                          <span className="min-w-0 flex-1 truncate text-sm">{c.titulo}</span>
                        </button>
                        {confirmar === c.id ? (
                          <button
                            type="button"
                            onClick={() => { excluir(c.id); setConfirmar(null); }}
                            className="mr-2 rounded-full bg-red-500/90 px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            Apagar?
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmar(c.id)}
                            aria-label={`Apagar conversa ${c.titulo}`}
                            className="mr-1 grid size-9 place-items-center rounded-full text-suave hover:text-texto"
                          >
                            <IconeLixeira width={18} height={18} />
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))
          )}
          </section>
        </BarraSuite>
      </aside>
    </>
  );
}
