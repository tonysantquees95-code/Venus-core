package com.tonimarques.sextafeira

import org.junit.Assert.assertEquals
import org.junit.Test

class BloqueioTest {
    @Test fun motivoDesconhecidoViraTesteAcabou() {
        assertEquals("https://s/assinar.html?motivo=teste_acabou", Bloqueio.endereco("https://s", "x&y=1"))
        assertEquals("A sua assinatura venceu", Bloqueio.textos("assinatura_vencida").first)
    }
}
