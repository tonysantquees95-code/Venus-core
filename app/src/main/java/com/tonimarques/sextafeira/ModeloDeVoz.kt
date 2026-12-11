package com.tonimarques.sextafeira

import android.content.Context
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.util.zip.ZipInputStream

/**
 * O "ouvido offline" da Mayvis AI: um modelo de reconhecimento de voz em português (Vosk, ~31 MB)
 * baixado uma vez e guardado no celular. Com ele, a Mayvis AI espera "Ei Valen" mantendo o
 * microfone aberto de forma contínua, sem ficar ligando e desligando (o que fazia o ícone
 * do microfone piscar na barra de status).
 */
object ModeloDeVoz {

    private const val NOME = "vosk-model-small-pt-0.3"
    private val ENDERECOS = listOf(
        "https://github.com/tonysantquees95-code/mayvis-ai/releases/download/voz-pt/$NOME.zip",
        "https://github.com/tonysantquees95-code/Venus-core/releases/download/voz-pt/$NOME.zip",
        "https://alphacephei.com/vosk/models/$NOME.zip",
        "https://huggingface.co/rhasspy/vosk-models/resolve/main/pt/$NOME.zip",
    )

    /** SHA-256 do arquivo publicado na release "voz-pt" (digest informado pelo GitHub). Vale para qualquer endereço: arquivo diferente não instala. */
    internal const val SHA256_ESPERADO = "6e1ce909032e1afa7a88e68a3d628ecafff302bdf195befab308826c395e93b7"
    /** Tetos contra arquivo gigante/zip bomb: o modelo tem ~32 MB baixado e bem menos que isso descompactado. */
    internal const val LIMITE_DOWNLOAD = 64L * 1024 * 1024
    internal const val LIMITE_DESCOMPACTADO = 256L * 1024 * 1024
    internal const val LIMITE_ITENS = 2_000

    /** Só https e só os endereços conhecidos do modelo (inclusive para onde eles redirecionam). */
    internal fun enderecoPermitido(url: URL): Boolean {
        if (url.protocol != "https") return false
        val host = url.host.lowercase()
        return host == "github.com" || host == "alphacephei.com" || host == "huggingface.co" ||
            host.endsWith(".githubusercontent.com") || host.endsWith(".huggingface.co") || host.endsWith(".hf.co")
    }

    @Volatile
    var baixando = false
        private set

    fun pasta(contexto: Context) = File(contexto.filesDir, "voz-pt")

    fun pronto(contexto: Context) = File(pasta(contexto), ".pronto").exists()

    /**
     * Baixa e instala o modelo. Rodar fora da thread principal.
     * [progresso] recebe de 0 a 100. Devolve null se deu certo, ou a mensagem de erro.
     */
    fun baixar(contexto: Context, progresso: (Int) -> Unit): String? {
        if (pronto(contexto)) return null
        if (baixando) return "O download já está em andamento."
        baixando = true
        val zip = File(contexto.cacheDir, "$NOME.zip")
        try {
            var ultimoErro = "sem conexão"
            for (endereco in ENDERECOS) {
                try {
                    baixarArquivo(endereco, zip) { progresso((it * 0.9).toInt()) }
                    conferirHash(zip)
                    instalar(zip, pasta(contexto))
                    progresso(100)
                    return null
                } catch (e: Exception) {
                    ultimoErro = e.message ?: e.javaClass.simpleName
                }
            }
            return "Não consegui baixar a voz offline ($ultimoErro). Confira a internet e tente de novo."
        } finally {
            zip.delete()
            baixando = false
        }
    }

    fun apagar(contexto: Context) {
        pasta(contexto).deleteRecursively()
    }

    private fun conferirHash(zip: File) {
        val resumo = java.security.MessageDigest.getInstance("SHA-256")
        zip.inputStream().buffered().use { entrada ->
            val buffer = ByteArray(64 * 1024)
            while (true) {
                val n = entrada.read(buffer)
                if (n < 0) break
                resumo.update(buffer, 0, n)
            }
        }
        val baixado = resumo.digest().joinToString("") { "%02x".format(it) }
        if (!baixado.equals(SHA256_ESPERADO, ignoreCase = true)) throw java.io.IOException("o modelo baixado não confere com o esperado")
    }

    private fun baixarArquivo(endereco: String, destino: File, progresso: (Int) -> Unit) {
        var url = URL(endereco)
        if (!enderecoPermitido(url)) throw java.io.IOException("endereço não permitido")
        var conexao: HttpURLConnection
        var saltos = 0
        while (true) {
            conexao = url.openConnection() as HttpURLConnection
            conexao.connectTimeout = 15_000
            conexao.readTimeout = 30_000
            conexao.instanceFollowRedirects = false
            conexao.setRequestProperty("User-Agent", "Venus/1.0 (Android)")
            val codigo = conexao.responseCode
            if (codigo in 300..399 && saltos < 6) {
                val proximo = conexao.getHeaderField("Location") ?: throw java.io.IOException("HTTP $codigo")
                conexao.disconnect()
                url = URL(url, proximo)
                if (!enderecoPermitido(url)) throw java.io.IOException("redirecionamento para endereço não permitido")
                saltos++
                continue
            }
            if (codigo !in 200..299) {
                conexao.disconnect()
                throw java.io.IOException("HTTP $codigo")
            }
            break
        }
        try {
            val total = conexao.contentLengthLong
            if (total > LIMITE_DOWNLOAD) throw java.io.IOException("arquivo grande demais")
            var lidos = 0L
            var ultimo = -1
            conexao.inputStream.use { entrada ->
                FileOutputStream(destino).use { saida ->
                    val buffer = ByteArray(64 * 1024)
                    while (true) {
                        val n = entrada.read(buffer)
                        if (n < 0) break
                        lidos += n
                        if (lidos > LIMITE_DOWNLOAD) throw java.io.IOException("arquivo grande demais")
                        saida.write(buffer, 0, n)
                        if (total > 0) {
                            val p = (lidos * 100 / total).toInt()
                            if (p != ultimo) {
                                ultimo = p
                                progresso(p)
                            }
                        }
                    }
                }
            }
            if (lidos < 5_000_000) throw java.io.IOException("arquivo incompleto")
        } finally {
            conexao.disconnect()
        }
    }

    /** Descompacta tirando a pasta de cima ("vosk-model-small-pt-0.3/am/..." → "am/..."). */
    private fun instalar(zip: File, destino: File) {
        val temporaria = File(destino.parentFile, destino.name + ".tmp")
        temporaria.deleteRecursively()
        temporaria.mkdirs()
        val base = temporaria.canonicalPath + File.separator
        var itens = 0
        var descompactado = 0L
        ZipInputStream(zip.inputStream().buffered()).use { z ->
            while (true) {
                val item = z.nextEntry ?: break
                if (++itens > LIMITE_ITENS) throw java.io.IOException("modelo com itens demais")
                val partes = item.name.replace('\\', '/').split('/').filter { it.isNotBlank() }
                val relativo = (if (partes.size > 1) partes.drop(1) else partes).joinToString(File.separator)
                if (relativo.isBlank()) continue
                val arquivo = File(temporaria, relativo)
                if (!arquivo.canonicalPath.startsWith(base)) continue // proteção contra caminhos estranhos
                if (item.isDirectory) {
                    arquivo.mkdirs()
                } else {
                    arquivo.parentFile?.mkdirs()
                    FileOutputStream(arquivo).use { saida ->
                        val buffer = ByteArray(64 * 1024)
                        while (true) {
                            val n = z.read(buffer)
                            if (n < 0) break
                            descompactado += n
                            if (descompactado > LIMITE_DESCOMPACTADO) throw java.io.IOException("modelo grande demais ao descompactar")
                            saida.write(buffer, 0, n)
                        }
                    }
                }
            }
        }
        if (!File(temporaria, "am").exists() && !File(temporaria, "final.mdl").exists()) {
            temporaria.deleteRecursively()
            throw java.io.IOException("modelo inválido")
        }
        File(temporaria, ".pronto").writeText("1")
        destino.deleteRecursively()
        if (!temporaria.renameTo(destino)) {
            temporaria.copyRecursively(destino, overwrite = true)
            temporaria.deleteRecursively()
        }
    }
}
