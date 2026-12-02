import { URL_API } from "@venus/nucleo";
import { botaoPrimario, botaoSuave } from "../ajustes/Controles";
import { HolographicOrb } from "../theming";
import { useId } from "./IdProvider";

const moldura = "fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-fundo p-4 [background-image:radial-gradient(800px_500px_at_20%_-10%,rgb(var(--venus-rgb)/.2),transparent),radial-gradient(700px_500px_at_100%_110%,rgb(var(--robo-rgb)/.16),transparent)]";

export type MotivoDoBloqueio = "teste_acabou" | "assinatura_vencida" | "sem_plano";
const TEXTOS: Record<MotivoDoBloqueio, [string, string]> = {
  teste_acabou: ["O seu teste grátis acabou", "Os 7 dias grátis terminaram, por isso o acesso está bloqueado. Assine para voltar a usar. Os seus dados continuam guardados."],
  assinatura_vencida: ["A sua assinatura venceu", "O prazo da assinatura terminou, por isso o acesso está bloqueado. Assine de novo para voltar a usar."],
  sem_plano: ["Escolha um plano", "Esta conta ainda não tem um plano ativo, por isso o app está bloqueado. Assine para começar."],
};

/** Sem teste nem assinatura: o aplicativo fica fechado; a assinatura é feita na página do site. */
export function TelaBloqueio({ motivo = "teste_acabou", aoSair }: { motivo?: string; aoSair?: () => void }) {
  const { sessao, sair, validarAgora } = useId();
  const qual = (Object.prototype.hasOwnProperty.call(TEXTOS, motivo) ? motivo : "teste_acabou") as MotivoDoBloqueio;
  const assinar = () => window.open(`${URL_API}/assinar.html?motivo=${qual}`, "_blank", "noopener");
  return (
    <div className={moldura}>
      <main role="alertdialog" aria-labelledby="bloq" className="w-full max-w-md space-y-5 rounded-3xl border border-white/10 bg-white/[0.06] p-6 text-center shadow-2xl backdrop-blur-xl">
        <HolographicOrb tamanho={100} />
        <h1 id="bloq" className="text-2xl font-semibold">{TEXTOS[qual][0]}</h1>
        <p className="text-sm text-suave">{TEXTOS[qual][1]}</p>
        <button className={`${botaoPrimario} w-full`} onClick={assinar}>Assinar</button>
        <button className={`${botaoSuave} w-full`} onClick={() => (sessao ? void validarAgora() : aoSair?.())}>Já assinei: entrar</button>
        <button className="text-xs text-suave underline" onClick={() => (sessao ? void sair() : aoSair?.())}>Sair</button>
      </main>
    </div>
  );
}

/** Sem selo válido (primeira abertura depois da atualização, muito tempo sem internet ou relógio mexido): valida com o servidor. */
export function TelaValidando() {
  const { estado, validarAgora, sair } = useId();
  const motivo = estado.tipo === "validar_online" ? estado.motivo : "";
  return (
    <div className={moldura}>
      <main className="w-full max-w-md space-y-5 rounded-3xl border border-white/10 bg-white/[0.06] p-6 text-center shadow-2xl backdrop-blur-xl">
        <HolographicOrb tamanho={100} />
        <h1 className="text-xl font-semibold">Confirmando a sua conta…</h1>
        <p className="text-sm text-suave">
          {motivo === "relogio" ? "A data e a hora deste aparelho não batem com a do servidor. Ajuste o relógio e conecte-se à internet."
            : motivo === "vencido" ? "Faz tempo que este aparelho não confirma a licença. Conecte-se à internet para continuar."
            : "Conecte-se à internet para confirmar o seu Vetorial ID."}
        </p>
        <button className={`${botaoPrimario} w-full`} onClick={() => void validarAgora()}>Tentar agora</button>
        <button className="text-xs text-suave underline" onClick={() => void sair()}>Sair desta conta</button>
      </main>
    </div>
  );
}
