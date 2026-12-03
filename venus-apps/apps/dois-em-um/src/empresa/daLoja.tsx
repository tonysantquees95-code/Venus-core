import { useCallback, useEffect, useState } from "react";
import { botaoSuave } from "../ajustes/Controles";
import { useId } from "../id/IdProvider";
import { Titulo } from "./Divulgacao";
import { useLojas } from "./LojasProvider";

type Metodo = "GET" | "POST" | "PUT" | "DELETE";

/** Pedidos das rotas da loja aberta, com "ocupado" e um aviso curto do que deu certo ou errado. */
export function useDaLoja() {
  const { api, sessao } = useId();
  const { abertaId } = useLojas();
  const token = sessao?.token;
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState("");
  const pedir = useCallback(<T,>(metodo: Metodo, caminho: string, corpo?: unknown) => api.daLoja<T>(token ?? "", metodo, caminho, corpo), [api, token]);
  const fazer = async (acao: () => Promise<string | void>) => {
    setOcupado(true); setAviso("");
    try { setAviso((await acao()) || ""); } catch (e) { setAviso(e instanceof Error ? e.message : "Não deu certo."); }
    setOcupado(false);
  };
  return { logado: !!token, abertaId, pedir, fazer, ocupado, aviso, setAviso };
}

/** Lê uma rota quando a tela abre e quando se troca de loja. */
export function useLeitura<T>(caminho: string) {
  const { logado, abertaId, pedir } = useDaLoja();
  const [dados, setDados] = useState<T | null>(null);
  const [erro, setErro] = useState("");
  const carregar = useCallback(async () => {
    if (!logado) return;
    setErro("");
    try { setDados(await pedir<T>("GET", caminho)); } catch (e) { setErro(e instanceof Error ? e.message : "Não consegui falar com o servidor."); }
  }, [logado, pedir, caminho]);
  useEffect(() => { setDados(null); void carregar(); }, [carregar, abertaId]);
  return { dados, erro, carregar };
}

export const SemConta = ({ titulo }: { titulo: string }) => <><Titulo titulo={titulo} /><p className="text-sm text-suave">Entre com o seu Vetorial ID (Ajustes › Conta) para ver os dados da sua loja.</p></>;

export function Situacao({ erro, carregando, aoTentar }: { erro: string; carregando: boolean; aoTentar: () => void }) {
  if (erro) return <div className="mb-4"><p role="alert" className="text-sm text-rose-300">{erro}</p><button className={`${botaoSuave} mt-2`} onClick={aoTentar}>Tentar de novo</button></div>;
  return carregando ? <p className="mb-4 text-sm text-suave">Carregando…</p> : null;
}

/** Ação que apaga: o primeiro toque pede confirmação, no próprio botão. */
export function BotaoDeApagar({ rotulo, aoConfirmar, desabilitado }: { rotulo: string; aoConfirmar: () => void; desabilitado?: boolean }) {
  const [armado, setArmado] = useState(false);
  return (
    <button type="button" disabled={desabilitado} className={`${botaoSuave} ${armado ? "border-rose-400/50 text-rose-300" : ""}`}
      onBlur={() => setArmado(false)} onClick={() => { if (armado) { setArmado(false); aoConfirmar(); } else setArmado(true); }}>
      {armado ? `Confirmar: ${rotulo.toLowerCase()}` : rotulo}
    </button>
  );
}
