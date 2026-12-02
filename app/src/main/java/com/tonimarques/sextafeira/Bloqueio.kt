package com.tonimarques.sextafeira

/** Tela de bloqueio: o que dizer em cada motivo e a página do site onde a pessoa assina (o motivo vem do servidor). */
object Bloqueio {
    private val TEXTOS = mapOf(
        "teste_acabou" to ("O seu teste grátis acabou" to "Os 7 dias grátis terminaram, por isso o acesso está bloqueado. Assine para voltar a usar. Os seus dados continuam guardados."),
        "assinatura_vencida" to ("A sua assinatura venceu" to "O prazo da assinatura terminou, por isso o acesso está bloqueado. Assine de novo para voltar a usar."),
        "sem_plano" to ("Escolha um plano" to "Esta conta ainda não tem um plano ativo, por isso o app está bloqueado. Assine para começar."),
    )

    private fun valido(motivo: String) = if (motivo in TEXTOS) motivo else "teste_acabou"
    fun textos(motivo: String): Pair<String, String> = TEXTOS.getValue(valido(motivo))
    fun endereco(servidor: String, motivo: String) = "$servidor/assinar.html?motivo=${valido(motivo)}"
}
