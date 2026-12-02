package com.tonimarques.sextafeira

import com.tonimarques.sextafeira.MainActivity.Companion.MENU_FUNDO
import com.tonimarques.sextafeira.MainActivity.Companion.MENU_VIGILIA
import com.tonimarques.sextafeira.MainActivity.Companion.PREF_FUNDO
import com.tonimarques.sextafeira.MainActivity.Companion.PREF_VIGILIA

/** Como usar a Valenial AI: conversa direta, orbe por voz, bolha flutuante ou modo silencioso (só automações e alertas). */
internal object Modos {
    /** O que cada modo liga ou desliga (pura, testada): (escuta contínua com app aberto, escuta com app fechado/bolha). */
    fun efeito(modo: String): Pair<Boolean, Boolean> = when (modo) {
        "orbe" -> true to false
        "bolha" -> false to true
        else -> false to false // conversacional e silencioso: nada ouvindo
    }

    fun descricao(modo: String) = when (modo) {
        "conversacional" -> "Chat tradicional: você escreve e a Valenial AI responde por texto."
        "orbe" -> "Chame pelo nome ou toque no orbe. Pode ficar ouvindo o tempo todo ou só quando chamada."
        "bolha" -> "Uma bolinha flutuante sobre os outros apps, sem tomar a tela (precisa de \"Exibir sobre outros apps\")."
        else -> "Só automações da loja, webhooks e alertas. O app não abre o chat: ao tocar no ícone você vai direto para a Central da loja."
    }
}

internal fun MainActivity.abrirModos() {
    try {
        val itens = VetorialId.MODOS.map { m ->
            TelaDeAjustes.Ajuste(VetorialId.ROTULOS_MODO[m] ?: m, { (if (VetorialId.modo(this) == m) "✓ Em uso. " else "") + Modos.descricao(m) }) { definirModo(m) }
        }
        TelaDeAjustes(this, versaoDoApp(), listOf(TelaDeAjustes.Secao("Escolha um modo", itens)), "COMO USAR A ${Marca.nomeMaiusculo}").show()
    } catch (e: Exception) {
        Registro.anotar(this, "modos", "abrir: ${e.javaClass.simpleName} ${e.message}")
        aviso("Não consegui abrir essa tela agora.")
    }
}

/** Cada passo roda separado: se um falhar (permissão, serviço), os outros e o app continuam. */
private fun MainActivity.passo(nome: String, f: () -> Unit) {
    try { f() } catch (e: Throwable) { Registro.anotar(this, "modos", "$nome: ${e.javaClass.simpleName} ${e.message}") }
}

internal fun MainActivity.definirModo(modo: String) {
    if (modo !in VetorialId.MODOS) return
    prefs.edit().putString(VetorialId.PREF_MODO, modo).apply()
    val (escutaAberta, escutaFundo) = Modos.efeito(modo)
    // desliga o que o modo novo não usa
    passo("desligar escuta") { if (!escutaAberta && vigiliaLigada()) { prefs.edit().putBoolean(PREF_VIGILIA, false).apply(); pararVigilia() } }
    passo("desligar fundo") { if (!escutaFundo && prefs.getBoolean(PREF_FUNDO, false)) tratarMenu(MENU_FUNDO) }
    // liga o que ele usa (o aviso do microfone e os pedidos de permissão ficam nos caminhos que já existiam)
    passo("ligar escuta") { if (escutaAberta && !vigiliaLigada()) tratarMenu(MENU_VIGILIA) }
    passo("ligar fundo") { if (escutaFundo && !prefs.getBoolean(PREF_FUNDO, false)) tratarMenu(MENU_FUNDO) }
    passo("diário") { Diario.anotar(this, "Modo de uso", "Modo \"${VetorialId.ROTULOS_MODO[modo]}\" escolhido.", "tela", true) }
    passo("estado") { mudarEstadoOcioso() }
    passo("tela") { ajustes?.atualizar() }
    aviso(if (modo == "silencioso") "Modo: silencioso. Ao abrir o app você vai direto para a Central da loja; para voltar ao chat, escolha \"Conversa direta\"."
          else "Modo: ${VetorialId.ROTULOS_MODO[modo]}.")
    passo("batimento") { BatimentoId.agora(this) }
}
