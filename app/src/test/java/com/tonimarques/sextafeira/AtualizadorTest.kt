package com.tonimarques.sextafeira

import org.json.JSONArray
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class AtualizadorTest {
    @Test fun numeroDaVersao() {
        assertEquals(38, Atualizador.numeroDaVersao("1.38"))
        assertEquals(40, Atualizador.numeroDaVersao("v1.40"))
        assertNull(Atualizador.numeroDaVersao("voz-pt"))
    }

    @Test fun lePublicacao() {
        val json = JSONObject(
            """{"tag_name":"v1.41","body":"Loja: status por voz\n\nCo-Authored-By: X <x@y>\nClaude-Session: https://a\n\nBaixe o arquivo Venus.apk abaixo",
            "assets":[{"name":"Venus.apk","url":"https://api.github.com/repos/tonysantquees95-code/mayvis-ai/releases/assets/1","browser_download_url":"https://github.com/tonysantquees95-code/mayvis-ai/releases/download/v1.41/Venus.apk","size":123,"digest":"sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"}]}"""
        )
        val v = Atualizador.lerVersao(json)!!
        assertEquals(41, v.numero)
        assertEquals(123L, v.tamanho)
        assertEquals("Loja: status por voz", v.notas)
        assertNull(Atualizador.lerVersao(JSONObject("""{"tag_name":"voz-pt","assets":[]}""")))
    }

    @Test fun achaORoboMaisNovo() {
        assertEquals(112, Atualizador.numeroDoRobo("robo-1.112"))
        assertNull(Atualizador.numeroDoRobo("v1.112"))
        val lista = JSONArray(
            """[{"tag_name":"v1.113","assets":[{"name":"Venus.apk","url":"u0"}]},
            {"tag_name":"robo-1.112","body":"Ícone novo","assets":[{"name":"VenusRobo.apk","url":"https://api.github.com/repos/tonysantquees95-code/mayvis-ai/releases/assets/2","browser_download_url":"https://github.com/tonysantquees95-code/Venus-core/releases/download/robo-1.112/VenusRobo.apk","size":9,"digest":"sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"}]},
            {"tag_name":"robo-1.111","assets":[{"name":"VenusRobo.apk","url":"u2"}]},
            {"tag_name":"robo-1.200","draft":true,"assets":[{"name":"VenusRobo.apk","url":"u3"}]}]"""
        )
        val r = Atualizador.ultimoRobo(lista)!!
        assertEquals(112, r.numero)
        assertEquals("https://api.github.com/repos/tonysantquees95-code/mayvis-ai/releases/assets/2", r.urlApi)
        assertTrue(r.ehRobo)
        assertEquals("Ícone novo", r.notas)
        assertNull(Atualizador.ultimoRobo(JSONArray("""[{"tag_name":"v1.1","assets":[]}]""")))
    }

    @Test fun redirecionamentoDaApiSoDentroDoGithub() {
        val atual = "https://api.github.com/repos/dono/Antigo/releases/latest"
        // repositório renomeado: 301 para o endereço por id, ainda em api.github.com
        assertEquals(
            "https://api.github.com/repositories/123/releases/latest",
            Atualizador.destinoSeguro(atual, 301, "https://api.github.com/repositories/123/releases/latest"),
        )
        assertEquals("https://api.github.com/repositories/9/x", Atualizador.destinoSeguro(atual, 307, "/repositories/9/x"))
        // nunca segue para outro site (o token iria junto) nem para http
        assertNull(Atualizador.destinoSeguro(atual, 302, "https://objects.githubusercontent.com/apk"))
        assertNull(Atualizador.destinoSeguro(atual, 301, "http://api.github.com/repositories/1"))
        // sem redirecionamento
        assertNull(Atualizador.destinoSeguro(atual, 200, "https://api.github.com/x"))
        assertNull(Atualizador.destinoSeguro(atual, 301, null))
    }

    @Test fun soBaixaDaPublicacaoOficialComSha() {
        assertTrue(Atualizador.urlDeReleaseSegura("https://github.com/tonysantquees95-code/mayvis-ai/releases/download/v1.41/Venus.apk"))
        assertTrue(Atualizador.urlDeReleaseSegura("https://github.com/tonysantquees95-code/Venus-core/releases/download/v1.41/Mayvis.apk"))
        assertTrue(!Atualizador.urlDeReleaseSegura("https://github.com/outro/mayvis-ai/releases/download/v1.41/Venus.apk"))
        assertTrue(!Atualizador.urlDeReleaseSegura("https://github.com/tonysantquees95-code/outro-repo/releases/download/v1.41/Venus.apk"))
        assertTrue(!Atualizador.urlDeReleaseSegura("https://github.com/tonysantquees95-code/mayvis-ai/releases/download/v1.41/Outro.apk"))
        assertTrue(!Atualizador.urlDeReleaseSegura("http://github.com/tonysantquees95-code/mayvis-ai/releases/download/v1.41/Venus.apk"))
        assertTrue(Atualizador.urlDoCanalSegura("https://objects.githubusercontent.com/x?sig=1"))
        assertTrue(!Atualizador.urlDoCanalSegura("https://evil.com/x.apk"))
        assertTrue(!Atualizador.conferir("", "a".repeat(64)))
        assertTrue(!Atualizador.conferir("curto", "curto"))
    }
}
