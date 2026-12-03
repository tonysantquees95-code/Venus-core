package com.tonimarques.sextafeira

import org.junit.Assert.assertEquals
import org.junit.Test

class EiValenTest {
    @Test fun chamaPeloNomeNovoEPeloAntigo() {
        for (f in listOf("Ei Valen, toca pagode", "ei valem, toca pagode", "Ei Valeny AI, toca pagode", "Ei Valenial AI, toca pagode", "Ei Vênus, toca pagode")) {
            assertEquals(f, "toca pagode", Cerebro.pedidoPorNome(f, exigirChamada = true))
        }
        // "valem" sozinho é palavra comum: não pode acordar sem o "ei"
        assertEquals(null, Cerebro.pedidoPorNome("valem a pena esses produtos"))
    }
}
