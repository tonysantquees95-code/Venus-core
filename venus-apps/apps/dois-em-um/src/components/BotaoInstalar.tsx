import { useEffect, useState } from "react";
import { botaoPrimario } from "../ajustes/Controles";
import { noDesktop } from "../desktop/ponte";

type Convite = Event & { prompt: () => Promise<void> };

// o navegador oferece o atalho uma vez, às vezes antes de a conversa aparecer (ex.: ainda no login): guarda aqui
let convite: Convite | null = null;
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); convite = e as Convite; });
  window.addEventListener("appinstalled", () => { convite = null; });
}

const jaInstalada = () => (navigator as { standalone?: boolean }).standalone === true || matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: minimal-ui)").matches;

/** "Instalar", no alto à direita (padrão dos apps web da suíte): cria o atalho na tela inicial. */
export function BotaoInstalar() {
  const [instalada, setInstalada] = useState(() => noDesktop() || jaInstalada());
  const [ajuda, setAjuda] = useState(false);
  useEffect(() => {
    const pronto = () => setInstalada(true);
    window.addEventListener("appinstalled", pronto);
    return () => window.removeEventListener("appinstalled", pronto);
  }, []);
  if (instalada) return null;

  async function instalar() {
    if (!convite) return setAjuda(true);
    const c = convite;
    convite = null;
    await c.prompt();
  }
  const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent);
  return (
    <>
      <button type="button" onClick={() => void instalar()} className="min-h-11 shrink-0 rounded-full border border-venus px-3 text-sm font-semibold text-venus active:scale-95">
        Instalar
      </button>
      {ajuda && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-3 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true" aria-label="Instalar na tela inicial">
          <div className="w-full max-w-sm rounded-3xl border border-white/15 bg-painel p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl">
            <h2 className="text-lg font-semibold">Instalar na tela inicial</h2>
            <p className="mt-2 text-sm text-suave">
              {iphone
                ? "No Safari, toque em Compartilhar (o quadrado com a seta) e depois em Adicionar à Tela de Início."
                : "No navegador, abra o menu ⋮ e toque em Instalar app ou Adicionar à tela inicial."}
            </p>
            <button type="button" className={`${botaoPrimario} mt-4 w-full`} onClick={() => setAjuda(false)}>Entendi</button>
          </div>
        </div>
      )}
    </>
  );
}
