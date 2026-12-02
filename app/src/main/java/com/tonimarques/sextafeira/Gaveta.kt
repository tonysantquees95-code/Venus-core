package com.tonimarques.sextafeira

import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.text.TextUtils
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * Menu padrão da suíte (modelo: Painel Dev): vidro com logo, "Ir para…", opções agrupadas, histórico das conversas
 * e um trilho de atalhos onde o item escolhido se encaixa. Cobre a tela por cima; toque fora ou "voltar" fecha.
 */
class Gaveta(private val a: MainActivity) : FrameLayout(a) {
    private val larguraPainel = minOf(a.resources.displayMetrics.widthPixels - a.dp(24), a.dp(304))
    private val foraDaTela get() = -(larguraPainel + a.dp(12)).toFloat()
    private var busca = ""
    private val fundo = View(a).apply {
        setBackgroundColor(Color.argb(110, 0, 0, 0))
        alpha = 0f
        setOnClickListener { fechar() }
    }
    private val painel = LinearLayout(a).apply {
        orientation = LinearLayout.HORIZONTAL
        background = GradientDrawable().apply {
            setColor(Color.parseColor("#F2080C18"))
            cornerRadius = a.dp(24).toFloat()
            setStroke(a.dp(1), Color.parseColor("#3A5688"))
        }
        clipToOutline = true
        setPadding(a.dp(1), a.dp(1), a.dp(1), a.dp(1))
        isClickable = true
    }
    private val lista = LinearLayout(a).apply { orientation = LinearLayout.VERTICAL }
    var aberta = false
        private set

    init {
        visibility = View.GONE
        addView(fundo, LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT))
        addView(painel, LayoutParams(larguraPainel, ViewGroup.LayoutParams.MATCH_PARENT, Gravity.START).apply { setMargins(a.dp(8), a.dp(8), 0, a.dp(8)) })
        painel.translationX = foraDaTela
        montar()
    }

    private fun cor() = a.corAtual

    /** Refaz o cabeçalho quando nome, foto ou assinatura mudam (em qualquer app conectado). */
    fun atualizarPerfil() = montar()

    /** Fotinho da conta (foto ou iniciais) + nome, e-mail e assinatura; toque abre o menu rápido da conta. */
    private fun cabecalhoDaConta(): View {
        val logado = VetorialId.logado(a)
        val email = VetorialId.email(a)
        val nome = VetorialId.nomeDaConta(a)
        val linha = LinearLayout(a).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setOnClickListener { fechar(); a.abrirMenuDaConta() }
        }
        val tam = a.dp(46)
        val foto = fotoDaConta(VetorialId.foto(a), tam)
        val avatar: View = if (foto != null) ImageView(a).apply { setImageBitmap(foto) } else TextView(a).apply {
            text = if (logado) iniciaisDoNome(nome, email) else "?"
            gravity = Gravity.CENTER
            textSize = 16f
            setTextColor(Color.WHITE)
            typeface = Typeface.create("sans-serif-medium", Typeface.NORMAL)
            background = GradientDrawable().apply {
                shape = GradientDrawable.OVAL
                setColor(if (logado) Color.HSVToColor(floatArrayOf(((email.hashCode() and 0x7fffffff) % 360).toFloat(), 0.55f, 0.55f)) else Color.argb(60, 255, 255, 255))
            }
        }
        linha.addView(avatar, LinearLayout.LayoutParams(tam, tam))
        val textos = LinearLayout(a).apply { orientation = LinearLayout.VERTICAL; setPadding(a.dp(12), 0, 0, 0) }
        textos.addView(TextView(a).apply {
            text = if (logado) nome.ifBlank { email } else "Entrar com o Vetorial ID"
            textSize = 14.5f; setTextColor(Color.WHITE); maxLines = 1; ellipsize = TextUtils.TruncateAt.END
        })
        textos.addView(TextView(a).apply {
            text = if (logado) VetorialId.assinatura(a).ifBlank { email } else "Mesma conta em todos os aparelhos"
            textSize = 11.5f; setTextColor(MainActivity.COR_TEXTO_APAGADO); maxLines = 2; ellipsize = TextUtils.TruncateAt.END
        })
        linha.addView(textos, LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f))
        return linha
    }

    private fun fotoDaConta(foto: String, lado: Int): android.graphics.Bitmap? = try {
        if (!foto.startsWith("data:image/")) null else {
            val bytes = android.util.Base64.decode(foto.substringAfter("base64,"), android.util.Base64.DEFAULT)
            val bmp = android.graphics.BitmapFactory.decodeByteArray(bytes, 0, bytes.size)
            val redondo = android.graphics.Bitmap.createBitmap(lado, lado, android.graphics.Bitmap.Config.ARGB_8888)
            val c = android.graphics.Canvas(redondo)
            val p = android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG)
            c.drawCircle(lado / 2f, lado / 2f, lado / 2f, p)
            p.xfermode = android.graphics.PorterDuffXfermode(android.graphics.PorterDuff.Mode.SRC_IN)
            c.drawBitmap(android.graphics.Bitmap.createScaledBitmap(bmp, lado, lado, true), 0f, 0f, p)
            redondo
        }
    } catch (e: Exception) {
        null
    }

    private class Item(val icone: Int, val nome: String, val escolhido: Boolean = false, val acao: () -> Unit)

    private fun grupos(): List<Pair<String, List<Item>>> = listOf(
        "Assistente" to listOf(
            Item(R.drawable.ic_conversas, "Conversa", true) { fechar() },
            Item(R.drawable.ic_robo, "Valen AI Robô") { fechar(); a.abrirRobo() },
        ),
        "Negócio" to listOf(
            Item(R.drawable.ic_publicacoes, "Minha loja") { fechar(); a.abrirCentral() },
            Item(R.drawable.ic_produto, "Caixa") { fechar(); a.abrirCaixa() },
            Item(R.drawable.ic_post, "Criar meu site") { fechar(); a.abrirPaginaDoServidor("Criar meu site", "/criar/") },
        ),
        "Sistema" to listOf(
            Item(R.drawable.ic_galeria, "Aparência") { fechar(); a.abrirAparencia() },
            Item(R.drawable.ic_menu_futuro, "Ajustes") { fechar(); a.abrirMenu(this) },
        ),
    )

    private fun semAcento(t: String) = java.text.Normalizer.normalize(t, java.text.Normalizer.Form.NFD).replace(Regex("\\p{Mn}+"), "").lowercase()

    private fun titulo(t: String) = TextView(a).apply {
        text = t.uppercase()
        textSize = 10f
        letterSpacing = 0.14f
        setTextColor(MainActivity.COR_TEXTO_APAGADO)
        setPadding(a.dp(12), a.dp(8), a.dp(12), a.dp(3))
    }

    private fun icone(res: Int, tinta: Int) = ImageView(a).apply {
        setImageResource(res)
        setColorFilter(tinta)
    }

    /** O item escolhido fica reto do lado direito e "entra" no trilho. */
    private fun botaoDoMenu(item: Item): View = LinearLayout(a).apply {
        orientation = LinearLayout.HORIZONTAL
        gravity = Gravity.CENTER_VERTICAL
        setPadding(a.dp(12), 0, a.dp(12), 0)
        val r = a.dp(21).toFloat()
        background = if (item.escolhido) GradientDrawable().apply {
            setColor(COR_DO_TRILHO)
            cornerRadii = floatArrayOf(r, r, 0f, 0f, 0f, 0f, r, r)
        } else a.vidro(Color.argb(11, 255, 255, 255), Color.argb(18, 255, 255, 255), 21)
        if (item.escolhido) tag = ESCOLHIDO
        isSelected = item.escolhido
        isClickable = true
        isFocusable = true
        contentDescription = item.nome
        setOnClickListener { item.acao() }
        addView(icone(item.icone, if (item.escolhido) cor() else Color.WHITE), LinearLayout.LayoutParams(a.dp(19), a.dp(19)))
        addView(TextView(a).apply {
            text = item.nome
            textSize = 14f
            maxLines = 1
            ellipsize = TextUtils.TruncateAt.END
            setTextColor(if (item.escolhido) cor() else Color.WHITE)
            if (item.escolhido) typeface = Typeface.DEFAULT_BOLD
            setPadding(a.dp(11), 0, 0, 0)
        }, LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f))
    }

    /** Lista que desenha os dois cantos curvos que ligam o item escolhido ao trilho. */
    private class ListaComEncaixe(contexto: android.content.Context, private val raio: Float) : LinearLayout(contexto) {
        private val tinta = android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG).apply { color = COR_DO_TRILHO }

        override fun dispatchDraw(canvas: android.graphics.Canvas) {
            val item = findViewWithTag<View>(ESCOLHIDO)
            if (item != null && item.parent === this) {
                val d = width.toFloat()
                val cima = android.graphics.Path().apply {
                    moveTo(d - raio, item.top.toFloat())
                    arcTo(android.graphics.RectF(d - 2 * raio, item.top - 2 * raio, d, item.top.toFloat()), 90f, -90f)
                    lineTo(d, item.top.toFloat())
                    close()
                }
                val baixo = android.graphics.Path().apply {
                    moveTo(d - raio, item.bottom.toFloat())
                    arcTo(android.graphics.RectF(d - 2 * raio, item.bottom.toFloat(), d, item.bottom + 2 * raio), 270f, 90f)
                    lineTo(d, item.bottom.toFloat())
                    close()
                }
                canvas.drawPath(cima, tinta)
                canvas.drawPath(baixo, tinta)
            }
            super.dispatchDraw(canvas)
        }
    }

    private fun preencherMenu(caixa: LinearLayout) {
        caixa.removeAllViews()
        val procura = semAcento(busca.trim())
        var achou = false
        for ((nome, itens) in grupos()) {
            val visiveis = itens.filter { semAcento(it.nome).contains(procura) }
            if (visiveis.isEmpty()) continue
            achou = true
            caixa.addView(titulo(nome))
            for (item in visiveis) {
                caixa.addView(botaoDoMenu(item), LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, a.dp(42)).apply {
                    topMargin = a.dp(3)
                    bottomMargin = a.dp(3)
                    rightMargin = if (item.escolhido) 0 else a.dp(10)
                })
            }
        }
        if (!achou) caixa.addView(titulo("Nenhuma área"))
    }

    private fun atalho(res: Int, nome: String, destaque: Boolean, acao: () -> Unit): View = LinearLayout(a).apply {
        orientation = LinearLayout.VERTICAL
        gravity = Gravity.CENTER_HORIZONTAL
        isClickable = true
        isFocusable = true
        contentDescription = nome
        setOnClickListener { acao() }
        val fundoDoIcone = if (destaque) GradientDrawable(GradientDrawable.Orientation.TL_BR, intArrayOf(cor(), Color.parseColor("#B98CFF"))).apply { cornerRadius = a.dp(15).toFloat() }
        else a.vidro(Color.argb(15, 255, 255, 255), Color.argb(40, 255, 255, 255), 15)
        addView(icone(res, if (destaque) Color.parseColor("#04101C") else Color.WHITE).apply {
            background = fundoDoIcone
            setPadding(a.dp(12), a.dp(12), a.dp(12), a.dp(12))
        }, LinearLayout.LayoutParams(a.dp(44), a.dp(44)))
        addView(TextView(a).apply {
            text = nome
            textSize = 10f
            gravity = Gravity.CENTER
            setTextColor(MainActivity.COR_TEXTO_APAGADO)
            setPadding(0, a.dp(4), 0, a.dp(10))
        })
    }

    private fun montar() {
        painel.removeAllViews()
        val menu = LinearLayout(a).apply {
            orientation = LinearLayout.VERTICAL
            background = GradientDrawable(
                GradientDrawable.Orientation.TOP_BOTTOM,
                intArrayOf(Color.parseColor("#662D62A8"), Color.parseColor("#B30E1526"), Color.parseColor("#D90A0D14"))
            )
        }
        val topo = LinearLayout(a).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(a.dp(10), a.dp(12), a.dp(10), a.dp(6))
        }
        topo.addView(ImageView(a).apply {
            setImageResource(R.mipmap.ic_launcher_foreground)
            scaleX = 1.5f
            scaleY = 1.5f
        }, LinearLayout.LayoutParams(a.dp(40), a.dp(40)))
        val nomes = LinearLayout(a).apply { orientation = LinearLayout.VERTICAL; setPadding(a.dp(8), 0, 0, 0) }
        nomes.addView(TextView(a).apply { text = Marca.nomeMaiusculo; textSize = 14f; letterSpacing = 0.2f; typeface = Typeface.DEFAULT_BOLD; setTextColor(Color.WHITE) })
        nomes.addView(TextView(a).apply { text = "Vetorial Tech"; textSize = 11f; setTextColor(MainActivity.COR_TEXTO_APAGADO) })
        topo.addView(nomes, LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f))
        topo.addView(TextView(a).apply {
            text = "✕"
            textSize = 15f
            gravity = Gravity.CENTER
            setTextColor(Color.WHITE)
            contentDescription = "Fechar o menu"
            background = a.vidro(Color.argb(13, 255, 255, 255), Color.argb(40, 255, 255, 255), 20)
            setOnClickListener { fechar() }
        }, LinearLayout.LayoutParams(a.dp(40), a.dp(40)))
        menu.addView(topo)

        val itens = ListaComEncaixe(a, a.dp(16).toFloat()).apply { orientation = LinearLayout.VERTICAL }
        menu.addView(android.widget.EditText(a).apply {
            hint = "Ir para…"
            contentDescription = "Procurar uma área"
            setText(busca)
            textSize = 14f
            maxLines = 1
            inputType = android.text.InputType.TYPE_CLASS_TEXT
            setTextColor(Color.WHITE)
            setHintTextColor(MainActivity.COR_TEXTO_APAGADO)
            background = a.vidro(Color.argb(13, 255, 255, 255), Color.argb(40, 255, 255, 255), 18)
            setPadding(a.dp(12), 0, a.dp(12), 0)
            addTextChangedListener(object : android.text.TextWatcher {
                override fun beforeTextChanged(t: CharSequence?, i: Int, n: Int, d: Int) {}
                override fun onTextChanged(t: CharSequence?, i: Int, a2: Int, n: Int) {}
                override fun afterTextChanged(t: android.text.Editable?) { busca = t?.toString() ?: ""; preencherMenu(itens) }
            })
        }, LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, a.dp(36)).apply { setMargins(a.dp(10), a.dp(4), a.dp(10), a.dp(4)) })

        preencherMenu(itens)
        // opções e histórico rolam juntos: cabem também com o celular deitado
        val corpo = LinearLayout(a).apply { orientation = LinearLayout.VERTICAL; setPadding(a.dp(10), 0, 0, a.dp(8)) }
        corpo.addView(itens)
        corpo.addView(titulo("Conversas salvas"))
        (lista.parent as? ViewGroup)?.removeView(lista)
        corpo.addView(lista, LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply { rightMargin = a.dp(10) })
        menu.addView(ScrollView(a).apply { addView(corpo); isVerticalScrollBarEnabled = false }, LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f))
        menu.addView(cabecalhoDaConta().apply { setPadding(a.dp(12), a.dp(8), a.dp(12), a.dp(8)) })
        painel.addView(menu, LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.MATCH_PARENT, 1f))

        val trilho = LinearLayout(a).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER_HORIZONTAL
            setPadding(a.dp(5), a.dp(12), a.dp(5), a.dp(12))
        }
        trilho.addView(atalho(R.drawable.ic_conversas, "Nova conversa", true) { fechar(); a.novaConversaDaGaveta() })
        trilho.addView(atalho(R.drawable.ic_robo, "Robô", false) { fechar(); a.abrirRobo() })
        trilho.addView(atalho(R.drawable.ic_produto, "Caixa", false) { fechar(); a.abrirCaixa() })
        trilho.addView(atalho(R.drawable.ic_arquivo, "Buscar no histórico", false) { fechar(); a.mostrarHistorico() })
        painel.addView(ScrollView(a).apply {
            setBackgroundColor(COR_DO_TRILHO)
            isVerticalScrollBarEnabled = false
            addView(trilho)
        }, LinearLayout.LayoutParams(a.dp(76), ViewGroup.LayoutParams.MATCH_PARENT))
    }

    private fun preencherLista() {
        lista.removeAllViews()
        val conversas = try { a.memoria.conversas(40) } catch (e: Exception) { emptyList() }
        val atual = try { a.memoria.conversaRecente() } catch (e: Exception) { null }
        if (conversas.isEmpty()) {
            lista.addView(TextView(a).apply {
                text = "Nenhuma conversa salva ainda. Elas aparecem aqui assim que você conversar."
                textSize = 12.5f
                setTextColor(MainActivity.COR_TEXTO_APAGADO)
                setPadding(a.dp(4), a.dp(4), a.dp(4), 0)
            })
            return
        }
        val formato = SimpleDateFormat("dd/MM HH:mm", Locale("pt", "BR"))
        for (c in conversas) {
            val emAndamento = c.id == atual
            val nome = c.titulo.ifBlank { c.previa.ifBlank { "Conversa sem título" } }
            lista.addView(LinearLayout(a).apply {
                orientation = LinearLayout.VERTICAL
                setPadding(a.dp(12), a.dp(9), a.dp(12), a.dp(9))
                background = if (emAndamento) a.vidro(a.comAlfa(cor(), 36), a.comAlfa(cor(), 120), 14)
                else a.vidro(Color.argb(8, 255, 255, 255), Color.argb(22, 255, 255, 255), 14)
                isClickable = true
                setOnClickListener { fechar(); a.abrirConversa(c.id) }
                addView(TextView(a).apply {
                    text = nome
                    textSize = 14f
                    maxLines = 2
                    ellipsize = TextUtils.TruncateAt.END
                    setTextColor(Color.WHITE)
                })
                addView(TextView(a).apply {
                    text = formato.format(Date(c.ultimo)) + " · ${c.quantidade} mensagens" + if (emAndamento) " · agora" else ""
                    textSize = 10.5f
                    setTextColor(MainActivity.COR_TEXTO_APAGADO)
                })
            }, LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply { bottomMargin = a.dp(6) })
        }
    }

    fun abrir() {
        if (aberta) return
        aberta = true
        a.vigiarVoltarDaGaveta(true)
        busca = ""
        montar()
        preencherLista()
        visibility = View.VISIBLE
        bringToFront()
        fundo.animate().alpha(1f).setDuration(180).start()
        painel.animate().translationX(0f).setDuration(220).start()
    }

    fun fechar() {
        if (!aberta) return
        aberta = false
        a.vigiarVoltarDaGaveta(false)
        fundo.animate().alpha(0f).setDuration(160).start()
        painel.animate().translationX(foraDaTela).setDuration(200).withEndAction {
            if (!aberta) visibility = View.GONE
        }.start()
    }

    private companion object {
        val COR_DO_TRILHO = Color.parseColor("#121C31")
        const val ESCOLHIDO = "escolhido"
    }
}
