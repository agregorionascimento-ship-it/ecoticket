import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import { eq } from "drizzle-orm";
import { counters, attendants } from "../drizzle/schema";
import { createTicket, getWaitingTickets, getCurrentTicket, callNextTicket, recallTicket, serveTicket, resetTickets, getAttendanceStats, getCountersWithAttendants, getCalledTickets, getRecalledTickets } from "./db";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  tickets: router({
    create: publicProcedure
      .input(z.object({ type: z.enum(["normal", "preferential"]) }))
      .mutation(async ({ input }) => {
        return createTicket(input.type);
      }),
    getWaiting: publicProcedure.query(async () => {
      return getWaitingTickets();
    }),
    getCurrent: publicProcedure.query(async () => {
      return getCurrentTicket();
    }),
    getCalled: publicProcedure.query(async () => {
      return getCalledTickets();
    }),
    getRecalled: publicProcedure.query(async () => {
      return getRecalledTickets();
    }),
    callNext: protectedProcedure
      .input(z.object({ counterId: z.number(), attendantId: z.number() }))
      .mutation(async ({ input }) => {
        return callNextTicket(input.counterId, input.attendantId);
      }),
    recall: protectedProcedure
      .input(z.object({ ticketId: z.number(), counterId: z.number(), attendantId: z.number() }))
      .mutation(async ({ input }) => {
        return recallTicket(input.ticketId, input.counterId, input.attendantId);
      }),
    serve: protectedProcedure
      .input(z.object({ ticketId: z.number() }))
      .mutation(async ({ input }) => {
        return serveTicket(input.ticketId);
      }),
    reset: publicProcedure.mutation(async () => {
      return resetTickets();
    }),
    getStats: publicProcedure
      .input(z.object({ startDate: z.date().optional(), endDate: z.date().optional(), counterId: z.number().optional(), attendantId: z.number().optional() }).optional())
      .query(async ({ input }) => {
        return getAttendanceStats(input?.startDate, input?.endDate, input?.counterId, input?.attendantId);
      }),
  }),

  counters: router({
    list: publicProcedure.query(async () => {
      return getCountersWithAttendants();
    }),
    create: protectedProcedure
      .input(z.object({ number: z.number(), name: z.string() }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        const result = await db.insert(counters).values({
          number: input.number,
          name: input.name,
          status: "available",
        });
        return { id: (result as any).insertId, ...input, status: "available" };
      }),
    update: protectedProcedure
      .input(z.object({ id: z.number(), name: z.string().optional(), status: z.enum(["available", "busy", "closed"]).optional() }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        const updates: any = {};
        if (input.name) updates.name = input.name;
        if (input.status) updates.status = input.status;
        await db.update(counters).set(updates).where(eq(counters.id, input.id));
        return true;
      }),
    delete: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        await db.delete(counters).where(eq(counters.id, input.id));
        return true;
      }),
  }),

  attendants: router({
    list: publicProcedure.query(async () => {
      const db = await getDb();
      if (!db) return [];
      return db.select().from(attendants);
    }),
    create: publicProcedure
      .input(z.object({ name: z.string(), counterId: z.number() }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        const result = await db.insert(attendants).values({
          name: input.name,
          counterId: input.counterId,
          status: "offline",
        });
        return { id: (result as any).insertId, ...input, status: "offline" };
      }),
    update: protectedProcedure
      .input(z.object({ id: z.number(), name: z.string().optional(), status: z.enum(["available", "busy", "break", "offline"]).optional() }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        const updates: any = {};
        if (input.name) updates.name = input.name;
        if (input.status) updates.status = input.status;
        await db.update(attendants).set(updates).where(eq(attendants.id, input.id));
        return true;
      }),
    delete: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        await db.delete(attendants).where(eq(attendants.id, input.id));
        return true;
      }),
  }),
});

export type AppRouter = typeof appRouter;
