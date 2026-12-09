package com.tonimarques.sextafeira

import android.text.InputType

/** Paletas sugeridas (cor principal, cor de apoio): ponto de partida; dá para digitar qualquer código #RRGGBB. */
internal object PaletasDaLoja {
    val LISTA: List<Triple<String, String, String>> = listOf(
        Triple("Violeta", "#7c3aed", "#f5f3ff"),
        Triple("Rosa", "#e11d48", "#fff1f2"),
        Triple("Azul", "#2563eb", "#eff6ff"),
        Triple("Verde", "#059669", "#ecfdf5"),
        Triple("Laranja", "#ea580c", "#fff7ed"),
        Triple("Grafite", "#111827", "#f59e0b"),
    )
}

/**
 * Minha loja › Identidade da loja: logo, cor principal, cor de apoio, WhatsApp e Instagram da loja aberta.
 * É a mesma identidade da web (viaja pelo Vetorial ID) e sai nos recibos, no panfleto, no cartão e na vitrine.
 */
internal fun MainActivity.identidadeDaLoja() {
    val f = Formulario(this, "Identidade da loja", "Logo, cores e contatos da loja ${Perfil.loja}")
    val logo = GeradorDeCatalogo.arquivoDoLogo(this)
    f.cartao("Logo")
    f.adicionar(f.aviso(if (logo.exists()) "Logo da loja ✓ (PNG com fundo transparente fica melhor)" else "Sem logo ainda. Prefira PNG com fundo transparente."), 2)
    f.adicionar(f.botao(if (logo.exists()) "Trocar o logo" else "Escolher o logo") { f.fechar(); escolherLogo() }, 8)

    f.cartao("Cores")
    val tipoCor = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_CAP_CHARACTERS or InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS
    val (bCor, campoCor) = f.campo("Cor principal (código)", Perfil.cor, "#7C3AED", tipoCor)
    val (bApoio, campoApoio) = f.campo("Cor de apoio (código)", Perfil.corApoio, "#F5F3FF", tipoCor)
    val situacao = f.aviso()
    fun mostrarSituacao() {
        val c = Perfil.normalizarHex(campoCor.text.toString()); val a = Perfil.normalizarHex(campoApoio.text.toString())
        situacao.text = "Em uso: principal ${c.ifBlank { "—" }} · apoio ${a.ifBlank { "—" }}"
    }
    f.adicionar(f.aviso("Ideias (toque para usar as duas cores):"), 2)
    PaletasDaLoja.LISTA.chunked(2).forEach { par ->
        fun botaoDe(t: Triple<String, String, String>) = f.botao(t.first) {
            campoCor.setText(t.second.uppercase()); campoApoio.setText(t.third.uppercase()); mostrarSituacao()
        }
        f.lado(botaoDe(par[0]), botaoDe(par[1]))
    }
    f.adicionar(bCor, 8)
    f.adicionar(bApoio, 8)
    mostrarSituacao()
    f.adicionar(situacao, 4)

    f.cartao("Contatos nos materiais")
    val (bZap, zap) = f.campo("WhatsApp da loja", DadosDaLoja.telefoneBonito(Perfil.whatsapp), "(51) 99999-9999", InputType.TYPE_CLASS_PHONE)
    val (bIg, ig) = f.campo("Instagram da loja (sem o @)", Perfil.instagram, "minhaloja", InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS)
    f.adicionar(bZap, 8)
    f.adicionar(bIg, 8)

    f.acoes(
        f.botao("Salvar", primario = true) {
            val c = campoCor.text.toString().trim(); val a = campoApoio.text.toString().trim()
            val cOk = if (c.isBlank()) "" else Perfil.normalizarHex(c)
            val aOk = if (a.isBlank()) "" else Perfil.normalizarHex(a)
            if ((c.isNotBlank() && cOk.isBlank()) || (a.isNotBlank() && aOk.isBlank())) return@botao aviso("Use um código de cor como #7C3AED.")
            Perfil.salvarIdentidade(this, cOk, aOk, zap.text.toString(), ig.text.toString())
            DadosDaLoja.lembrar(prefs, DadosDaLoja.PREF_WHATSAPP, Perfil.whatsapp)
            // a vitrine pública usa a mesma identidade (cor, cor de apoio e logo); sem acesso ou sem vitrine, só segue sem ela
            Thread {
                try {
                    val corpo = org.json.JSONObject().put("corApoio", Perfil.corApoio).put("logoDados", GeradorDeCatalogo.logoParaSincronia(this) ?: "")
                    if (Perfil.cor.isNotBlank()) corpo.put("cor", Perfil.cor)
                    Nuvem.pedir(this, "PUT", "/loja/vitrine", corpo)
                } catch (e: Exception) {
                }
            }.start()
            f.fechar()
            ajustes?.atualizar()
            responder("Identidade salva. Ela já vale nos recibos e no panfleto, e aparece na web e no computador pelo seu Vetorial ID.")
        },
        f.botao("Voltar") { f.fechar() },
    )
    f.mostrar()
}
