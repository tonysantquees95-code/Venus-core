export type Tela = "chat" | "empresa" | "caixa" | "tema" | "ajustes";

export interface Mensagem {
  id: string;
  autor: "eu" | "venus";
  texto: string;
  quando: number;
  /** Só nas respostas da IA: por onde veio e quanto demorou (ajuda a achar lentidão). */
  detalhe?: string;
}

export interface Conversa {
  id: string;
  titulo: string;
  criada: number;
  atualizada: number;
  mensagens: Mensagem[];
}
