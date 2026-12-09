package com.tonimarques.sextafeira

import org.junit.Assert.assertEquals
import org.junit.Test

class IdentidadeDaLojaTest {
    @Test fun corAceitaAtalhosEDevolveVazioSeInvalida() {
        assertEquals("#7c3aed", Perfil.corValida(" #7C3AED "))
        assertEquals("", Perfil.corValida("azul"))
        assertEquals("#ff00aa", Perfil.normalizarHex("f0a"))
        assertEquals("#12abef", Perfil.normalizarHex("#12ABEF"))
        assertEquals("", Perfil.normalizarHex("#12"))
    }

    @Test fun contatosSaemLimpos() {
        assertEquals("51999998888", Perfil.soNumeros("(51) 99999-8888"))
        assertEquals("minha.loja", Perfil.limparInstagram("https://www.instagram.com/@minha.loja/?hl=pt"))
        assertEquals("minha_loja", Perfil.limparInstagram("@minha_loja"))
    }
}
