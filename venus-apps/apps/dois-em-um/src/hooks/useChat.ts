import { ehAdmin } from "../id/admin";
import { useCallback } from "react";
import { perguntarIAcomDetalhe } from "../ia/cliente";
import { responderAoVivo } from "../ia/aoVivo";
import { URL_API } from "@venus/nucleo";
import { sistemaDaConversa } from "../ia/personalidade";
import { useMarketing } from "../empresa/MarketingProvider";
import { contextoDeMarketing } from "../empresa/marketing";
import type { Mensagem } from "../tipos";
import { useConversas } from "../sessao/ConversasProvider";
import { useId } from "../id/IdProvider";
import { responderComandoDeConta } from "../ajustes/executarConta";
import { useEmpresa } from "../empresa/EmpresaProvider";
import { contextoDaEmpresa } from "../empresa/logica";
import { usePreferencias } from "../ajustes/Preferencias";
import { falar } from "../voz/useVoz";
import { deveFalar } from "../voz/logica";
import { ponteDesktop } from "../desktop/ponte";
import { abrirNoApp } from "../id/Avatar";
import { useCatalogo } from "../empresa/CatalogoProvider";
import { useFormulariosDaLoja } from "../empresa/FormulariosDaLoja";
import { intencaoDaLoja } from "../empresa/lojaAdmin";
import { contextoDeCatalogo, perguntaDeProduto, respostaDeProduto } from "../empresa/catalogo";

const novoId = () => crypto.randomUUID();

/** Chat da conversa ATIVA. Cada resposta volta para a conversa que a pediu, mesmo que o usuário troque de conversa. */
export function useChat() {
  const { ativa, anexar, estaEnviando, marcarEnviando } = useConversas();
  const enviando = estaEnviando(ativa.id);
  const conta = useId();
  const { empresa } = useEmpresa();
  const mk = useMarketing();
  const { prefs } = usePreferencias();
  const cat = useCatalogo();
  const forms = useFormulariosDaLoja();

  const enviar = useCallback(
    async (texto: string, porVoz = false) => {
      const limpo = texto.trim();
      const id = ativa.id;
      if (!limpo || estaEnviando(id)) return;
      const minha: Mensagem = { id: novoId(), autor: "eu", texto: limpo, quando: Date.now() };
      const historico = [...ativa.mensagens, minha];
      anexar(id, minha);
      marcarEnviando(id, true);
      const resposta = (texto: string, detalhe?: string): Mensagem => ({ id: novoId(), autor: "venus", texto, quando: Date.now(), ...(detalhe ? { detalhe } : {}) });
      try {
        // comandos de conta ("status da minha conta", "sair da minha conta aqui"…) a Valenial AI resolve sozinha
        const local = await responderComandoDeConta(limpo, conta);
        if (local) {
          anexar(id, resposta(local.texto));
          if (deveFalar(porVoz, prefs.falarRespostas)) falar(local.texto);
          if (local.abrir) abrirNoApp(local.abrir);
          return;
        }
        // "cadastrar produto" / "atualizar produto": abre a janelinha (como no celular) em vez de virar conversa
        const intencao = intencaoDaLoja(limpo);
        if (intencao) {
          const aviso = intencao === "cadastrar" ? "Abri a janelinha para cadastrar o produto." : "Abri a janelinha para atualizar o produto.";
          anexar(id, resposta(aviso));
          forms.abrir(intencao, (t) => { anexar(id, resposta(t)); if (deveFalar(porVoz, prefs.falarRespostas)) falar(t); });
          return;
        }
        // no Windows, "abrir calculadora", "aumentar volume", "bloquear a tela"… só no login do administrador
        const pc = ehAdmin() ? await ponteDesktop()?.comando(limpo).catch(() => undefined) : undefined;
        if (pc?.tratado) {
          const t = pc.texto ?? "Feito.";
          anexar(id, resposta(t));
          if (deveFalar(porVoz, prefs.falarRespostas)) falar(t);
          return;
        }
        // preço e estoque vêm direto do site (catálogo guardado, renovado se tiver mais de 2 min): rápido e sem inventar
        let produtos = cat.produtos;
        if (perguntaDeProduto(limpo)) {
          produtos = await cat.garantir(120_000);
          const direta = respostaDeProduto(produtos, limpo);
          if (direta) {
            anexar(id, resposta(direta));
            if (deveFalar(porVoz, prefs.falarRespostas)) falar(direta);
            return;
          }
        }
        // dólar, previsão do tempo e notícias/preços de agora: dados reais (como no celular), não "não consigo ver"
        const hist = historico.map((m) => ({ papel: m.autor === "eu" ? ("user" as const) : ("assistant" as const), texto: m.texto }));
        const aoVivo = await responderAoVivo(limpo, { cidadePadrao: empresa.cidade, urlApi: URL_API, historico: hist }).catch(() => undefined);
        if (aoVivo) {
          const fonte = aoVivo.fontes?.[0] ? `\n\nFonte: ${aoVivo.fontes[0].titulo}` : "";
          anexar(id, resposta(aoVivo.texto + fonte));
          if (deveFalar(porVoz, prefs.falarRespostas)) falar(aoVivo.texto);
          return;
        }
        const { texto: texto2, detalhe } = await perguntarIAcomDetalhe(
          sistemaDaConversa(contextoDaEmpresa(empresa), contextoDeCatalogo(produtos, limpo), contextoDeMarketing(mk.todasAsIdeias, mk.postsDoCelular, mk.storiesDoCelular, Date.now(), mk.resumoInstagram)),
          historico.map((m) => ({ papel: m.autor === "eu" ? ("user" as const) : ("assistant" as const), texto: m.texto }))
        );
        anexar(id, resposta(texto2, detalhe));
        if (deveFalar(porVoz, prefs.falarRespostas)) falar(texto2);
      } catch (e) {
        anexar(id, resposta(e instanceof Error && e.message ? e.message : "Não consegui falar com o servidor agora. Tente de novo em instantes."));
      } finally {
        marcarEnviando(id, false);
      }
    },
    [ativa, anexar, estaEnviando, marcarEnviando, conta, empresa, mk.todasAsIdeias, mk.postsDoCelular, mk.storiesDoCelular, mk.resumoInstagram, cat, forms, prefs.falarRespostas]
  );

  return { mensagens: ativa.mensagens, enviando, enviar };
}
