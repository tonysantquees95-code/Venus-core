// Atualização da Mayvis AI para Windows: só a lógica pura (testável). O download e a instalação ficam no main.js.
// O servidor da Mayvis AI diz qual é a versão mais nova em /atualizacao?app=windows e dá o link do instalador.

export const LIMITE_DE_BYTES = 500 * 1024 * 1024;

// Repositórios aceitos na transição do nome antigo para o novo.
const REPOS_ACEITOS = new Set(["mayvis-ai", "venus-core"]);
// Instaladores aceitos: nomes antigos e novos (Windows .exe, Mac .dmg).
const INSTALADOR = /^(VenusSetup|MayvisSetup|MayvisAISetup|Mayvis-AI-Setup)\.exe$|^(Venus|Mayvis|MayvisAI|Mayvis-AI)-(Windows|Mac)-[A-Za-z0-9._-]+\.(exe|dmg)$/i;
// Link temporário assinado que o GitHub gera para o arquivo da publicação.
const HOSTS_ASSINADOS = new Set(["objects.githubusercontent.com", "release-assets.githubusercontent.com"]);

/** "1.204.0" ou "1.204" → 204 (o número do build do CI). Qualquer outra coisa → 0. */
export function numeroDaVersao(v) {
  const m = /^1\.(\d{1,6})(?:\.\d+)?$/.exec(String(v ?? "").trim());
  return m ? Number(m[1]) : 0;
}

export const temNovaVersao = (atual, nova) => Number.isInteger(nova) && nova > 0 && nova > numeroDaVersao(atual);

/**
 * Só baixa da publicação oficial:
 * github.com/tonysantquees95-code/<mayvis-ai|Venus-core>/releases/download/<tag>/<instalador esperado>,
 * ou do link temporário assinado do GitHub que o servidor entrega (objects/release-assets.githubusercontent.com).
 * Nesse segundo caso quem amarra o conteúdo é o SHA-256 obrigatório, conferido no download e de novo antes de executar.
 * Qualquer outro dono, repositório, arquivo ou host é recusado, mesmo sendo https do GitHub.
 */
export function urlSegura(u) {
  try {
    const x = new URL(String(u));
    if (x.protocol !== "https:") return false;
    if (HOSTS_ASSINADOS.has(x.hostname.toLowerCase())) return true;
    if (x.hostname.toLowerCase() !== "github.com") return false;
    const partes = x.pathname.split("/").filter(Boolean).map(decodeURIComponent);
    return (
      partes.length === 6 &&
      partes[0] === "tonysantquees95-code" &&
      REPOS_ACEITOS.has(partes[1].toLowerCase()) &&
      partes[2] === "releases" &&
      partes[3] === "download" &&
      INSTALADOR.test(partes[5])
    );
  } catch {
    return false;
  }
}

export const shaValido = (s) => typeof s === "string" && /^[0-9a-f]{64}$/i.test(s.trim());

/** Valida a resposta do servidor. Sem SHA-256 válido, não há atualização. Devolve { numero, notas, tamanho, sha256, url } ou null. */
export function lerInfo(j) {
  if (!j || typeof j !== "object") return null;
  const numero = Number(j.numero);
  if (!Number.isInteger(numero) || numero <= 0) return null;
  if (!urlSegura(j.url)) return null;
  if (!shaValido(j.sha256)) return null;
  const sha256 = j.sha256.trim().toLowerCase();
  const tamanho = Number.isFinite(Number(j.tamanho)) ? Math.max(0, Number(j.tamanho)) : 0;
  if (tamanho > LIMITE_DE_BYTES) return null;
  return { numero, notas: typeof j.notas === "string" ? j.notas.slice(0, 600) : "", tamanho, sha256, url: String(j.url) };
}

/** O arquivo confere com o que o servidor disse? O SHA-256 é obrigatório: sem ele, nunca confere. */
export function arquivoConfere(info, tamanhoBaixado, sha256Baixado) {
  if (!info || !shaValido(info.sha256) || !shaValido(String(sha256Baixado ?? ""))) return false;
  if (info.tamanho && tamanhoBaixado !== info.tamanho) return false;
  if (String(sha256Baixado).trim().toLowerCase() !== info.sha256.trim().toLowerCase()) return false;
  return tamanhoBaixado > 1_000_000; // um instalador de verdade tem megabytes
}

/** Instalação silenciosa do NSIS: atualiza por cima e abre a Mayvis AI de novo. */
export const argsDoInstalador = () => ["/S", "--updated", "--force-run"];
