import test from "node:test";
import assert from "node:assert/strict";
import { dataDoCampo, erroDaConexao, imagemServe, linhasDaAuditoria, nomeDoMovimento, nomeDoStatus, quando } from "../src/empresa/regrasDaLoja.ts";

test("data do post: só vale no futuro", () => {
  const agora = new Date("2026-12-03T10:00").getTime();
  assert.equal(dataDoCampo("", agora), null);
  assert.equal(dataDoCampo("2026-12-03T09:00", agora), null);
  assert.equal(dataDoCampo("2026-12-03T11:00", agora), agora + 3_600_000);
});

test("conexão do Instagram e imagem do post", () => {
  assert.match(erroDaConexao("@minhaloja", "x".repeat(30)), /números/);
  assert.match(erroDaConexao("17841400000000", "curto"), /token/);
  assert.equal(erroDaConexao(" 17841400000000 ", "x".repeat(30)), "");
  assert.equal(imagemServe("https://loja.com/a.jpg"), true);
  assert.equal(imagemServe("http://loja.com/a.jpg"), false);
  assert.equal(imagemServe(""), false);
});

test("rótulos e resumo da auditoria", () => {
  assert.equal(quando(0), "nunca");
  assert.equal(nomeDoStatus("agendado"), "Programado");
  assert.equal(nomeDoMovimento("venda"), "Baixa por venda");
  assert.deepEqual(linhasDaAuditoria({ total: 3 })[0], ["Produtos", 3]);
  assert.equal(linhasDaAuditoria({}).length, 8);
});
