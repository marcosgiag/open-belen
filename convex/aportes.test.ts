/// <reference types="vite/client" />

import { convexTest } from "convex-test";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { api } from "./_generated/api";
import schema from "./schema";

const modulos = import.meta.glob(["./aportes.ts", "./_generated/*.js"]);

const visitante = "a1111111-1111-4111-8111-111111111111";
const solicitud = "b2222222-2222-4222-8222-222222222222";
const otroAporte = "b3333333-3333-4333-8333-333333333333";
const hostname = "marcosgiag.github.io";
const envio = {
  visitante,
  solicitud,
  token: "token-de-prueba",
  datos: { tipo: "estrella", autor: "  Lucía  ", intencion: "Por las familias" } as const,
};

function simularCaptcha(cambios = {}) {
  const verificar = vi.fn(async () => Response.json({
    success: true,
    hostname,
    action: "aportar",
    cdata: visitante,
    ...cambios,
  }));
  vi.stubGlobal("fetch", verificar);
  return verificar;
}

beforeEach(() => {
  vi.stubEnv("TURNSTILE_SECRET_KEY", "secreto-de-prueba");
  vi.stubEnv("TURNSTILE_HOSTNAME", hostname);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

test("publica inmediatamente solo los datos de la ficha y refleja el retiro administrativo", async () => {
  simularCaptcha();
  const app = convexTest(schema, modulos);
  expect((await app.query(api.aportes.listar, { cursor: null })).page).toEqual([]);
  const id = await app.action(api.aportes.publicar, envio);
  expect((await app.query(api.aportes.listar, { cursor: null })).page).toEqual([
    { ...envio.datos, _id: id, autor: "Lucía" },
  ]);
  await app.run(async (ctx) => { await ctx.db.delete(id); });
  expect((await app.query(api.aportes.listar, { cursor: null })).page).toEqual([]);
});

test("un reintento conserva el id y solo permite un aporte nuevo cada 30 segundos", async () => {
  simularCaptcha();
  vi.useFakeTimers();
  const inicio = Date.now();
  const app = convexTest(schema, modulos);
  const id = await app.action(api.aportes.publicar, envio);
  expect(await app.action(api.aportes.publicar, envio)).toBe(id);
  vi.setSystemTime(inicio + 29_999);
  await expect(app.action(api.aportes.publicar, { ...envio, solicitud: otroAporte })).rejects.toThrow(/espera/);
  vi.setSystemTime(inicio + 30_000);
  expect(await app.action(api.aportes.publicar, { ...envio, solicitud: otroAporte })).not.toBe(id);
  expect((await app.query(api.aportes.listar, { cursor: null })).page).toHaveLength(2);
});

test.each([
  { success: false },
  { hostname: "otro.example" },
  { action: "otra" },
  { cdata: "otro-visitante" },
])("rechaza un CAPTCHA inválido o desvinculado: %j", async (respuesta) => {
  simularCaptcha(respuesta);
  const app = convexTest(schema, modulos);
  await expect(app.action(api.aportes.publicar, envio)).rejects.toThrow(/verificacion_fallida/);
  expect((await app.query(api.aportes.listar, { cursor: null })).page).toEqual([]);
});

test.each([
  { intencion: "a".repeat(251), codigo: "longitud" },
  { intencion: "<b>Hola</b>", codigo: "texto_invalido" },
  { intencion: "Una frase con imbécil.", codigo: "texto_ofensivo" },
])("rechaza texto inválido antes de verificar el CAPTCHA: $codigo", async ({ intencion, codigo }) => {
  const verificar = simularCaptcha();
  const app = convexTest(schema, modulos);
  const datos = { ...envio.datos, intencion };
  await expect(app.action(api.aportes.publicar, { ...envio, datos })).rejects.toThrow(new RegExp(codigo));
  expect(verificar).not.toHaveBeenCalled();
});

test("valida la ubicación y el color de las figuras de suelo", async () => {
  simularCaptcha();
  const app = convexTest(schema, modulos);
  const casa = { tipo: "casa", autor: "Lucía", x: 6, z: 4, color: "#d8b892" } as const;
  await expect(app.action(api.aportes.publicar, {
    ...envio, datos: { ...casa, x: 20 },
  })).rejects.toThrow(/figura_invalida/);
  await expect(app.action(api.aportes.publicar, {
    ...envio, datos: { ...casa, color: "rojo" },
  })).rejects.toThrow(/figura_invalida/);
  expect(await app.action(api.aportes.publicar, { ...envio, datos: casa })).toBeTypeOf("string");
});
