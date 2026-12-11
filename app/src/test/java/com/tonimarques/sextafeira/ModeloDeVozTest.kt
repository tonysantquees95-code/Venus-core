package com.tonimarques.sextafeira

import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import java.net.URL

class ModeloDeVozTest {
    @Test fun soEnderecoConhecidoEmHttps() {
        assertTrue(ModeloDeVoz.enderecoPermitido(URL("https://github.com/tonysantquees95-code/mayvis-ai/releases/download/voz-pt/x.zip")))
        assertTrue(ModeloDeVoz.enderecoPermitido(URL("https://objects.githubusercontent.com/x?sig=1")))
        assertTrue(ModeloDeVoz.enderecoPermitido(URL("https://alphacephei.com/vosk/models/x.zip")))
        assertTrue(ModeloDeVoz.enderecoPermitido(URL("https://huggingface.co/rhasspy/vosk-models/resolve/main/pt/x.zip")))
        assertFalse(ModeloDeVoz.enderecoPermitido(URL("http://github.com/x.zip")))
        assertFalse(ModeloDeVoz.enderecoPermitido(URL("https://evil.com/x.zip")))
        assertFalse(ModeloDeVoz.enderecoPermitido(URL("https://github.com.evil.com/x.zip")))
    }

    @Test fun hashFixadoETetos() {
        assertTrue(Regex("^[0-9a-f]{64}$").matches(ModeloDeVoz.SHA256_ESPERADO))
        assertTrue(ModeloDeVoz.LIMITE_DOWNLOAD in 33_000_000L..100_000_000L)
        assertTrue(ModeloDeVoz.LIMITE_DESCOMPACTADO > ModeloDeVoz.LIMITE_DOWNLOAD)
    }
}
