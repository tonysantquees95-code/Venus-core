// A conta do administrador (dono da Vetorial Tech): o servidor diz no batimento. Só ela usa a parte de assistente pessoal.
const CHAVE = "venus.admin";
type Guarda = Pick<Storage, "getItem" | "setItem" | "removeItem">;
const padrao = (): Guarda | null => { try { return localStorage; } catch { return null; } };

export function guardarAdmin(admin: unknown, g: Guarda | null = padrao()): void {
  if (typeof admin !== "boolean") return; // resposta sem a informação: mantém o que já sabia
  try { if (admin) g?.setItem(CHAVE, "1"); else g?.removeItem(CHAVE); } catch { /* sem armazenamento: fica bloqueado */ }
}
export function ehAdmin(g: Guarda | null = padrao()): boolean {
  try { return g?.getItem(CHAVE) === "1"; } catch { return false; }
}
