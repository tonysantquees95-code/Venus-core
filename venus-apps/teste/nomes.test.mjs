// Barra nome antigo em texto que a pessoa vê. Mesmo arquivo em todos os repositórios da suíte.
// Nome novo na lista abaixo = o antigo deixa de poder aparecer. Exceção justificada: uma linha em nomes.permitidos.json.
import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, existsSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const RAIZ = join(import.meta.dirname, "../..");
const PROIBIDOS = [
  ["Valeny", "Mayvis AI"], ["Valenial", "Mayvis AI"], ["Vindexial", "Vlop Clean"], ["Vortexial", "RoyalHub"],
  ["Vindex PDF", "PDFácil (site) ou PDF (dentro dos apps)"], ["Vênus Vitrine", "Mayvis Vitrine"], ["Venus Vitrine", "Mayvis Vitrine"],
  ["Mayvis AI Vitrine", "Mayvis Vitrine"], ["Hyperion", "RoyalHub"], ["Valen Robô", "Mayvis Robô"], ["PDFÃ", "PDFácil (acento quebrado)"],
];
const PULAR_PASTAS = new Set(["node_modules", ".git", "dist", "build", "target", "migrations", "legado", "gen", "public-pdf", "ocr", "fotos"]);
// histórico do que já foi mostrado (novidades antigas) e documentos de registro não são texto atual
const PULAR_ARQUIVOS = new Set(["novidades.ts", "Novidades.kt", "MANUAL.md", "CLAUDE.md", "README.md", "package-lock.json", "nomes.test.mjs", "nomes.permitidos.json", "pdf-lib.min.js"]);
const EXTENSOES = new Set([".ts", ".tsx", ".js", ".mjs", ".html", ".css", ".kt", ".java", ".rs", ".json", ".xml", ".toml", ".yml", ".kts"]);

function arquivos(pasta, saida = []) {
  for (const nome of readdirSync(pasta)) {
    if (PULAR_PASTAS.has(nome) || PULAR_ARQUIVOS.has(nome)) continue;
    const caminho = join(pasta, nome);
    const st = statSync(caminho);
    if (st.isDirectory()) arquivos(caminho, saida);
    else if (EXTENSOES.has(nome.slice(nome.lastIndexOf("."))) && st.size < 2_000_000) saida.push(caminho);
  }
  return saida;
}

test("nenhum nome antigo em texto visível", () => {
  const arq = join(import.meta.dirname, "nomes.permitidos.json");
  const permitidos = existsSync(arq) ? JSON.parse(readFileSync(arq, "utf8")) : [];
  const achados = [];
  for (const f of arquivos(RAIZ)) {
    const rel = relative(RAIZ, f).split(sep).join("/");
    const linhas = readFileSync(f, "utf8").split("\n");
    linhas.forEach((linha, i) => {
      // linha de novidade antiga (já mostrada às pessoas): é história, não texto atual
      if (/^\s*(\{ id: \d+, data: "|Item\(\d+, ")/.test(linha)) return;
      for (const [velho, novo] of PROIBIDOS) {
        // só palavra inteira: não pega nomes de código como appDoVindexial
        const re = new RegExp(`(?<![A-Za-zÀ-ÿ])${velho.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![A-Za-zÀ-ÿ])`);
        if (velho === "PDFÃ" ? linha.includes(velho) : re.test(linha)) {
          if (permitidos.some((p) => p.arquivo === rel && linha.includes(p.trecho) && p.motivo)) continue;
          achados.push(`${rel}:${i + 1}  "${velho}" → use "${novo}"`);
        }
      }
    });
  }
  assert.deepEqual(achados, [], "Nome antigo encontrado:\n" + achados.slice(0, 40).join("\n"));
});
