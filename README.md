# Mayvis AI

Assistente pessoal e plataforma do lojista da Vetorial Tech, para Android, Windows e web.
Conversa por texto ou voz, cuida da loja (catálogo, caixa, pedidos, divulgação) e faz ações no celular.
Para chamar, diga **"Ei May"**.

## Instalar (Android)
1. Abra a aba **Releases** deste repositório (ou `…/releases/latest`).
2. Baixe **Venus.apk** (o nome do arquivo ainda é o antigo; o app já é a Mayvis AI) e toque nele.
3. Se o Android avisar, permita instalar apps desta fonte (o navegador), sem desligar o Play Protect.
4. Entre com o seu **Vetorial ID**. A inteligência artificial roda pelo servidor da Vetorial Tech:
   não precisa colar chave nenhuma. Quem quiser usar a própria chave do Gemini pode cadastrá-la
   depois, em Ajustes (é opcional).

Cada alteração enviada para este repositório gera um APK novo automaticamente (aba **Actions**).
O APK novo instala por cima do antigo, sem perder os dados. A atualização pelo próprio app só
instala se o arquivo conferir com a impressão digital (SHA-256) publicada.

## O que ela faz
- Abrir qualquer app instalado
- Tocar música no Spotify, YouTube Music ou Deezer; pausar, pular e mudar o volume de qualquer player
- Mensagens no WhatsApp e SMS para contatos salvos (você toca em Enviar)
- Abrir o discador com o número de um contato
- Lanterna, alarmes e timers
- Sites, pesquisas no Google, mapas e navegação GPS
- Câmera e telas de configurações (Wi-Fi, Bluetooth, volume, bateria…)
- Minha loja: catálogo, caixa, recibos e etiquetas, agenda de serviços, criar meu site e divulgação

## Usar com voz
- Toque no microfone, ou segure o ícone do app e escolha **Falar**.
- Com **Conversa contínua** ligada (menu ⋮), ela volta a ouvir depois de responder. Fique em silêncio para parar.

## Limites do Android
- O Android não deixa apps enviarem mensagens do WhatsApp nem ligarem sozinhos, por segurança. A Mayvis AI deixa tudo pronto e você toca em Enviar ou Ligar.
- Apps não podem ligar ou desligar Wi-Fi e Bluetooth; ela abre o painel para você tocar.

## Código
- `app/`: app Android (Kotlin). `MainActivity.kt` é a tela de chat, voz e menu; `Gemini.kt` conversa com a IA; `Ferramentas.kt` são as habilidades.
- `venus-apps/`: web, Windows e Mac (a pasta ainda tem o nome antigo).
- `MANUAL.md`: onde fica cada coisa e o histórico de movimentações. `CLAUDE.md`: regras para quem mexe no código.
