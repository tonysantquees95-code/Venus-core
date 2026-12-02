package com.tonimarques.sextafeira

import java.util.Calendar

/**
 * Regras das ideias de post (lógica pura, testada em VariedadeDePostsTest):
 *  - sempre 5 hashtags ligadas ao post (produto, tema, ramo, cidade e marca);
 *  - na programação em lote: no máximo 1 post no feed e 1 story por dia, o mesmo produto só depois de 7 dias,
 *    no máximo 1 oferta a cada 3 posts e nada de título ou começo de legenda parecido.
 * A mesma regra existe no computador (venus-apps/.../empresa/variedade.ts): mudou aqui, mude lá.
 */
object VariedadeDePosts {

    const val HASHTAGS = 5
    const val DIAS_ENTRE_O_MESMO_PRODUTO = 7
    /** Em quantos posts seguidos cabe no máximo uma oferta. */
    const val JANELA_DA_OFERTA = 3
    private const val HORIZONTE_DIAS = 60

    enum class Tipo(val rotulo: String) { OFERTA("Oferta"), DICA("Dica"), PERGUNTA("Pergunta"), BASTIDOR("Bastidor"), PRODUTO("Produto") }

    private val OFERTA = Regex("r\\$|\\b(ofertas?|promocao|promocoes|promo|descontos?|liquidacao|cupom|frete gratis|black friday|queima|leve \\d|imperdivel)\\b|\\d+ ?% ?(off|de desconto)")
    private val BASTIDOR = Regex("\\b(bastidores?|por tras|nosso dia|dia a dia da loja|embalando|preparando os pedidos|como (a gente )?(prepara|embala)|nossa historia|quem somos)\\b")
    private val DICA = Regex("\\b(dicas?|como (escolher|usar|cuidar|combinar|guardar|lavar|montar)|passo a passo|voce sabia|aprenda|guia)\\b")
    private val PERGUNTA = Regex("\\b(enquete|qual (e )?(o |a )?(seu|sua)|voce prefere|conta (pra|para) (a )?gente|me conta|responde (aqui|nos comentarios))\\b")

    private fun limpo(t: String) = semAcento(t.lowercase())

    private fun semAcento(t: String) = java.text.Normalizer.normalize(t, java.text.Normalizer.Form.NFD).replace(Regex("\\p{Mn}+"), "")

    fun classificar(titulo: String, legenda: String): Tipo {
        val corpo = semHashtags(legenda)
        val t = limpo("$titulo\n$corpo")
        val primeira = limpo(corpo).trim().split(Regex("(?<=[.!?])\\s|\\n"), limit = 2).first()
        return when {
            OFERTA.containsMatchIn(t) -> Tipo.OFERTA
            BASTIDOR.containsMatchIn(t) -> Tipo.BASTIDOR
            DICA.containsMatchIn(t) -> Tipo.DICA
            PERGUNTA.containsMatchIn(t) || primeira.trim().endsWith("?") || titulo.trim().endsWith("?") -> Tipo.PERGUNTA
            else -> Tipo.PRODUTO
        }
    }

    // ------------------------------------------------------------------ hashtags
    private val MARCA_HASHTAG = Regex("#[\\p{L}\\p{M}\\p{N}_]+")
    private val RESERVA = listOf("lojaonline", "comprelocal", "pequenosnegocios", "novidades", "apoielocal", "empreendedorismo", "compreonline")
    /** Nomes de preenchimento que não podem virar hashtag. */
    private val NOMES_VAZIOS = setOf("sualoja", "minhaloja", "aloja", "loja")

    fun semHashtags(legenda: String): String = legenda.replace(MARCA_HASHTAG, "")
        .replace(Regex("[ \\t]+(?=\\n|$)"), "").replace(Regex("[ \\t]{2,}"), " ").replace(Regex("\\n{3,}"), "\n\n").trim()

    /** "Moda Feminina" → "modafeminina" (null se não der uma hashtag que preste). */
    fun comoHashtag(texto: String): String? {
        val t = limpo(texto).replace(Regex("[^a-z0-9]"), "")
        return t.takeIf { it.length in 3..30 && !it.all { c -> c.isDigit() } && it !in NOMES_VAZIOS }
    }

    fun hashtagsDe(legenda: String): List<String> =
        MARCA_HASHTAG.findAll(legenda).mapNotNull { comoHashtag(it.value.drop(1)) }.distinct().toList()

    /** De onde saem as hashtags que a Valenial AI completa. */
    data class Contexto(val produto: String? = null, val categoria: String? = null, val ramo: String = "", val cidade: String = "", val marca: String = "")

    /**
     * Devolve a legenda com exatamente [HASHTAGS] no fim: produto, cidade e marca (quando existem) e, no meio,
     * as que a IA escolheu para o post; o que faltar vem da categoria, do ramo e de uma lista geral.
     * [recentes]: conjuntos usados nos últimos posts; se sair igual a um deles, troca uma.
     */
    fun comCincoHashtags(legenda: String, c: Contexto, recentes: List<Set<String>> = emptyList()): String {
        val corpo = semHashtags(legenda)
        val daIa = hashtagsDe(legenda)
        val cidade = comoHashtag(c.cidade.split(Regex("[,(/]| - ")).first())
        val marca = comoHashtag(c.marca)
        val produto = c.produto?.let { comoHashtag(it) ?: comoHashtag(it.split(' ').take(2).joinToString(" ")) }
        val fixas = listOfNotNull(produto, cidade, marca).distinct()
        val doTema = daIa.filter { it !in fixas }
        val extras = (listOfNotNull(c.categoria?.let { comoHashtag(it) }, comoHashtag(c.ramo)) +
            c.ramo.split(Regex("[,/]| e ")).mapNotNull { comoHashtag(it) } + RESERVA).distinct()
        val meio = (doTema + extras).filter { it !in fixas }.distinct()
        val doMeio = meio.take(HASHTAGS - fixas.size).toMutableList()
        fun montar(): List<String> = listOfNotNull(produto) + doMeio.filter { it != produto } + listOfNotNull(cidade, marca).filter { it != produto }
        var tags = montar().distinct().take(HASHTAGS)
        if (recentes.any { it == tags.toSet() }) {
            val reserva = meio.filter { it !in tags }
            for (nova in reserva) {
                if (doMeio.isEmpty()) break
                doMeio[doMeio.lastIndex] = nova
                tags = montar().distinct().take(HASHTAGS)
                if (recentes.none { it == tags.toSet() }) break
            }
        }
        val linha = tags.joinToString(" ") { "#$it" }
        return if (corpo.isBlank()) linha else "$corpo\n\n$linha"
    }

    // ------------------------------------------------------------------ parecidos
    private val PALAVRAS_SEM_PESO = setOf("para", "pra", "com", "que", "uma", "umas", "uns", "dos", "das", "seu", "sua", "seus", "suas", "nos", "nas",
        "por", "mais", "como", "esta", "este", "essa", "esse", "hoje", "voce", "nossa", "nosso", "loja", "post", "story")

    private fun palavras(t: String): List<String> = limpo(t).split(Regex("[^a-z0-9]+")).filter { it.isNotBlank() }

    private fun miolo(t: String): Set<String> = palavras(t).filter { it.length >= 3 && it !in PALAVRAS_SEM_PESO }.toSet()

    fun tituloParecido(a: String, b: String): Boolean {
        val x = miolo(a)
        val y = miolo(b)
        if (x.isEmpty() || y.isEmpty()) return false
        val juntas = (x intersect y).size
        return juntas.toDouble() / (x union y).size >= 0.6
    }

    /** As primeiras palavras da legenda (sem hashtags, emojis e pontuação). */
    fun comecoDaLegenda(legenda: String): String = palavras(semHashtags(legenda)).take(4).joinToString(" ")

    fun mesmoComeco(a: String, b: String): Boolean {
        val x = comecoDaLegenda(a)
        return x.split(' ').size >= 3 && x == comecoDaLegenda(b)
    }

    // ------------------------------------------------------------------ plano do lote
    /** Um post que já existe (programado ou publicado nos últimos 30 dias). */
    data class Publicado(val quando: Long, val tipoPost: String, val legenda: String, val titulo: String = "", val produto: String? = null) {
        val tipo: Tipo get() = classificar(titulo, legenda)
    }

    /** Uma ideia escolhida para o lote; [desejado] é o dia e a hora sugeridos para ela. */
    data class Pedido(val id: Long, val titulo: String, val legenda: String, val tipoPost: String, val produto: String?, val desejado: Long) {
        val tipo: Tipo get() = classificar(titulo, legenda)
    }

    data class Marcado(val pedido: Pedido, val quando: Long) {
        fun comoPublicado() = Publicado(quando, pedido.tipoPost, pedido.legenda, pedido.titulo, pedido.produto)
    }

    data class Fora(val pedido: Pedido, val motivo: String)

    data class Plano(val marcados: List<Marcado>, val fora: List<Fora>)

    /** Número do dia no fuso do aparelho (para comparar datas). */
    fun dia(quando: Long): Long {
        val c = Calendar.getInstance().apply { timeInMillis = quando }
        return Math.floorDiv(quando + c.get(Calendar.ZONE_OFFSET) + c.get(Calendar.DST_OFFSET), 86_400_000L)
    }

    private fun maisDias(quando: Long, dias: Int): Long =
        Calendar.getInstance().apply { timeInMillis = quando; add(Calendar.DAY_OF_YEAR, dias) }.timeInMillis

    private fun mesmoProduto(a: String?, b: String?) = !a.isNullOrBlank() && !b.isNullOrBlank() && limpo(a) == limpo(b)

    private fun ofertaPerto(quando: Long, linha: List<Publicado>): Boolean {
        val ordem = linha.sortedBy { it.quando }
        val pos = ordem.count { it.quando <= quando }
        val vizinhos = ordem.subList(maxOf(0, pos - (JANELA_DA_OFERTA - 1)), minOf(ordem.size, pos + (JANELA_DA_OFERTA - 1)))
        return vizinhos.any { it.tipo == Tipo.OFERTA }
    }

    /** Por que este dia não serve, ou null se serve. */
    private fun impedimento(p: Pedido, quando: Long, linha: List<Publicado>): String? {
        val d = dia(quando)
        if (linha.any { it.tipoPost == p.tipoPost && dia(it.quando) == d })
            return "já tem ${if (p.tipoPost == "story") "um story" else "um post no feed"} nesse dia"
        if (linha.any { mesmoProduto(it.produto, p.produto) && Math.abs(dia(it.quando) - d) < DIAS_ENTRE_O_MESMO_PRODUTO })
            return "o produto ${p.produto} aparece com menos de $DIAS_ENTRE_O_MESMO_PRODUTO dias de diferença"
        if (p.tipo == Tipo.OFERTA && ofertaPerto(quando, linha)) return "ficaria muita oferta seguida (no máximo 1 a cada $JANELA_DA_OFERTA posts)"
        return null
    }

    /** O que uma mudança feita à mão contraria (a pessoa pode confirmar assim mesmo; é só aviso). */
    fun avisos(p: Pedido, quando: Long, outros: List<Publicado>): List<String> =
        listOfNotNull(impedimento(p, quando, outros)?.replaceFirstChar { it.uppercase() })

    private fun parecidoCom(p: Pedido, linha: List<Publicado>): Publicado? =
        linha.firstOrNull { (it.titulo.isNotBlank() && tituloParecido(p.titulo, it.titulo)) || mesmoComeco(p.legenda, it.legenda) }

    /**
     * Distribui os pedidos nos dias, sem repetir. As ofertas entram por último, encaixadas entre os outros posts.
     * O que não couber nas regras fica de fora, com o motivo.
     */
    fun planejar(pedidos: List<Pedido>, historico: List<Publicado>): Plano {
        val linha = historico.toMutableList()
        val marcados = mutableListOf<Marcado>()
        val fora = mutableListOf<Fora>()
        val ordem = pedidos.distinctBy { it.id }.sortedWith(compareBy<Pedido> { it.tipo == Tipo.OFERTA }.thenBy { it.desejado })
        for (p in ordem) {
            val igual = parecidoCom(p, linha)
            if (igual != null) {
                val com = igual.titulo.ifBlank { comecoDaLegenda(igual.legenda) + "…" }
                fora += Fora(p, "Parecida com “$com”. Gere outra ideia no lugar.")
                continue
            }
            var motivo = ""
            var achou: Long? = null
            for (d in 0 until HORIZONTE_DIAS) {
                val quando = maisDias(p.desejado, d)
                val i = impedimento(p, quando, linha)
                if (i == null) {
                    achou = quando
                    break
                }
                motivo = i
            }
            if (achou == null) {
                val dica = if (p.tipo == Tipo.OFERTA) " Troque por uma dica, pergunta ou bastidor." else ""
                fora += Fora(p, "Não achei um dia: $motivo.$dica")
            } else {
                val m = Marcado(p, achou)
                marcados += m
                linha += m.comoPublicado()
            }
        }
        return Plano(marcados.sortedBy { it.quando }, fora)
    }
}
