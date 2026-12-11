package com.tonimarques.sextafeira

import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class PerfilESegurancaTest {
    @Test fun cidadeEEstado() {
        assertEquals("Porto Alegre" to "RS", Perfil.separarCidade("Porto Alegre, RS"))
        assertEquals("Caxias do Sul" to "RS", Perfil.separarCidade("Caxias do Sul - rs"))
        assertEquals("Curitiba" to "", Perfil.separarCidade("Curitiba"))
    }

    @Test fun perfilPadraoEhODaPrimeiraLoja() {
        assertEquals("Toni", Perfil.dono)
        assertTrue(Marca.personalidade.contains(Perfil.loja))
    }

    @Test fun papoCurtoComUmaPerguntaEsemInventar() {
        assertTrue(Marca.personalidade.contains("2 a 3 frases"))
        assertTrue(Marca.personalidade.contains("UMA pergunta"))
        assertTrue(Marca.personalidade.contains("Não invente"))
        assertTrue(Marca.personalidade.contains("fique no assunto dele"))
    }

    @Test fun impressaoDigitalDoApk() {
        val asset = JSONObject().put("digest", "sha256:ABC123")
        assertEquals("abc123", Atualizador.sha256De(asset))
        assertEquals("", Atualizador.sha256De(JSONObject()))
        assertFalse(Atualizador.conferir("", "qualquer"))
        assertTrue(Atualizador.conferir("a".repeat(64), "A".repeat(64)))
        assertFalse(Atualizador.conferir("a".repeat(64), "b".repeat(64)))
    }

    @Test fun cofreSemAndroidFalhaFechado() {
        // nos testes não existe o chip de segurança: selar lança erro em vez de devolver o segredo em texto puro
        var lancou = false
        try {
            Cofre.selar("segredo")
        } catch (e: IllegalStateException) {
            lancou = true
        }
        assertTrue(lancou)
        // leitura de dado antigo em texto continua funcionando (não quebra quem já tinha guardado)
        assertEquals("segredo", Cofre.abrir("segredo"))
        assertEquals("", Cofre.abrir(Cofre.MARCA + "lixo"))
    }
}
