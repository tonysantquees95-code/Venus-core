import test from "node:test";
import assert from "node:assert/strict";
import { classificar, comCincoHashtags, hashtagsDe, semRepetidas, tituloParecido, mesmoComeco } from "../src/empresa/variedade.ts";
import { lerIdeiasDePost, lerDocIdeias, docDeIdeias } from "../src/empresa/marketing.ts";
import { EMPRESA_VAZIA } from "../src/empresa/logica.ts";

const ctx = { ramo: "moda feminina", cidade: "Porto Alegre (RS)", marca: "Ana Modas" };

test("sempre exatamente 5 hashtags, com cidade e marca", () => {
  for (const l of ["Chegou!", "Chegou! #a1b #moda", "Chegou! #um1 #dois #tres #quatro #cinco #seis #sete"]) {
    const r = comCincoHashtags(l, ctx);
    assert.equal(hashtagsDe(r).length, 5, r);
    assert.equal((r.match(/#/g) ?? []).length, 5, r);
    assert.ok(hashtagsDe(r).includes("portoalegre") && hashtagsDe(r).includes("anamodas"), r);
  }
  const semNada = comCincoHashtags("Oi", { marca: "sua loja" });
  assert.equal(hashtagsDe(semNada).length, 5);
  assert.ok(!semNada.includes("#sualoja"));
});

test("aplicar de novo não muda; não repete o conjunto do post anterior", () => {
  const uma = comCincoHashtags("Chegou! #lookdodia #estilo #verao #saia", ctx);
  assert.equal(comCincoHashtags(uma, ctx), uma);
  assert.notDeepEqual(hashtagsDe(comCincoHashtags(uma, ctx, [hashtagsDe(uma)])).sort(), hashtagsDe(uma).sort());
});

test("tipos e ideias parecidas", () => {
  assert.equal(classificar("Semana", "Tudo com 20% off"), "Oferta");
  assert.equal(classificar("Dica de cuidado", "Lave do avesso."), "Dica");
  assert.equal(classificar("Cores", "Qual cor combina com você? Conta pra gente"), "Pergunta");
  assert.equal(classificar("Bastidores", "Embalando os pedidos"), "Bastidor");
  assert.ok(tituloParecido("Looks de verão leves", "Looks leves de verão"));
  assert.ok(mesmoComeco("Você já conhece nossa blusa?", "Você já conhece nossa calça?"));
  const r = semRepetidas([{ titulo: "Looks de verão leves", legenda: "A" }, { titulo: "Dica de lavagem", legenda: "B" }], [{ titulo: "Looks leves de verão", legenda: "C" }]);
  assert.equal(r.boas.length, 1);
  assert.equal(r.repetidas, 1);
});

test("ideias da IA saem com 5 hashtags e elas não se perdem na sincronização", () => {
  const longa = "palavra ".repeat(70);
  const l = lerIdeiasDePost(JSON.stringify({ ideias: [{ titulo: "A", legenda: `${longa} #um1 #dois` }] }), { ...EMPRESA_VAZIA, loja: "Ana Modas", cidade: "Porto Alegre", ramo: "moda feminina" });
  assert.equal(hashtagsDe(l[0].legenda).length, 5);
  const volta = lerDocIdeias(docDeIdeias(l))[0].legenda; // a leitura junta linhas em branco; o texto e as hashtags ficam
  assert.deepEqual(hashtagsDe(volta), hashtagsDe(l[0].legenda));
});
