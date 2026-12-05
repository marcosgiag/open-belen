import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const datosAporte = v.union(
  v.object({
    tipo: v.literal("estrella"),
    autor: v.string(),
    intencion: v.string(),
  }),
  v.object({
    tipo: v.union(v.literal("casa"), v.literal("oveja"), v.literal("palmera"), v.literal("pastor")),
    autor: v.string(),
    x: v.number(),
    z: v.number(),
    color: v.string(),
  }),
);

export default defineSchema({
  aportes: defineTable({
    datos: datosAporte,
    visitante: v.string(),
    solicitud: v.string(),
  }).index("por_solicitud", ["visitante", "solicitud"]),
  visitantes: defineTable({
    identificador: v.string(),
    ultimoAporte: v.number(),
  }).index("por_identificador", ["identificador"]),
});
