package com.tonimarques.sextafeira

import android.content.Context

/**
 * Quem usa a Mayvis AI: o dono, a loja e a cidade. Fica nos ajustes ("Perfil do dono e da loja") para a mesma
 * Mayvis AI servir a outros lojistas; os textos das IAs e os avisos usam estes campos no lugar de nomes fixos.
 * Os valores padrão são os da primeira loja (assim nada muda para quem já usa).
 */
object Perfil {

    /** O perfil é um arquivo por loja: "perfil" na principal e "perfil_<id>" nas extras (ver Lojas). */
    private fun arquivo(ctx: Context) = Lojas.arquivoDoPerfil(ctx)

    @Volatile var dono: String = "Toni"
        private set
    @Volatile var loja: String = "Desejo de Intimidade"
        private set
    @Volatile var cidade: String = "Porto Alegre"
        private set
    @Volatile var uf: String = "RS"
        private set
    /** Endereço do site da loja (o da Desejo de Intimidade é no Floot). */
    @Volatile var site: String = "https://desejo-de-intimidade.tonysantquees95.workers.dev"
        private set
    /** O ramo da loja, como aparece nos textos das IAs. */
    @Volatile var ramo: String = "moda íntima e sex shop"
        private set
    /** Identidade visual da loja (a mesma da web): cor principal e cor de apoio em #RRGGBB, ou vazio se ainda não escolheu. */
    @Volatile var cor: String = ""
        private set
    @Volatile var corApoio: String = ""
        private set
    /** Contatos que saem nos materiais: WhatsApp (só números, com DDD) e Instagram (sem o @). */
    @Volatile var whatsapp: String = ""
        private set
    @Volatile var instagram: String = ""
        private set
    /** Pagamento, frete, retirada, envio, trocas, atendimento e restrições, em campos (ver RegrasDeVenda). */
    @Volatile var regras: RegrasDeVenda = RegrasDeVenda()
        private set
    /** Desconto no Pix, em %, usado nos preços que a Mayvis AI passa para as clientes. */
    val pixPorcento: Int get() = regras.descontoDoPix
    /** false = loja nova que ainda não preencheu as regras: a Mayvis AI não promete nada sobre venda. */
    @Volatile var regrasConfiguradas: Boolean = true
        private set
    /** As regras em texto, para as IAs: o que a Mayvis AI pode prometer às clientes. */
    val regrasDeVenda: String get() = if (regrasConfiguradas) regras.texto() else NAO_CONFIGURADAS

    const val NAO_CONFIGURADAS = "a loja ainda não preencheu as regras de venda. Não prometa formas de pagamento, descontos, parcelas, " +
        "frete, prazos, retirada nem trocas; diga com gentileza que a equipe confirma esses detalhes."

    /**
     * O bloco que entra no prompt de sistema das IAs (Groq, Cloudflare, Gemini): quem é a loja, as regras de venda
     * e o que a loja não informou. Montado na hora de cada pedido, a partir do que o dono preencheu nos ajustes.
     */
    fun injecao(): String = buildString {
        append("Perfil da loja (preenchido pelo dono nos ajustes; sobre a loja, use só isto):\n")
        append("- Loja: $loja" + (if (ramo.isNotBlank()) " ($ramo)" else "") + (if (cidade.isNotBlank()) ", em $cidade" + (if (uf.isNotBlank()) "/$uf" else "") else "") +
            (if (site.isNotBlank()) ". Site: $site" else "") + ".\n")
        append("- Regras de venda: $regrasDeVenda\n")
        val faltam = if (regrasConfiguradas) regras.faltando() else emptyList()
        if (faltam.isNotEmpty()) append("- Não informado pela loja: ${faltam.joinToString(", ")}. Se perguntarem, diga que a equipe confirma.\n")
        append("- Nunca prometa desconto, frete, prazo ou condição que não esteja aqui.")
    }

    /** O site da primeira loja: é ele que mantém o que é só dela (stories já ligados, estudos pessoais). */
    const val SITE_DA_PRIMEIRA_LOJA = "https://desejo-de-intimidade.tonysantquees95.workers.dev"
    val primeiraLoja: Boolean get() = site == SITE_DA_PRIMEIRA_LOJA

    /** Só lojas deste ramo recebem textos de bem-estar íntimo, lingerie e produtos adultos. */
    val ramoIntimo: Boolean get() = ehRamoIntimo(ramo)

    fun ehRamoIntimo(ramo: String): Boolean = RAMO_INTIMO.containsMatchIn(ComandosLocais.normalizar(ramo))

    private val RAMO_INTIMO = Regex("sex[ -]?shop|moda intima|lingerie|erotic|bem[ -]estar intimo|produtos? (intimos?|adultos?)|artigos? adultos?")

    /** A loja marcou "embalagem discreta" nas regras de venda: só então a Mayvis AI fala em discrição na entrega. */
    val entregaDiscreta: Boolean get() = regrasConfiguradas && regras.embalagemDiscreta

    /** "loja online de moda íntima e sex shop", "loja de roupas" (sem site) ou só "loja", conforme o que foi preenchido. */
    fun descricaoDaLoja(): String = (if (site.isNotBlank()) "loja online" else "loja") + (if (ramo.isNotBlank()) " de $ramo" else "")

    /** Uma frase sobre o dono (rotina, trabalho), usada no estudo de saberes. */
    @Volatile var sobre: String = "mora em Porto Alegre e trabalha num hotel"
        private set

    fun carregar(ctx: Context) {
        val p = ctx.getSharedPreferences(arquivo(ctx), Context.MODE_PRIVATE)
        // ao trocar de loja, o que não estiver salvo nesta volta ao padrão (não herda o da loja anterior)
        dono = "Toni"; loja = "Desejo de Intimidade"; cidade = "Porto Alegre"; uf = "RS"
        site = "https://desejo-de-intimidade.tonysantquees95.workers.dev"; ramo = "moda íntima e sex shop"
        sobre = "mora em Porto Alegre e trabalha num hotel"; regras = RegrasDeVenda()
        cor = ""; corApoio = ""; whatsapp = ""; instagram = ""
        // quem já usava a Mayvis AI (memória ou chave salva) fica com os dados da primeira loja; instalação nova começa neutra
        val origem = p.getString("origem", null) ?: run {
            val antigo = !Lojas.extraAberta(ctx) && (ctx.getDatabasePath("sexta.db").exists() ||
                ctx.getSharedPreferences("config", Context.MODE_PRIVATE).contains("chave") ||
                ctx.getSharedPreferences("loja", Context.MODE_PRIVATE).contains("email"))
            (if (antigo) "herdado" else "novo").also { p.edit().putString("origem", it).apply() }
        }
        if (origem == "novo") {
            dono = "chefe"; loja = "sua loja"; cidade = ""; uf = ""; site = ""; ramo = ""; sobre = ""
            regras = RegrasDeVenda.VAZIA
        }
        regrasConfiguradas = origem == "herdado" || p.contains("regras_json")
        p.getString("dono", null)?.takeIf { it.isNotBlank() }?.let { dono = it }
        p.getString("loja", null)?.takeIf { it.isNotBlank() }?.let { loja = it }
        p.getString("cidade", null)?.takeIf { it.isNotBlank() }?.let { cidade = it }
        p.getString("uf", null)?.takeIf { it.isNotBlank() }?.let { uf = it }
        p.getString("sobre", null)?.let { sobre = it }
        cor = corValida(p.getString("cor", "").orEmpty()); corApoio = corValida(p.getString("cor_apoio", "").orEmpty())
        whatsapp = soNumeros(p.getString("whatsapp", "").orEmpty()); instagram = limparInstagram(p.getString("instagram", "").orEmpty())
        p.getString("site", null)?.takeIf { it.isNotBlank() }?.let { site = normalizarSite(it) }
        p.getString("ramo", null)?.takeIf { it.isNotBlank() }?.let { ramo = it }
        regras = RegrasDeVenda.ler(p.getString("regras_json", null)).let { r ->
            if (p.contains("regras_json")) r
            else if (origem == "novo") RegrasDeVenda.VAZIA
            // versão 1.133/1.134 guardava texto livre e o Pix à parte: vira observações e o campo do Pix
            else r.copy(
                pixDescontoPct = if (p.contains("pix")) p.getInt("pix", 5).coerceIn(0, 50) else r.pixDescontoPct,
                observacoes = p.getString("regras", null)?.takeIf { it.isNotBlank() && !it.startsWith("entrega discreta para todo o Brasil pelos Correios") }.orEmpty(),
            )
        }
    }

    /** "#7C3AED" → "#7c3aed"; qualquer outra coisa vira vazio. */
    fun corValida(t: String): String = if (Regex("^#[0-9a-fA-F]{6}$").matches(t.trim())) t.trim().lowercase() else ""

    /** Aceita "#abc", "abc" e "#aabbcc"; devolve "#aabbcc" ou vazio se não for uma cor. */
    fun normalizarHex(t: String): String {
        val v = t.trim().removePrefix("#").lowercase()
        if (Regex("^[0-9a-f]{3}$").matches(v)) return "#" + v.map { "$it$it" }.joinToString("")
        return if (Regex("^[0-9a-f]{6}$").matches(v)) "#$v" else ""
    }

    fun soNumeros(t: String): String = t.filter { it.isDigit() }.take(15)

    /** "@minha.loja", "instagram.com/minha.loja/?hl=pt" → "minha.loja". */
    fun limparInstagram(t: String): String =
        t.trim().replace(Regex("^https?://(www\\.)?instagram\\.com/", RegexOption.IGNORE_CASE), "").substringBefore("/").substringBefore("?").substringBefore("#")
            .trimStart('@').filter { it.isLetterOrDigit() || it == '.' || it == '_' }.take(30)

    /** Cor principal como número do Android, ou null se a loja ainda não escolheu. */
    fun corInt(): Int? = cor.takeIf { it.isNotBlank() }?.let { try { android.graphics.Color.parseColor(it) } catch (e: Exception) { null } }
    fun corApoioInt(): Int? = corApoio.takeIf { it.isNotBlank() }?.let { try { android.graphics.Color.parseColor(it) } catch (e: Exception) { null } }

    /** Identidade da loja aberta: vale no celular e no computador pelo Vetorial ID. Campo vazio = tira. */
    fun salvarIdentidade(ctx: Context, cor: String, apoio: String, whatsapp: String, instagram: String) {
        ctx.getSharedPreferences(arquivo(ctx), Context.MODE_PRIVATE).edit()
            .putString("cor", corValida(cor)).putString("cor_apoio", corValida(apoio))
            .putString("whatsapp", soNumeros(whatsapp)).putString("instagram", limparInstagram(instagram)).apply()
        carregar(ctx)
        Diario.anotar(ctx, "perfil", "Identidade da loja atualizada: cores e contatos", "tela")
    }

    /** "minhaloja.com.br/" → "https://minhaloja.com.br". */
    fun normalizarSite(t: String): String {
        val s = t.trim().removeSuffix("/")
        if (s.isEmpty()) return "" // loja sem site
        val url = if (s.startsWith("http://") || s.startsWith("https://")) s.replace("http://", "https://") else "https://$s"
        // a loja saiu do Floot para o Cloudflare: o endereço antigo salvo no celular vira o novo
        return url.replace("desejo-de-intimidade.floot.app", "desejo-de-intimidade.tonysantquees95.workers.dev")
    }

    /** Dados da loja (site, ramo e regras de venda em campos). Leva as regras para a memória e para o site. */
    fun salvarLoja(ctx: Context, site: String, ramo: String, novas: RegrasDeVenda) {
        ctx.getSharedPreferences(arquivo(ctx), Context.MODE_PRIVATE).edit()
            .putString("site", normalizarSite(site)).putString("ramo", ramo.trim())
            .putString("regras_json", novas.json(ramo.trim()).toString())
            .remove("regras").remove("pix")
            .apply()
        carregar(ctx)
        Consciencia.esquecerRetrato()
        Diario.anotar(ctx, "perfil", "Regras de venda atualizadas: $site, $ramo, " + (if (regras.aceitaPix) "Pix $pixPorcento%" else "sem Pix") + ", " + (if (regras.aceitaCartao) "${regras.cartaoParcelasMax}x no cartão" else "sem cartão"), "tela")
    }

    /** "Porto Alegre, RS" ou "Porto Alegre RS" → cidade e UF. */
    fun separarCidade(t: String): Pair<String, String> {
        val m = Regex("^(.*?)[,\\s/-]+([A-Za-z]{2})$").find(t.trim())
        return if (m != null) m.groupValues[1].trim() to m.groupValues[2].uppercase() else t.trim() to ""
    }

    fun salvar(ctx: Context, dono: String, loja: String, cidadeComUf: String, sobre: String) {
        val (c, u) = separarCidade(cidadeComUf)
        ctx.getSharedPreferences(arquivo(ctx), Context.MODE_PRIVATE).edit()
            .putString("dono", dono.trim()).putString("loja", loja.trim())
            .putString("cidade", c).putString("uf", u).putString("sobre", sobre.trim())
            .apply()
        carregar(ctx)
        Consciencia.esquecerRetrato()
        Diario.anotar(ctx, "perfil", "Perfil atualizado: ${this.dono}, ${this.loja}, ${this.cidade}${if (this.uf.isNotBlank()) "/${this.uf}" else ""}", "tela")
    }

    /** O cadastro da empresa que viaja com o Vetorial ID (celular, computador, outro celular). Sem chaves de IA nem senhas. */
    fun paraSincronia(ctx: Context): org.json.JSONObject? {
        val p = ctx.getSharedPreferences(arquivo(ctx), Context.MODE_PRIVATE)
        // instalação nova que ainda não preencheu nada não manda um cadastro vazio por cima do que já existe na conta
        if (p.getString("origem", "novo") == "novo" && !p.contains("loja") && !p.contains("regras_json") && !p.contains("cor")) return null
        val doc = org.json.JSONObject().put("dono", dono).put("loja", loja).put("cidade", cidade).put("uf", uf).put("sobre", sobre)
            .put("site", site).put("ramo", ramo).put("regras", regras.json(ramo)).put("regrasConfiguradas", regrasConfiguradas)
            .put("cor", cor).put("corApoio", corApoio).put("whatsapp", whatsapp).put("instagram", instagram)
        GeradorDeCatalogo.logoParaSincronia(ctx)?.let { doc.put("logo", it) }
        return doc
    }

    fun aplicarSincronia(ctx: Context, v: org.json.JSONObject) {
        val e = ctx.getSharedPreferences(arquivo(ctx), Context.MODE_PRIVATE).edit()
        for (campo in listOf("dono", "loja", "cidade", "uf", "sobre", "ramo")) if (v.has(campo)) e.putString(campo, v.optString(campo))
        if (v.has("site")) e.putString("site", normalizarSite(v.optString("site")))
        v.optJSONObject("regras")?.let { e.putString("regras_json", it.toString()).remove("regras").remove("pix") }
        if (v.has("cor")) e.putString("cor", corValida(v.optString("cor")))
        if (v.has("corApoio")) e.putString("cor_apoio", corValida(v.optString("corApoio")))
        if (v.has("whatsapp")) e.putString("whatsapp", soNumeros(v.optString("whatsapp")))
        if (v.has("instagram")) e.putString("instagram", limparInstagram(v.optString("instagram")))
        e.apply()
        // logo da web: só entra quando vem preenchido (um logo vazio lá não apaga o que está aqui)
        v.optString("logo").takeIf { it.startsWith("data:image/") }?.let { GeradorDeCatalogo.aplicarLogoSincronizado(ctx, it) }
        carregar(ctx)
        Consciencia.esquecerRetrato()
    }

    fun resumo(): String = "$dono · $loja · $cidade${if (uf.isNotBlank()) "/$uf" else ""}"
}
