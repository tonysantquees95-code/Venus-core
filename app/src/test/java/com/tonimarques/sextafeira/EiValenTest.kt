package com.tonimarques.sextafeira

import org.junit.Assert.assertEquals
import org.junit.Test

class EiValenTest {
    @Test fun chamaPeloNomeNovoEPeloAntigo() {
        for (f in listOf("Ei Valen, toca pagode", "ei valem, toca pagode", "Ei Mayvis AI, toca pagode", "Ei Valenial AI, toca pagode", "Ei Vênus, toca pagode", "Ei May, toca pagode", "Ei Mavis, toca pagode", "ei Mavis AI, toca pagode", "Ei Mayvis, toca pagode")) {
            assertEquals(f, "toca pagode", Cerebro.pedidoPorNome(f, exigirChamada = true))
        }
        // "valem" sozinho é palavra comum: não pode acordar sem o "ei"
        assertEquals(null, Cerebro.pedidoPorNome("valem a pena esses produtos"))
        // "may" e "mavis" sozinhos, no meio de uma frase, não acordam
        assertEquals(null, Cerebro.pedidoPorNome("the may day is today", exigirChamada = true))
    }
}
