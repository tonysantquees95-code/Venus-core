// Primeira abertura (tour → permissões explicadas → termos) e "O que há de novo" da Valeny AI no Windows e na web.
// REGRA: toda mudança que altere o que o app faz ou como se usa ganha uma linha em NOVIDADES, com id = o maior id + 1
// (e a mesma linha em `app/src/main/java/com/tonimarques/sextafeira/Novidades.kt`, para o Android).
// Mudou o texto dos termos: suba VERSAO_DOS_TERMOS e a pessoa aceita de novo.
export const VERSAO_DOS_TERMOS = 2;
const CHAVE_TERMOS = "venus.termos";
const CHAVE_TOUR = "venus.tour";
const CHAVE_NOVIDADES = "venus.novidades.vistas";

export interface PassoDoTour { icone: string; titulo: string; texto: string; como?: string[] }
export type TipoNovidade = "novo" | "melhoria" | "correcao";
export interface Novidade { id: number; data: string; tipo: TipoNovidade; titulo: string; texto: string }

export const TOUR: PassoDoTour[] = [
  { icone: "brilho", titulo: "Bem-vinda à Valeny AI", texto: "A assistente da sua loja: conversa com você e ajuda a vender.", como: ["Passe as telas para conhecer as funções.", "Você pode rever esta apresentação em Ajustes › Sobre a Valeny AI."] },
  { icone: "conversas", titulo: "Chat", texto: "Peça o que precisar: preços, estoque, ideias de post, contas, lembretes. Dá para falar em voz alta ou digitar.", como: ["Toque no microfone para falar.", "As conversas ficam na gaveta à esquerda."] },
  { icone: "respostas", titulo: "Respostas para clientes", texto: "Peça a resposta no chat, confira, copie e envie no WhatsApp. A resposta automática só volta com a API oficial.", como: ["Cole a pergunta do cliente no chat.", "Você continua responsável pelo que a loja envia."] },
  { icone: "loja", titulo: "Minha loja", texto: "Produtos, vendas, clientes, canais de venda e marketing num lugar só.", como: ["Conecte a sua loja, o Mercado Pago e a Meta em Ajustes.", "As chaves ficam guardadas no seu aparelho."] },
  { icone: "sacola", titulo: "Crie a sua loja", texto: "Ainda não tem loja? A Valeny AI te guia: nicho, nome, logo e cores. Quem já tem site só informa o endereço.", como: ["Aparece logo depois do login e dá para pular qualquer etapa.", "Refaça quando quiser em Minha loja › Identidade da loja."] },
  { icone: "agenda", titulo: "Agenda e site do seu negócio", texto: "Para quem atende com hora marcada, o cliente agenda por um link e a equipe vê a agenda no celular. E qualquer negócio pode criar o site em Criar meu site.", como: ["Em Minha loja › Agenda de serviços e Criar meu site.", "Os avisos de nova marcação chegam no celular, sem WhatsApp oficial."] },
  { icone: "recibo", titulo: "Recibos e etiquetas", texto: "Recibo, notinha e etiqueta de envio com o nome e o logo da sua loja, para mandar no WhatsApp, salvar em PDF ou imprimir. Sem valor fiscal.", como: ["Em Minha loja › Recibos e etiquetas.", "No plano grátis são 15 por mês; nos pagos, sem limite."] },
  { icone: "aparencia", titulo: "Seu jeito", texto: "Mude cores, orbe e ícones; tudo acompanha você nos outros aparelhos.", como: ["Em Ajustes › Tema, cores e orbe."] },
  { icone: "atualizar", titulo: "Sempre atualizada", texto: "A Valeny AI se atualiza pelo canal oficial e mostra o que mudou depois de cada atualização.", como: ["Em Ajustes você confere se há versão nova."] },
];

export const PERMISSOES: { icone: string; titulo: string; texto: string }[] = [
  { icone: "site", titulo: "Internet", texto: "Para falar com a inteligência artificial, a sua loja e o seu Vetorial ID." },
  { icone: "voz", titulo: "Microfone (opcional)", texto: "Só quando você toca no microfone para falar com a Valeny AI. O áudio é usado para virar texto e não fica guardado." },
  { icone: "sino", titulo: "Notificações (opcional)", texto: "Para avisar de pedidos, estoque baixo e lembretes. Você liga e desliga em Ajustes." },
];

export const TERMOS: { titulo: string; texto: string }[] = [
  { titulo: "1. O que é", texto: "A Valeny AI está em teste (beta): uma versão em desenvolvimento, oferecida a lojistas convidados para testar e dar sugestões. Pode ter falhas, mudar e ficar fora do ar." },
  { titulo: "2. Suas chaves e contas", texto: "A Valeny AI funciona com as suas próprias chaves e contas: inteligência artificial, cobrança (Mercado Pago, InfinitePay) e Meta (Instagram, WhatsApp). Os limites, as regras e as eventuais tarifas dessas empresas valem para você." },
  { titulo: "3. Seus dados", texto: "Produtos, vendas, clientes e conversas ficam guardados no seu aparelho, e as chaves ficam cifradas. Para entender e responder, a Valeny AI envia o texto necessário aos serviços de inteligência artificial que você configurou. Nada é vendido nem compartilhado para outros fins." },
  { titulo: "4. Mensagens aos clientes", texto: "A Valeny AI sugere respostas com as informações que você cadastrou. Quem envia é você, e você continua responsável pelo que a sua loja envia aos clientes." },
  { titulo: "5. Confira antes de confirmar", texto: "Podem acontecer respostas erradas. Confira preços, estoque, cobranças e publicações antes de confirmar. A Valeny AI é oferecida como está, sem garantias." },
  { titulo: "6. Atualizações e saída", texto: "A Valeny AI se atualiza pelo canal oficial; recursos podem mudar, melhorar ou sair. Você pode parar de usar quando quiser. Suas contas nas outras empresas continuam suas." },
  { titulo: "7. Mudanças e contato", texto: "Estes termos podem mudar: quando mudarem, a Valeny AI pede que você aceite de novo. Dúvidas e sugestões: fale com Toni Marques, pelo mesmo contato do convite." },
];

export const NOVIDADES: Novidade[] = [
  { id: 1, data: "2026-11-14", tipo: "novo", titulo: "Apresentação e novidades", texto: "Na primeira abertura a Valeny AI mostra as funções, explica o que usa do aparelho e pede o aceite dos termos. Depois de cada atualização, esta tela conta o que mudou." },
  { id: 2, data: "2026-11-14", tipo: "melhoria", titulo: "Engrenagem nos Ajustes", texto: "A engrenagem de Ajustes agora é uma engrenagem de verdade, não mais parecida com um sol." },
  { id: 3, data: "2026-11-15", tipo: "melhoria", titulo: "Conversa com mais personalidade", texto: "Em papo solto (como você está, tudo bem, só queria conversar) a Valeny AI agora responde de verdade, lendo a conversa, em vez de repetir a mesma resposta. Ela reage ao que você disse e puxa o assunto quando faz sentido, com mais humor e jeito próprio." },
  { id: 4, data: "2026-11-15", tipo: "novo", titulo: "Ouvir, compartilhar e guardar", texto: "Embaixo de cada resposta da Valeny AI há três botões: Ouvir (com pausa e continuar), Compartilhar e Guardar o texto." },
  { id: 5, data: "2026-11-15", tipo: "melhoria", titulo: "Só fala quando você fala", texto: "Se você digita, a Valeny AI responde só por escrito. Ela responde em voz alta quando você pediu falando. Para ouvir uma resposta escrita, use o botão Ouvir." },
  { id: 6, data: "2026-11-15", tipo: "novo", titulo: "Escolha a voz da Valeny AI", texto: "Em Ajustes › Comportamento, agora dá para escolher a voz, a velocidade e o tom, e usar a voz neural da Microsoft (Francisca, Thalita e outras), igual ao celular. O que você já ajustou no celular aparece aqui sozinho pela sua conta." },
  { id: 7, data: "2026-11-15", tipo: "melhoria", titulo: "Atualização com barra e instalação por escolha", texto: "No Windows, ao achar uma versão nova a Valeny AI baixa mostrando a barra de andamento e, quando termina, você escolhe a hora de tocar em Instalar agora. É o mesmo jeito do celular." },
  { id: 8, data: "2026-11-16", tipo: "melhoria", titulo: "Papo mais natural", texto: "No computador, a Valeny AI agora tem o mesmo jeito de conversar do celular: responde curto, no seu tom, e termina com uma pergunta só sobre o que você contou. Ela também não inventa detalhes do que você viveu: reage ao que você disse e pergunta." },
  { id: 9, data: "2026-11-16", tipo: "melhoria", titulo: "Papo no seu assunto", texto: "No papo, a Valeny AI agora fica no assunto que você puxou, sem trazer a loja do nada, e não oferece fazer o que ela não sabe fazer." },
  { id: 10, data: "2026-11-16", tipo: "novo", titulo: "Criar a sua loja", texto: "Depois do login a Valeny AI pergunta se você já tem loja. Quem vende sem site ou ainda não tem loja escolhe o nicho, o nome, o logo e as cores; quem tem site só informa o endereço. Dá para pular qualquer etapa e refazer depois em Minha loja › Identidade da loja. As cores e o logo já saem no cartão de visitas e no panfleto." },
  { id: 11, data: "2026-11-16", tipo: "melhoria", titulo: "Igual ao app Android em todo lugar", texto: "No computador, no celular e no iPhone o chat ocupa a tela toda, sem a barra fixa: o botão de menu (ou o deslize da borda, no celular) abre a gaveta com o Robô, a Minha loja, a Aparência e os Ajustes, organizados por pasta como no app Android. As abas de Minha loja e dos Ajustes não ficam mais cortadas." },
  { id: 12, data: "2026-11-16", tipo: "novo", titulo: "Escolher o plano e pagar no Pix ou no débito", texto: "Em Ajustes › Segurança, ao renovar você escolhe o plano (Valeny AI sozinha, com Vindexial, com Vortexial ou o completo) e como pagar: cartão de crédito todo mês, ou Pix e cartão de débito por 30 dias. No Pix e no débito não renova sozinho: quando vencer, é só pagar mais 30 dias. Quem não tem cartão de crédito também consegue usar." },
  { id: 13, data: "2026-11-16", tipo: "novo", titulo: "Logos prontos para a sua loja", texto: "Na criação da loja (e em Empresa › Identidade) agora há 24 logos prontos, com letras diferentes, até cursiva. Escreva o nome, troque as cores e toque no que gostar. Se preferir, envie o seu próprio logo e a Valeny AI passa a usá-lo." },
  { id: 14, data: "2026-11-16", tipo: "novo", titulo: "Promoção de lançamento", texto: "Por tempo limitado, a suíte completa (Valeny AI, Vindexial e Vortexial) custa R$ 49,90 por mês, com 7 dias grátis. Quem assinar durante a promoção mantém esse preço por 6 meses. Veja em Ajustes › Segurança." },
  { id: 15, data: "2026-11-16", tipo: "melhoria", titulo: "Panfleto e cartão de visitas digitais", texto: "O panfleto e o cartão de visitas agora são digitais, feitos para a tela: você vê como ficam e manda por WhatsApp, salva em PDF ou baixa a imagem. O QR Code é opcional, e o botão da loja, o telefone e os produtos viram links clicáveis." },
  { id: 16, data: "2026-11-16", tipo: "novo", titulo: "Vitrine online pelo computador e pelo navegador", texto: "Em Empresa › Vitrine e catálogo você abre, edita e publica a vitrine da loja também pelo Windows, Mac, iPhone e navegador: adicione produtos com foto e preço, copie o link e mande por WhatsApp. Cada produto ganha a sua página." },
  { id: 17, data: "2026-11-16", tipo: "novo", titulo: "Painel ao vivo no computador", texto: "Em Empresa › Painel ao vivo você acompanha o faturamento, as taxas e a auditoria da loja em tempo real, igual ao painel do celular, no Windows, no Mac, no iPhone e no navegador." },
  { id: 18, data: "2026-11-16", tipo: "novo", titulo: "Até 3 lojas na mesma conta", texto: "Em Empresa › Minhas lojas você cria até 3 lojas (outro site, outro nicho) na mesma assinatura. Cada loja tem a sua identidade, produtos, vitrine, QR Code, cartão, panfleto e painel ao vivo, tudo separado, e você troca de uma para outra no alto da tela. Ao informar o site, a Valeny AI pega a cor e o logo dele." },
  { id: 19, data: "2026-11-16", tipo: "correcao", titulo: "Valeny AI responde dólar, chuva e notícias", texto: "No navegador, no Windows e no Mac a Valeny AI agora mostra a cotação do dólar e de outras moedas, a previsão do tempo (hoje, amanhã e a semana) e pesquisa na internet para notícias e preços de agora, como no celular." },
  { id: 20, data: "2026-11-17", tipo: "novo", titulo: "Recuperar a senha sem e-mail", texto: "Ao criar o Vetorial ID você define uma senha de recuperação de 6 números e uma pergunta secreta com a resposta. Se esquecer a senha, toque em Esqueci a senha, escolha um dos dois jeitos e crie a senha nova. Guarde bem esses dados." },
  { id: 21, data: "2026-11-18", tipo: "novo", titulo: "Painel do dia", texto: "Uma vez por dia, ao abrir a Valeny AI, aparece no chat um resumo curto: como está o estoque da loja e uma dica do que ela sabe fazer. Para desligar, vá em Ajustes › Painel do dia." },
  { id: 22, data: "2026-11-20", tipo: "correcao", titulo: "Novidades rolam no Windows", texto: "No Windows, quando a lista de novidades era grande, não dava para rolar até o botão Entendi. Agora a lista rola e o botão fica sempre à mostra." },
  { id: 23, data: "2026-11-21", tipo: "novo", titulo: "Agenda de serviços para salão e barbearia", texto: "Em Empresa › Agenda de serviços você cadastra os serviços e a equipe, e o cliente marca o horário sozinho por um link, sem baixar nada. Cada profissional vê o próprio dia num link só dele, a recepção vê todos, e dá para lembrar o cliente pelo WhatsApp com a mensagem já pronta. Horário ocupado não aparece, então não tem marcação dobrada." },
  { id: 24, data: "2026-11-21", tipo: "novo", titulo: "Meu site e logo personalizado", texto: "Em Empresa › Meu site e logo você escolhe entre vários logos feitos para o seu ramo (símbolo, formato, letra e cores), baixa a imagem e publica um site do seu negócio com serviços, fotos, depoimentos e botão de agendar e de WhatsApp." },
  { id: 25, data: "2026-11-21", tipo: "novo", titulo: "Feedback e relato de erros", texto: "Em Ajustes › Sobre a Valeny AI você encontra Enviar feedback e Reportar um erro: conte o que achou, avise quando algo não funcionou e responda uma pesquisa rápida de 1 minuto. A Valeny AI está em fase de testes (beta) e cada relato ajuda a melhorar." },
  { id: 26, data: "2026-11-22", tipo: "novo", titulo: "Recibos e etiquetas", texto: "Em Minha loja › Recibos e etiquetas você preenche o cliente, os itens e o endereço e gera o recibo (A4), a notinha (cupom de 80 mm) ou a etiqueta de envio 10x15, com o nome e o logo da sua loja. Mande no WhatsApp, salve em PDF ou imprima. São documentos sem valor fiscal. No plano grátis são 15 por mês, com a marca da Valeny AI pequena no rodapé." },
  { id: 27, data: "2026-11-23", tipo: "novo", titulo: "Vitrine dentro da Valeny AI", texto: "Em Minha loja, logo abaixo, tem a nova aba Vitrine: criar o site do seu negócio em 6 passos, link curto e QR code, panfleto, logo e catálogo com pedido pelo WhatsApp, tudo num só lugar." },
  { id: 28, data: "2026-11-24", tipo: "novo", titulo: "Conte se você vai assinar", texto: "Durante o teste grátis (a partir do 2º dia), a Valeny AI pergunta de vez em quando se você pretende assinar e por quê. É rápido e dá para tocar em Agora não. Se você responder, ela não pergunta de novo por 7 dias; se fechar sem responder, ela volta amanhã. Suas respostas ajudam a gente a melhorar a Valeny AI." },
  { id: 29, data: "2026-11-24", tipo: "novo", titulo: "Aprender a usar a Valeny AI", texto: "Em Ajustes › Sobre a Valeny AI você assiste a vídeos curtos (atendimento no WhatsApp, criar o seu site e Instagram no automático) e segue um passo a passo para deixar a loja pronta, criando um site novo ou conectando o que você já tem." },
  { id: 30, data: "2026-11-24", tipo: "novo", titulo: "Plano anual da Valeny AI", texto: "Ao renovar a Valeny AI, agora dá para pagar o plano anual: R$ 499 de uma vez no Pix ou no débito, valendo 365 dias (equivale a 2 meses grátis). Não renova sozinho: quando vencer, é só pagar de novo." },
  { id: 31, data: "2026-11-24", tipo: "novo", titulo: "Loja pelo cardápio", texto: "Na aba Vitrine, agora dá para criar a sua loja pelo cardápio: mande a foto ou o PDF, a Valeny AI lê os itens e os preços e monta o catálogo com pedido no WhatsApp. Você confere tudo antes de publicar. No grátis são 2 leituras por dia." },
  { id: 52, data: "2026-11-28", tipo: "correcao", titulo: "Textos de cada loja", texto: "As respostas prontas do Instagram agora seguem o ramo e as regras da sua loja: as perguntas sobre entrega discreta e produtos para usar a dois só aparecem para quem tem a ver." },
  { id: 53, data: "2026-11-28", tipo: "correcao", titulo: "Respostas sem informação inventada", texto: "As respostas do Instagram não perguntam mais sobre pedido pelo site quando a loja não tem site, e o resumo das regras não anuncia cartão quando você não preencheu parcelas." },
  { id: 54, data: "2026-11-28", tipo: "novo", titulo: "Aceita Pix e aceita cartão", texto: "O resumo das regras de venda mostra quando a loja não aceita Pix ou cartão. A escolha é feita no celular, em Regras de venda." },
  { id: 55, data: "2026-11-28", tipo: "melhoria", titulo: "Ideias de post sem repetição", texto: "As ideias novas alternam o assunto, vêm com 5 hashtags e as muito parecidas ficam de fora. Cada uma mostra se é oferta, dica, pergunta, bastidor ou produto, e avisa quando parece com um post já programado no celular." },
  { id: 56, data: "2026-11-29", tipo: "melhoria", titulo: "Criar meu site, um caminho só", texto: "Agora existe um único Criar meu site, em Minha loja: 5 modelos com catálogo de exemplo, logo, cores e pedido no WhatsApp. Você confere preços, itens e fotos e publica. Sites feitos antes continuam no ar, e o criador mostra o caminho para editá-los." },
  { id: 57, data: "2026-11-29", tipo: "melhoria", titulo: "Ícones no lugar dos emojis", texto: "As telas da Valeny AI agora usam ícones no mesmo visual do app, no lugar dos emojis. As mensagens enviadas aos clientes continuam iguais." },
  { id: 58, data: "2026-11-29", tipo: "melhoria", titulo: "Visual novo", texto: "O logo da Valeny AI fica no canto de cima, com o botão do menu logo abaixo, e o menu ganhou o visual novo. A conversa continua abrindo primeiro, com o orbe em movimento." },
  { id: 59, data: "2026-12-02", tipo: "novo", titulo: "A Vênus agora é Valeny AI", texto: "Mesma conta, plano e dados, com nome novo. Para chamar, diga \"Ei Valen\". Se o acesso estiver bloqueado, a tela explica o motivo e leva à página de assinar." },
  { id: 60, data: "2026-12-02", tipo: "melhoria", titulo: "Menu e Ajustes como no celular", texto: "O menu ganhou Criar meu site, busca no histórico e a sua conta no rodapé. Os Ajustes agora têm as mesmas seções do app Android, com abas e busca." },
  { id: 61, data: "2026-12-03", tipo: "novo", titulo: "Loja online e Instagram na web", texto: "Em Minha loja agora há Canais de venda, Auditoria do catálogo e Links curtos. Em Instagram você liga a conta e publica ou programa posts do feed." },
  { id: 62, data: "2026-12-03", tipo: "novo", titulo: "Caixa na web e no computador", texto: "Venda no balcão pelo menu: escolha os produtos, receba em Pix, dinheiro ou cartão na maquininha e mande o recibo. O estoque baixa e a venda vai para o Vyntenial." },
  { id: 63, data: "2026-12-03", tipo: "melhoria", titulo: "Nome mais curto: Valeny AI", texto: "A Valenial AI agora se chama Valeny AI. Nada muda na conta, no plano nem nos dados, e a chamada continua \"Ei Valen\"." },
  { id: 64, data: "2026-12-04", tipo: "novo", titulo: "Botão Instalar no alto", texto: "Na web, toque em Instalar, no alto à direita, para criar o atalho da Valeny AI na tela inicial." },
  { id: 65, data: "2026-12-04", tipo: "correcao", titulo: "WhatsApp: sem resposta automática", texto: "Por enquanto a Valeny AI não responde sozinha no WhatsApp: isso volta com a API oficial. Peça a resposta no chat, confira, copie e envie." },
  { id: 66, data: "2026-12-04", tipo: "melhoria", titulo: "Menu mais simples", texto: "A tela do Robô saiu do menu: não há resposta automática por enquanto. Os termos de uso foram ajustados." },
];

export const ROTULO: Record<TipoNovidade, string> = { novo: "Novo", melhoria: "Melhorou", correcao: "Corrigido" };
export const ultimoId = (lista: Novidade[] = NOVIDADES): number => lista.reduce((m, n) => Math.max(m, n.id), 0);
/** O que a pessoa ainda não viu, da mais nova para a mais antiga. */
export const novasDesde = (visto: number, lista: Novidade[] = NOVIDADES): Novidade[] => lista.filter((n) => n.id > visto).sort((a, b) => b.id - a.id);

/** null = nunca guardou (primeira instalação: a apresentação já explica tudo, então não mostra o histórico). */
export function lerVisto(): number | null {
  try { const v = localStorage.getItem(CHAVE_NOVIDADES); if (v === null) return null; const n = Number(v); return Number.isInteger(n) && n >= 0 ? n : null; } catch { return null; }
}
export function marcarVisto(id: number = ultimoId()): void { try { localStorage.setItem(CHAVE_NOVIDADES, String(id)); } catch { /* mostra de novo na próxima */ } }
export const termosAceitos = (): boolean => { try { return localStorage.getItem(CHAVE_TERMOS) === String(VERSAO_DOS_TERMOS); } catch { return false; } };
export const aceitarTermos = (): void => { try { localStorage.setItem(CHAVE_TERMOS, String(VERSAO_DOS_TERMOS)); } catch { /* pede de novo */ } };
export const tourVisto = (): boolean => { try { return localStorage.getItem(CHAVE_TOUR) === "1"; } catch { return false; } };
export const marcarTourVisto = (): void => { try { localStorage.setItem(CHAVE_TOUR, "1"); } catch { /* ok */ } };
/** Precisa mostrar a apresentação (tour + permissões + termos) antes de usar? */
export const precisaApresentar = (): boolean => !termosAceitos() || !tourVisto();
