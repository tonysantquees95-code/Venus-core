import test from "node:test";
import assert from "node:assert/strict";
import { chavePix, cpfValido, crc16, faltando, lerEtiqueta, linhas, pixCopiaECola, precoNoPix, regrasDoCaixa, somar, telefoneParaWhatsApp, totalDe } from "../src/empresa/caixa.ts";

const vela = { sku: "7", nome: "Vela", preco: 2500, cheio: 3000, estoque: 1, origem: "app" };
const caneca = { sku: "CANECA", nome: "Caneca", preco: 4000, cheio: 4000, estoque: null, origem: "canal" };

test("carrinho, total, estoque e etiqueta", () => {
  let c = somar(somar({}, "7", 2), "CANECA");
  const l = linhas(c, [vela, caneca]);
  assert.equal(totalDe(l), 9000);
  assert.deepEqual(faltando(l), ["Vela"]);
  assert.deepEqual(somar(c, "CANECA", -1), { 7: 2 });
  assert.equal(lerEtiqueta("venus:p:7", [vela]), vela);
  assert.equal(lerEtiqueta("vel", [vela]), null);
});

test("desconto do Pix: promoção só entra se a regra deixar", () => {
  const r = regrasDoCaixa({ pagamento: { pix_desconto_pct: 10 } });
  assert.equal(precoNoPix(caneca, r), 3600);
  assert.equal(precoNoPix(vela, r), 2500);
  assert.equal(precoNoPix(vela, { ...r, pixEmPromocao: true }), 2250);
  assert.deepEqual(regrasDoCaixa(null), { aceitaPix: true, aceitaCartao: true, descontoPix: 0, pixEmPromocao: false });
});

test("Pix: mesmo CRC e mesmas chaves do app", () => {
  assert.equal(crc16("123456789"), "29B1");
  assert.equal(chavePix("51999998888"), "+5551999998888");
  assert.equal(chavePix("abc"), null);
  const p = pixCopiaECola("loja@exemplo.com", "Loja Á", "São Paulo", 4990);
  assert.match(p, /^000201010212/);
  assert.match(p, /540549\.90/);
  assert.match(p, /5906Loja A6009Sao Paulo/);
  assert.equal(p.slice(-4), crc16(p.slice(0, -4)));
});

test("recibo: CPF e telefone conferidos", () => {
  assert.equal(cpfValido("111.111.111-11"), null);
  assert.equal(cpfValido("529.982.247-25"), "52998224725");
  assert.equal(telefoneParaWhatsApp("(51) 99999-8888"), "5551999998888");
  assert.equal(telefoneParaWhatsApp("123"), null);
});
