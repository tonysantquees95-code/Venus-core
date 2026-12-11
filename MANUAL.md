# Manual — Mayvis AI

> Escrito para a Vetorial Tech. Não contém segredos: só diz ONDE ficam. Visão de todos os apps: Manual da Vetorial Tech (Drive).

Assistente de IA e plataforma do lojista. Android (Kotlin) e `venus-apps` (web, Windows, Mac). Repositório: `mayvis-ai` (antes `Venus-core`; os validadores de atualização aceitam os dois na transição).

## Onde fica cada coisa
- `app/src/main/java/com/tonimarques/sextafeira/*.kt`: o app Android (nome antigo do projeto; não mude, é a identidade do app). Assistente/IA: `Assistente.kt`, `Cerebro.kt`, `Gemini.kt`. Loja: `Loja.kt`, `CatalogoInterno.kt`, `Instagram.kt`. Caixa: `CaixaActivity.kt`, `Pdv.kt`, `Cobranca.kt`, `Caderninho*.kt`. Documentos: `Documentos.kt`, `GeradorDeDocumentos.kt`. Robô: `AtendenteDoRobo.kt`. Conta: `VetorialId.kt`, `Licenca.kt`, `Atualizador.kt`. Novidades: `Novidades.kt` (último id 64).
- `app/src/test/`: testes. `app/src/main/assets/erros_consertados.txt`: erros já consertados (formato no `CLAUDE.md`).
- `venus-apps/apps/{assistente,dois-em-um,robo}`: Vênus web/Windows e robô. `venus-apps/desktop`: casca Electron. `venus-apps/teste`: testes e segurança.
- `.github/workflows/gerar-apk.yml`: testa, compila, assina e publica `v1.N` (~4 min). `venus-apps.yml`: instaladores `win-1.N`/`mac-1.N`. Os fluxos `criar-chave`, `guardar-chave-antiga`, `exportar-segredos`, `teste-chave` mexem na chave de assinatura: não rode sem saber o motivo.

## Regras
- Toda mudança visível: linha em `Novidades.kt` E em `venus-apps/apps/dois-em-um/src/apresentacao/dados.ts`.
- Pagamento, WhatsApp, notificação e leitor de QR só se confirmam no celular.


## Como voltar atrás se algo quebrar
- No GitHub: aba **Actions** mostra o fluxo vermelho; **Code › Commits** mostra o commit culpado; abra o commit e toque em **⋯ › Revert** (cria um commit novo que desfaz o anterior).
- O número da versão sempre sobe: a versão boa volta como número novo, nunca se republica um número antigo.
- Banco de dados e dados dos usuários não voltam com o código (migrações só andam para frente).

## Movimentações importantes
Uma linha por mudança que valha lembrar (a mais nova em cima). O Painel Dev também mostra os últimos commits automaticamente.

| Data | O que mudou | Onde |
| --- | --- | --- |
| 2026-12-11 | Auditoria lote 1 (segurança): tokens do Vetorial ID e da loja fora do backup do Google (arquivo `segredos`, com migração sem deslogar); atualizadores Android/Windows só da publicação oficial `mayvis-ai` (aceita `Venus-core` na transição) com SHA-256 obrigatório e rehash antes de executar no Windows; modelo de voz com hash fixado, https/hosts permitidos e tetos anti zip-bomb; WebViews do painel e das páginas do servidor com trava de navegação e ponte de download só na página do servidor; cofre falha fechado (erro em vez de guardar segredo em texto puro). Novidade 64 (Android) / 70 (web) | `VetorialId.kt`, `Nuvem.kt`, `res/xml/backup*.xml`, `Atualizador.kt`, `venus-apps/desktop/atualizador.mjs` + `main.js`, `ModeloDeVoz.kt`, `TelaPainelVivo.kt`, `TelaPaginaDoServidor.kt`, `Cofre.kt` |
| 2026-12-09 | Robô do WhatsApp/Instagram se apresenta como May e troca Vênus/Valen por May antes de responder (`Marca.semNomeAntigo`) | `AtendenteDoRobo.kt`, `Marca.kt` |
| 2026-12-07 | Notificação "Mayvis AI está ouvindo" e avisos passam a dizer "Ei May" (antes "Ei Valen"); a chamada mostrada ao usuário vem de `Marca.chamada` | `Marca.kt` |
| 2026-12-06 | Teste `nomes.test.mjs`: barra nome antigo em texto visível (roda com os outros testes e na publicação) | `venus-apps/teste/nomes.test.mjs`, `nomes.permitidos.json` |
| 2026-12-06 | A Mayvis AI passa a atender por "Ei May", "Ei Mavis" e "Ei Mayvis" (além de "Ei Valen", que continua); "may" sozinho só vale depois da chamada | `Cerebro.kt` (`pareceVenus`, `pedidoPorNome`), `Despertador.kt`, `EiValenTest.kt` |
| 2026-12-06 | Textos corridos do app web falam "a May"; títulos, termos, planos e site seguem "Mayvis AI" | `venus-apps/apps/dois-em-um/src` |
| 2026-12-06 | Valeny AI passou a se chamar Mayvis AI, apelido May (apresentação e WhatsApp); "Ei Valen" e "Valen Robô" não mudaram | apps, web, site e servidor |
| 2026-12-06 | Primeira configuração da Mayvis AI na web: tour de 5 telas, regras de venda cadastradas na web, nome da loja sem repetir, cores antes do logo, IA só comercial fora da conta do dono; termos versão 3 | `apresentacao/dados.ts`, `empresa/CriarLoja.tsx`, `empresa/secoes.tsx`, `ia/personalidade.ts` |
| 2026-12-04 | Tela "Valen Robô" removida da web/computador; termos versão 2 | `App.tsx`, `SidebarDrawer.tsx`, `apresentacao/dados.ts` |
| 2026-12-04 | Web não oferece mais resposta automática no WhatsApp (só com a API oficial) | `apresentacao/dados.ts`, `hooks/useRobo.ts` |
| 2026-12-04 | APK Android só para o administrador (servidor recusa e desconecta as outras contas); botão Instalar na web | `VetorialId.kt`, `TravaActivity.kt`, `components/BotaoInstalar.tsx`, servidor `id/conta.js` |
| 2026-12-03 | Valenial AI passou a se chamar Mayvis AI ("Ei Valen" continua) | apps e web |
| 2026-12-03 | Web/computador: Caixa (etapa 3, ainda no ramo `caixa-web`): produtos, Pix, dinheiro, cartão na maquininha e recibo; sem aproximação, cobrança automática nem caderninho | `venus-apps/apps/dois-em-um/src/empresa/` (`TelaCaixa.tsx`, `caixa.ts`) |
| 2026-12-03 | Web/computador: Canais de venda, Auditoria, Links curtos e Posts no Instagram em Minha loja (etapa 2) | `venus-apps/apps/dois-em-um/src/empresa/` (`LojaOnline.tsx`, `InstagramWeb.tsx`, `daLoja.tsx`, `regrasDaLoja.ts`) |
| 2026-12-02 | Web e computador: menu e Ajustes com as seções do Android, sem ativação por voz; comandos do computador só no login do administrador. Android: `jvmTarget` no formato novo (`compilerOptions`) | `venus-apps/apps/dois-em-um`, `app/build.gradle.kts` |
| 02/12/2026 | Nome novo Valenial AI, chamada "Ei Valen" (a antiga ainda vale) e bloqueio com botão Assinar abrindo a página do site | `Marca.kt`, `Cerebro.kt`, `Interruptor.kt`, `Bloqueio.kt`, `TelaBloqueio.tsx` |
| 29/11/2026 | Menu trocado pelo padrão da suíte (modelo: Painel Dev, `barra.css`): grupos, Ir para, item encaixado no trilho de atalhos | menu |
| 29/11/2026 | Visual padrão da suíte: marca no canto com o botão do menu abaixo, marca discreta no fundo e menu de vidro; a conversa continua abrindo primeiro | `MainActivity.kt`, `Gaveta.kt`, `dois-em-um/src` |
| 28/11/2026 | Análise de segurança do código (CodeQL) a cada mudança e toda segunda; os avisos ficam na aba Security. Não usa segredos nem publica | `.github/workflows/codeql.yml` |
| 28/11/2026 | Dependabot ligado por arquivo: abre pedidos de atualização uma vez por mês; nada entra sozinho. Testar antes de aceitar, porque aceitar muda a main | `.github/dependabot.yml` |
| 2026-11-28 | Ideias de post: **Programar todas** e **Selecionar** (lote com revisão, só Android), regras contra repetição e sempre 5 hashtags. A regra existe em dois arquivos: mudou um, mude o outro. `Postagens` guarda um histórico de 30 dias para comparar. Novidade 55. | `VariedadeDePosts.kt`, `TelaLoteDeIdeias.kt`, `Postagens.kt`, `empresa/variedade.ts` |
| 2026-11-28 | Regras de venda têm "aceita Pix" e "aceita cartão" (`aceitaPix`, `aceitaCartao`; para o desconto use sempre `descontoDoPix`). Desligado, some dos textos, Caixa e link do Mercado Pago. O link da InfinitePay não permite esconder uma forma. Novidade 54. | `RegrasDeVenda.kt`, `CaixaActivity.kt`, `Cobranca.kt`, `empresa/logica.ts` |
| 2026-11-28 | Campo vazio nas regras de venda não vira afirmação: pagamento, entrega e retirada só aparecem se preenchidos (`RegrasDeVenda.textoPagamento/textoEntrega/textoRetirada`), e loja sem site não é mandada ao site (Novidade 53) | `RegrasDeVenda.kt`, `AtendenteDoRobo.kt`, `robo/Respostas.kt`, `empresa/marketing.ts` |
| 2026-11-28 | Textos fixos da primeira loja saíram das outras: o que é do ramo íntimo depende de `Perfil.ramoIntimo`, a discrição na entrega de `Perfil.entregaDiscreta` e o que é só da primeira loja (stories já ligados, estudos pessoais) de `Perfil.primeiraLoja`. Texto novo para clientes nunca leva nome, site ou ramo escrito no código. Novidade 52. | `Perfil.kt`, `StoriesDoDia.kt`, `Gemini.kt`, `AtendenteDoRobo.kt`, `Gestao.kt`, `Estudo.kt`, `RegrasDaLoja.kt` |
| 2026-11-27 | Caderninho: botão "Gerar link de pagamento" nos fiados antigos (sem link) quando há cobrança configurada. Novidade 51. | `CaixaActivity.kt` (`gerarLinkDoFiado`), `Novidades.kt` |
| 2026-11-27 | Manual criado | `MANUAL.md` |
