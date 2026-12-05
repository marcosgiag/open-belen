import { ConvexError, v, type Infer } from "convex/values";
import { internal } from "./_generated/api";
import { action, internalMutation, query } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { datosAporte } from "./schema";

const intervalo = 30_000;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const terminosOfensivos = new Set(["idiota", "imbecil", "estupido", "estupida", "mierda", "puta", "puto"]);

function validarTexto(texto: string, maximo: number) {
  const limpio = texto.trim().normalize("NFC");
  if (!limpio || Array.from(limpio).length > maximo) {
    throw new ConvexError({ codigo: "longitud", maximo });
  }
  if (/[<>\p{Cc}\p{Cf}]/u.test(limpio) || /https?:|www\.|javascript:/i.test(limpio)) {
    throw new ConvexError({ codigo: "texto_invalido" });
  }
  const palabras = limpio.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").match(/\p{L}+/gu) ?? [];
  if (palabras.some((palabra) => terminosOfensivos.has(palabra))) {
    throw new ConvexError({ codigo: "texto_ofensivo" });
  }
  return limpio;
}

function validarAporte(datos: Infer<typeof datosAporte>): Infer<typeof datosAporte> {
  const autor = validarTexto(datos.autor, 40);
  if (datos.tipo === "estrella") {
    return { ...datos, autor, intencion: validarTexto(datos.intencion, 250) };
  }
  if (!Number.isFinite(datos.x) || !Number.isFinite(datos.z) ||
      Math.hypot(datos.x, datos.z) > 19 || !/^#[0-9a-f]{6}$/i.test(datos.color)) {
    throw new ConvexError({ codigo: "figura_invalida" });
  }
  return { ...datos, autor };
}

export const listar = query({
  args: { cursor: v.optional(v.union(v.string(), v.null())) },
  handler: async (ctx, { cursor = null }) => {
    const pagina = await ctx.db.query("aportes").order("asc").paginate({ cursor, numItems: 50, maximumRowsRead: 50 });
    return {
      page: pagina.page.map(({ _id, datos }) => ({ _id, ...datos })),
      isDone: pagina.isDone,
      continueCursor: pagina.continueCursor,
    };
  },
});

export const publicar = action({
  args: {
    datos: datosAporte,
    visitante: v.string(),
    solicitud: v.string(),
    token: v.string(),
  },
  handler: async (ctx, { datos, visitante, solicitud, token }): Promise<Id<"aportes">> => {
    if (!uuid.test(visitante) || !uuid.test(solicitud)) {
      throw new ConvexError({ codigo: "identificador_invalido" });
    }
    const aporte = validarAporte(datos);
    const secreto = process.env.TURNSTILE_SECRET_KEY;
    const hostname = process.env.TURNSTILE_HOSTNAME;
    if (!secreto || !hostname) {
      throw new ConvexError({ codigo: "verificacion_no_disponible" });
    }
    if (!token || token.length > 2048) {
      throw new ConvexError({ codigo: "verificacion_fallida" });
    }
    let verificacion: { success?: boolean; hostname?: string; action?: string; cdata?: string };
    try {
      const respuesta = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        body: new URLSearchParams({ secret: secreto, response: token }),
      });
      if (!respuesta.ok) throw new Error("Siteverify no respondió correctamente");
      verificacion = await respuesta.json();
    } catch {
      throw new ConvexError({ codigo: "verificacion_no_disponible" });
    }
    if (verificacion?.success !== true || verificacion.hostname !== hostname ||
        verificacion.action !== "aportar" || verificacion.cdata !== visitante) {
      throw new ConvexError({ codigo: "verificacion_fallida" });
    }
    return await ctx.runMutation(internal.aportes.guardar, { datos: aporte, visitante, solicitud });
  },
});

export const guardar = internalMutation({
  args: { datos: datosAporte, visitante: v.string(), solicitud: v.string() },
  handler: async (ctx, { datos, visitante, solicitud }) => {
    const existente = await ctx.db.query("aportes")
      .withIndex("por_solicitud", (q) => q.eq("visitante", visitante).eq("solicitud", solicitud))
      .unique();
    if (existente) return existente._id;

    const registro = await ctx.db.query("visitantes")
      .withIndex("por_identificador", (q) => q.eq("identificador", visitante))
      .unique();
    const ahora = Date.now();
    const restante = registro ? registro.ultimoAporte + intervalo - ahora : 0;
    if (restante > 0) {
      throw new ConvexError({ codigo: "espera", segundos: Math.ceil(restante / 1000) });
    }
    if (registro) {
      await ctx.db.patch(registro._id, { ultimoAporte: ahora });
    } else {
      await ctx.db.insert("visitantes", { identificador: visitante, ultimoAporte: ahora });
    }
    return await ctx.db.insert("aportes", { datos, visitante, solicitud });
  },
});
