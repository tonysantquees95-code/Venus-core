package com.tonimarques.sextafeira

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import java.util.Calendar

class VariedadeDePostsTest {
    private val V = VariedadeDePosts

    private fun quando(dia: Int, hora: Int = 19) = Calendar.getInstance().apply { clear(); set(2026, Calendar.DECEMBER, dia, hora, 0) }.timeInMillis
    private fun diaDoMes(t: Long) = Calendar.getInstance().apply { timeInMillis = t }.get(Calendar.DAY_OF_MONTH)
    private fun pedido(id: Long, titulo: String, legenda: String, dia: Int = 1, tipo: String = "feed", produto: String? = null) =
        VariedadeDePosts.Pedido(id, titulo, legenda, tipo, produto, quando(dia))

    private val ctx = VariedadeDePosts.Contexto("Blusa Canelada", "Blusas", "moda feminina", "Porto Alegre (RS)", "Ana Modas")

    @Test fun classifica() {
        assertEquals(VariedadeDePosts.Tipo.OFERTA, V.classificar("Semana especial", "Tudo com 20% off até sábado"))
        assertEquals(VariedadeDePosts.Tipo.OFERTA, V.classificar("Vestido", "Por R$ 139,90, chame no WhatsApp"))
        assertEquals(VariedadeDePosts.Tipo.DICA, V.classificar("Dica de cuidado", "Lave do avesso."))
        assertEquals(VariedadeDePosts.Tipo.PERGUNTA, V.classificar("Cores", "Qual cor combina mais com você? Conta pra gente"))
        assertEquals(VariedadeDePosts.Tipo.BASTIDOR, V.classificar("Bastidores", "Embalando os pedidos de hoje"))
        assertEquals(VariedadeDePosts.Tipo.PRODUTO, V.classificar("Chegou a blusa", "Macia e leve. Link na bio. #oferta"))
    }

    @Test fun sempreCincoHashtags() {
        for (legenda in listOf("Chegou!", "Chegou! #a1b #moda", "Chegou! #um1 #dois #tres #quatro #cinco #seis #sete #oito")) {
            val r = V.comCincoHashtags(legenda, ctx)
            assertEquals(r, 5, V.hashtagsDe(r).size)
            assertEquals(r, 5, r.count { it == '#' })
            assertTrue(r.startsWith("Chegou!"))
            val tags = V.hashtagsDe(r)
            assertTrue(r, tags.containsAll(listOf("blusacanelada", "portoalegre", "anamodas")))
        }
        val semNada = V.comCincoHashtags("Oi", VariedadeDePosts.Contexto(marca = "sua loja"))
        assertEquals(5, V.hashtagsDe(semNada).size)
        assertFalse(semNada.contains("#sualoja"))
    }

    @Test fun aplicarDeNovoNaoMudaENaoRepeteOConjunto() {
        val uma = V.comCincoHashtags("Chegou! #lookdodia #estilo #verao", ctx)
        assertEquals(uma, V.comCincoHashtags(uma, ctx))
        val outra = V.comCincoHashtags("Chegou! #lookdodia #estilo #verao", ctx, listOf(V.hashtagsDe(uma).toSet()))
        assertNotEquals(V.hashtagsDe(uma).toSet(), V.hashtagsDe(outra).toSet())
        assertEquals(5, V.hashtagsDe(outra).size)
    }

    @Test fun reconheceParecidos() {
        assertTrue(V.tituloParecido("Looks de verão leves", "Looks leves de verão"))
        assertFalse(V.tituloParecido("Looks de verão", "Cuidado com a roupa"))
        assertTrue(V.mesmoComeco("Você já conhece nossa blusa nova?", "Você já conhece nossa calça?"))
        assertFalse(V.mesmoComeco("Chegou a blusa", "Chegou o vestido"))
    }

    @Test fun umPorDiaEmCadaLugar() {
        val plano = V.planejar(
            listOf(
                pedido(1, "Blusa macia", "Macia e leve para o dia."),
                pedido(2, "Calça reta", "Reta e confortável no trabalho."),
                pedido(3, "Enquete de cores", "Qual cor você prefere?", tipo = "story"),
            ), emptyList(),
        )
        assertEquals(3, plano.marcados.size)
        val feed = plano.marcados.filter { it.pedido.tipoPost == "feed" }.map { diaDoMes(it.quando) }
        assertEquals(listOf(1, 2), feed)
        assertEquals(1, diaDoMes(plano.marcados.first { it.pedido.tipoPost == "story" }.quando))
    }

    @Test fun respeitaOQueJaEstaProgramado() {
        val historico = listOf(VariedadeDePosts.Publicado(quando(1), "feed", "Outro assunto qualquer aqui."))
        val plano = V.planejar(listOf(pedido(1, "Blusa macia", "Macia e leve para o dia.")), historico)
        assertEquals(2, diaDoMes(plano.marcados.single().quando))
    }

    @Test fun mesmoProdutoSoDepoisDeSeteDias() {
        val plano = V.planejar(
            listOf(
                pedido(1, "Blusa macia", "Macia e leve para o dia.", produto = "Blusa Canelada"),
                pedido(2, "Combinações para sábado", "Três jeitos de vestir no fim de semana.", produto = "blusa canelada"),
            ), emptyList(),
        )
        assertEquals(listOf(1, 8), plano.marcados.map { diaDoMes(it.quando) })
    }

    @Test fun noMaximoUmaOfertaACadaTres() {
        val plano = V.planejar(
            listOf(
                pedido(1, "Oferta blusa", "Blusa em promoção hoje."),
                pedido(2, "Desconto na calça", "Aproveite o desconto desta semana."),
                pedido(3, "Dica de lavagem", "Lave sempre do avesso.", dia = 2),
                pedido(4, "Cor preferida", "Qual cor combina com você?", dia = 3),
                pedido(5, "Bastidores", "Embalando os pedidos com carinho.", dia = 4),
                pedido(6, "Liquidação de vestidos", "Vestidos na liquidação."),
            ), emptyList(),
        )
        val tipos = plano.marcados.map { it.pedido.tipo }
        tipos.windowed(3).forEach { janela -> assertTrue("$tipos", janela.count { it == VariedadeDePosts.Tipo.OFERTA } <= 1) }
        assertEquals(6, plano.marcados.size + plano.fora.size)
        assertTrue(plano.fora.all { it.motivo.contains("oferta") })
    }

    @Test fun soOfertasEntraUmaSo() {
        val plano = V.planejar(
            listOf(pedido(1, "Oferta blusa", "Blusa em promoção hoje."), pedido(2, "Desconto na calça", "Aproveite o desconto desta semana.")),
            emptyList(),
        )
        assertEquals(1, plano.marcados.size)
        assertEquals(1, plano.fora.size)
    }

    @Test fun parecidaFicaDeForaEIdRepetidoNaoDuplica() {
        val a = pedido(1, "Looks de verão leves", "Chegou coisa nova na loja hoje.")
        val plano = V.planejar(listOf(a, a, pedido(2, "Looks leves de verão", "Outra conversa totalmente diferente.")), emptyList())
        assertEquals(1, plano.marcados.size)
        assertTrue(plano.fora.single().motivo.startsWith("Parecida com"))
    }
}
