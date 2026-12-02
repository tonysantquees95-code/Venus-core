package com.tonimarques.sextafeira

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class EiValenTest {
    @Test fun eiValenAtiva() {
        for (f in listOf("ei valen", "Ei, Valen", "oi valen", "hey valen", "ei valem", "ei valen ai", "valen ativar")) {
            assertTrue(f, Cerebro.pareceAtivacao(f))
        }
    }

    @Test fun palavraComumSemChamadaNaoAtiva() {
        for (f in listOf("vale", "valem dois reais", "vale a pena ver", "isso não vale", "e vale muito", "aí vale a pena")) {
            assertFalse(f, Cerebro.pareceAtivacao(f, soNome = true))
        }
    }

    @Test fun pedidoVemJuntoDaChamada() {
        assertEquals("", Cerebro.pedidoPorNome("ei valen"))
        assertEquals("", Cerebro.pedidoPorNome("ei valen ai"))
        assertEquals("aumentar o volume", Cerebro.pedidoPorNome("valen aumentar o volume"))
        assertEquals("coloca a música tal", Cerebro.pedidoPorNome("Ei, Valen, coloca a música tal"))
    }
}
