package com.tonimarques.sextafeira

import android.graphics.BitmapFactory
import android.graphics.Color
import android.text.InputType
import android.widget.TextView
import android.widget.Toast
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

/**
 * Programar várias ideias de uma vez (Programar todas / Programar selecionadas): a Valenial AI espalha as datas pelas regras de
 * [VariedadeDePosts], monta as artes e mostra tudo para revisar. Nada é programado antes do botão de confirmar, e o lote
 * não pede ideias novas à IA.
 */
private class DoLote(
    val ideia: IdeiasDePost.Ideia, val produto: Loja.Produto?, val tipo: String,
    var quando: Long, var legenda: String, val arte: ByteArray,
) {
    fun pedido() = VariedadeDePosts.Pedido(ideia.id, ideia.titulo, legenda, tipo, produto?.nome, quando)
    fun comoPublicado() = VariedadeDePosts.Publicado(quando, tipo, legenda, ideia.titulo, produto?.nome)
}

private fun formato(padrao: String, quando: Long) = SimpleDateFormat(padrao, Locale("pt", "BR")).format(Date(quando))

internal fun MainActivity.programarEmLote(ideias: List<IdeiasDePost.Ideia>) {
    if (ideias.isEmpty()) return
    var cancelado = false
    val f = Formulario(this, "Revisar antes de programar", "Nada foi programado ainda")
    val andamento = f.paragrafo("Escolhendo os dias…")
    f.acoes(f.botao("Cancelar") { f.fechar(); mostrarIdeiasDePost() })
    f.aoFechar { cancelado = true }
    f.mostrar()
    Thread {
        val resultado = try {
            val produtos = try {
                ferramentas.loja.takeIf { it.conectada }?.produtos().orEmpty()
            } catch (e: Exception) {
                emptyList()
            }
            val historico = Postagens.historico(this)
            val porId = ideias.associateBy { it.id }
            val produtoDe = ideias.associate { it.id to IdeiasDePost.produtoDaIdeia(it, produtos) }
            val pedidos = ideias.map {
                val tipo = if (it.formato == "story") "story" else "feed"
                VariedadeDePosts.Pedido(it.id, it.titulo, it.legenda, tipo, produtoDe[it.id]?.nome, IdeiasDePost.quandoSugerido(it, tipo))
            }
            val plano = VariedadeDePosts.planejar(pedidos, historico)
            val prontos = mutableListOf<DoLote>()
            val falharam = mutableListOf<String>()
            val ultimas = historico.map { it.legenda }.toMutableList()
            plano.marcados.forEachIndexed { n, m ->
                if (cancelado) return@Thread
                runOnUiThread { andamento.text = "Montando as artes: ${n + 1} de ${plano.marcados.size}…" }
                val ideia = porId.getValue(m.pedido.id)
                val produto = produtoDe[ideia.id]
                try {
                    val arte = IdeiasDePost.arte(ideia, m.pedido.tipoPost, produto?.let { IdeiasDePost.fotoDoProduto(it) }, n)
                    val legenda = IdeiasDePost.comHashtags(ideia.legenda, produto, ultimas)
                    ultimas += legenda
                    prontos += DoLote(ideia, produto, m.pedido.tipoPost, m.quando, legenda, arte)
                } catch (e: Throwable) {
                    falharam += "${ideia.titulo}: não consegui montar a arte (${e.message ?: e.javaClass.simpleName})"
                }
            }
            Result.success(Triple(prontos, plano.fora.map { "${it.pedido.titulo}: ${it.motivo}" } + falharam, historico))
        } catch (e: Exception) {
            Result.failure(e)
        }
        runOnUiThread {
            if (cancelado) return@runOnUiThread
            resultado.onSuccess { (prontos, fora, historico) -> revisarLote(f, prontos, fora, historico) }
                .onFailure { andamento.text = "Não consegui preparar o lote: ${it.message}. Nada foi programado." }
        }
    }.start()
}

private fun MainActivity.revisarLote(f: Formulario, itens: MutableList<DoLote>, fora: List<String>, historico: List<VariedadeDePosts.Publicado>) {
    f.limpar()
    f.aoTocarVoltar = null
    f.trocarTitulo("Revisar antes de programar", "Nada foi programado ainda")
    itens.sortBy { it.quando }
    f.paragrafo(
        (if (itens.size == 1) "1 pronta para programar" else "${itens.size} prontas para programar") +
            (if (fora.isNotEmpty()) " · ${fora.size} de fora" else "") + ". Confira cada uma.",
        14.5f,
    )
    if (fora.isNotEmpty()) {
        f.cartao("Ficaram de fora")
        fora.forEach { f.adicionar(f.aviso("• $it"), 6) }
        f.adicionar(f.aviso("Elas continuam nas Ideias de post: use Gerar outra ideia ou programe uma por vez."), 8)
    }
    for (item in itens.toList()) {
        f.cartao(item.ideia.titulo.take(40))
        val tipo = VariedadeDePosts.classificar(item.ideia.titulo, item.legenda).rotulo
        f.adicionar(TextView(this).apply {
            text = (if (item.tipo == "story") "Story" else "Feed") + " · $tipo\n" + formato("EEE dd/MM 'às' HH:mm", item.quando)
            textSize = 14.5f
            setTextColor(Formulario.DESTAQUE)
            setPadding(f.dp(4), 0, f.dp(4), 0)
        }, 2)
        if (item.ideia.formato == "reels") f.adicionar(f.aviso("Era ideia de Reels: aqui vai como imagem no feed."), 4)
        f.adicionar(f.previa().apply {
            visibility = android.view.View.VISIBLE
            maxHeight = f.dp(if (item.tipo == "story") 320 else 260)
            scaleType = android.widget.ImageView.ScaleType.FIT_CENTER
            setImageBitmap(BitmapFactory.decodeByteArray(item.arte, 0, item.arte.size, BitmapFactory.Options().apply { inSampleSize = 2 }))
        }, 8)
        f.adicionar(TextView(this).apply {
            text = item.legenda
            textSize = 13.5f
            setTextColor(Color.WHITE)
            setPadding(f.dp(4), 0, f.dp(4), 0)
        }, 8)
        val outros = historico + itens.filter { it !== item }.map { it.comoPublicado() }
        VariedadeDePosts.avisos(item.pedido(), item.quando, outros).forEach { f.adicionar(f.aviso("Atenção: $it."), 6) }
        f.lado(
            f.botao("Editar") { editarDoLote(f, item, itens, fora, historico) },
            f.botao("Retirar") { itens.remove(item); revisarLote(f, itens, fora, historico) },
        )
    }
    f.fecharCartao()
    f.adicionar(f.aviso(if (Instagram.conectado(this)) "Cada um sai sozinho na hora marcada." else "O Instagram está desconectado: na hora de cada um, chega o aviso para postar com um toque."), 14)
    val voltar = f.botao("Voltar") { f.fechar(); mostrarIdeiasDePost() }
    if (itens.isEmpty()) {
        f.acoes(voltar)
        return
    }
    lateinit var confirmar: TextView
    confirmar = f.botao("Confirmar e programar (${itens.size})", primario = true) {
        confirmar.isEnabled = false // um toque só: não duplica os posts
        confirmarLote(f, itens.toList())
    }
    f.acoes(confirmar, voltar)
}

private fun MainActivity.editarDoLote(f: Formulario, item: DoLote, itens: MutableList<DoLote>, fora: List<String>, historico: List<VariedadeDePosts.Publicado>) {
    val voltar = { revisarLote(f, itens, fora, historico) }
    f.limpar()
    f.aoTocarVoltar = voltar
    f.trocarTitulo("Editar", item.ideia.titulo)
    f.cartao("Texto")
    val (blocoLegenda, legenda) = f.campo(
        if (item.tipo == "story") "Texto (o story vai só com a imagem)" else "Legenda", item.legenda, "",
        InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_MULTI_LINE or InputType.TYPE_TEXT_FLAG_CAP_SENTENCES, 6,
    )
    f.adicionar(blocoLegenda, 2)
    f.cartao("Quando sai")
    val (blocoData, data) = f.campo("Dia", formato("dd/MM/yyyy", item.quando), "dd/mm/aaaa", InputType.TYPE_CLASS_DATETIME)
    val (blocoHora, hora) = f.campo("Hora", formato("HH:mm", item.quando), "19:00", InputType.TYPE_CLASS_DATETIME)
    f.lado(blocoData, blocoHora)
    f.acoes(f.botao("Salvar", primario = true) {
        val m = Regex("(\\d{1,2})/(\\d{1,2})/(\\d{4})").find(data.text.toString())
        val hm = Regex("(\\d{1,2})[:h](\\d{2})?").find(hora.text.toString())
        if (m == null || hm == null) return@botao Toast.makeText(this, "Confira o dia (dd/mm/aaaa) e a hora (hh:mm).", Toast.LENGTH_SHORT).show()
        val c = Calendar.getInstance().apply {
            clear()
            set(m.groupValues[3].toInt(), m.groupValues[2].toInt() - 1, m.groupValues[1].toInt(), hm.groupValues[1].toInt(), hm.groupValues[2].ifBlank { "0" }.toInt())
        }
        if (c.timeInMillis < System.currentTimeMillis()) return@botao Toast.makeText(this, "Esse horário já passou.", Toast.LENGTH_SHORT).show()
        item.quando = c.timeInMillis
        item.legenda = legenda.text.toString().trim()
        voltar()
    }, f.botao("Cancelar") { voltar() })
}

private fun MainActivity.confirmarLote(f: Formulario, itens: List<DoLote>) {
    // só o que ainda está nas ideias: se já foi programada (aqui ou por outro caminho), não repete
    val vivas = try { memoria.itensDoTipo("ideia_post", 200).map { it.id }.toSet() } catch (e: Exception) { itens.map { it.ideia.id }.toSet() }
    val feitos = mutableListOf<DoLote>()
    val falhas = mutableListOf<String>()
    for (item in itens) {
        when {
            item.ideia.id !in vivas -> falhas += "${item.ideia.titulo}: já não estava nas ideias"
            item.quando <= System.currentTimeMillis() -> falhas += "${item.ideia.titulo}: o horário já passou"
            else -> try {
                Postagens.criar(this, item.quando, item.tipo, item.legenda, item.arte, titulo = item.ideia.titulo, produto = item.produto?.nome.orEmpty())
                memoria.apagarItem(item.ideia.id)
                feitos += item
            } catch (e: Exception) {
                falhas += "${item.ideia.titulo}: ${e.message ?: e.javaClass.simpleName}"
            }
        }
    }
    val lista = feitos.joinToString("\n") { "• ${formato("dd/MM HH:mm", it.quando)} ${if (it.tipo == "story") "story" else "feed"}: ${it.ideia.titulo}" }
    Diario.anotar(
        this, "instagram",
        "Programação em lote: ${feitos.size} de ${itens.size}" + (if (feitos.isNotEmpty()) " (" + feitos.joinToString("; ") { it.ideia.titulo }.take(400) + ")" else ""),
        "tela", falhas.isEmpty(),
    )
    f.fechar()
    responder(
        (if (feitos.size == 1) "Programei 1 post." else "Programei ${feitos.size} posts.") +
            (if (lista.isNotEmpty()) "\n$lista" else "") +
            (if (falhas.isNotEmpty()) "\nNão foram:\n" + falhas.joinToString("\n") { "• $it" } else ""),
    )
}
