import { useEffect, useRef, useState, type FormEvent } from "react";
import { IconeEnviar, IconeMais, IconeMenu, IconeMicrofone } from "../../components/Icones";
import { HolographicOrb } from "../../theming";
import { useChat } from "../../hooks/useChat";
import { useConversas } from "../../sessao/ConversasProvider";
import { useVoz } from "../../voz/useVoz";
import { BotaoInstalar } from "../../components/BotaoInstalar";
import { AvatarDeConta } from "../../id/Avatar";
import { useCatalogo } from "../../empresa/CatalogoProvider";
import { AcoesDaResposta } from "./AcoesDaResposta";
import { merecemAcoes } from "../../voz/logica";

/** Cerca de 30% da altura (como no app Android); encolhe em tela baixa ou com o teclado aberto. */
function useTamanhoDoOrbe() {
  const medir = () => Math.round(Math.max(72, Math.min(260, window.innerHeight * 0.3, window.innerWidth * 0.75)));
  const [t, setT] = useState(medir);
  useEffect(() => {
    const f = () => setT(medir());
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);
  return t;
}

export function ChatPanel({ aoAbrirMenu }: { aoAbrirMenu: () => void }) {
  const { mensagens, enviando, enviar } = useChat();
  const { ativa, novaConversa } = useConversas();
  const catalogo = useCatalogo();
  const [texto, setTexto] = useState("");
  const fim = useRef<HTMLDivElement>(null);
  const tamanhoDoOrbe = useTamanhoDoOrbe();
  // falou: o que foi entendido vai direto para a Valeny AI, como no celular
  const voz = useVoz((t) => void enviar(t, true));

  const estadoOrbe = voz.estado === "gravando" ? "ouvindo" : enviando || voz.estado === "transcrevendo" ? "pensando" : "ocioso";

  useEffect(() => {
    fim.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [mensagens, enviando]);

  function aoEnviar(e: FormEvent) {
    e.preventDefault();
    void enviar(texto);
    setTexto("");
  }

  return (
    <section aria-label="Chat com a Valeny AI" className="flex min-h-0 min-w-0 flex-1 flex-col">
      <header className="flex items-center gap-2 border-b border-borda px-2 py-2.5">
        {/* padrão da suíte: a marca no canto de cima e o botão do menu logo abaixo dela */}
        <div className="flex shrink-0 flex-col items-center gap-0.5">
          {/* o logo de verdade é o próprio orbe, em movimento */}
          <HolographicOrb tamanho={40} estado={estadoOrbe} />
          <button type="button" onClick={aoAbrirMenu} aria-label="Abrir menu e histórico" className="grid size-11 place-items-center rounded-full text-suave hover:text-texto">
            <IconeMenu />
          </button>
        </div>
        <h2 className="min-w-0 flex-1 truncate text-base font-semibold">{mensagens.length === 0 ? "Nova conversa" : ativa.titulo}</h2>
        <button
          type="button"
          onClick={novaConversa}
          aria-label="Nova conversa"
          className="grid size-11 place-items-center rounded-full bg-venus text-sobre-venus shadow-md shadow-venus/30 active:scale-95"
        >
          <IconeMais />
        </button>
        <AvatarDeConta />
        <BotaoInstalar />
      </header>

      {catalogo.estado === "atualizando" && catalogo.produtos.length === 0 && (
        <p role="status" className="border-b border-borda px-4 py-1.5 text-center text-xs text-suave">Buscando os produtos e preços da loja…</p>
      )}

      {/* como no celular: o orbe fica em movimento acima da conversa */}
      <div className="flex shrink-0 justify-center overflow-hidden">
        <HolographicOrb tamanho={tamanhoDoOrbe} estado={estadoOrbe} nivelVoz={0.3} />
      </div>

      <ol className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-4" aria-live="polite">
        {mensagens.map((m) => (
          <li
            key={m.id}
            className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed
              ${m.autor === "eu" ? "self-end bg-venus text-sobre-venus" : "self-start border border-borda bg-painel/75 backdrop-blur"}`}
          >
            {m.texto}
            {m.autor === "venus" && merecemAcoes(m.texto) && <AcoesDaResposta texto={m.texto} />}
            {m.autor === "venus" && m.detalhe && <span className="mt-1 block text-[10px] leading-tight text-suave/60">{m.detalhe}</span>}
          </li>
        ))}
        {mensagens.length === 0 && (
          <li className="m-auto flex max-w-xs flex-col items-center gap-4 text-center text-suave">
            <p className="text-sm">Oi! Eu sou a Valeny AI. Esta é uma conversa nova: pergunte o que quiser ou peça para o Robô trabalhar por você.</p>
          </li>
        )}
        {enviando && <li className="self-start text-sm text-suave">Valeny AI está digitando…</li>}
        <div ref={fim} />
      </ol>

      {voz.erro && <p role="alert" className="px-4 pb-1 text-xs text-rose-400">{voz.erro}</p>}
      <form onSubmit={aoEnviar} className="flex gap-2 border-t border-borda p-3">
        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Escreva para a Valeny AI…"
          className="min-w-0 flex-1 rounded-full border border-borda bg-painel px-4 py-2.5 text-sm outline-none focus:border-venus"
        />
        <button
          type="button"
          onClick={voz.alternar}
          disabled={enviando || voz.estado === "transcrevendo"}
          aria-label={voz.estado === "gravando" ? "Parar de gravar e enviar" : "Falar com a Valeny AI"}
          aria-pressed={voz.estado === "gravando"}
          title={voz.estado === "gravando" ? "Gravando… toque para enviar" : voz.estado === "transcrevendo" ? "Entendendo o que você disse…" : "Falar com a Valeny AI"}
          className={`grid size-11 place-items-center rounded-full border border-borda transition active:scale-95 disabled:opacity-40
            ${voz.estado === "gravando" ? "animate-pulse bg-rose-500 text-white" : "bg-painel text-suave hover:text-texto"}`}
        >
          <IconeMicrofone />
        </button>
        <button
          type="submit"
          disabled={enviando || !texto.trim()}
          aria-label="Enviar"
          className="grid size-11 place-items-center rounded-full bg-venus text-sobre-venus disabled:opacity-40"
        >
          <IconeEnviar />
        </button>
      </form>
    </section>
  );
}
