import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, counters, attendants, tickets, calls, systemConfig } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Obter ou criar configuração do sistema
 */
export async function getOrCreateSystemConfig() {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(systemConfig).limit(1);
  if (result.length > 0) return result[0];

  // Criar configuração padrão
  await db.insert(systemConfig).values({
    lastTicketNumber: 0,
    lastResetDate: new Date(),
    clinicName: "EcoClinic",
  });

  return (await db.select().from(systemConfig).limit(1))[0];
}

/**
 * Obter próximo número de senha
 */
export async function getNextTicketNumber() {
  const db = await getDb();
  if (!db) return null;

  const config = await getOrCreateSystemConfig();
  if (!config) return null;

  const nextNumber = config.lastTicketNumber + 1;
  await db.update(systemConfig).set({ lastTicketNumber: nextNumber });

  return nextNumber;
}

/**
 * Reiniciar senhas (resetar contador)
 */
export async function resetTickets() {
  const db = await getDb();
  if (!db) return false;

  await db.update(systemConfig).set({
    lastTicketNumber: 0,
    lastResetDate: new Date(),
  });

  return true;
}

/**
 * Criar nova senha com regra 3:1 (3 normais + 1 preferencial)
 */
export async function createTicket(type: "normal" | "preferential") {
  const db = await getDb();
  if (!db) return null;

  // Verificar regra 3:1 (3 normais + 1 preferencial)
  let finalType = type;
  if (type === "normal") {
    // Obter as últimas 3 senhas criadas
    const lastThree = await db
      .select()
      .from(tickets)
      .orderBy(desc(tickets.createdAt))
      .limit(3);

    // Se as últimas 3 senhas são normais, a próxima deve ser preferencial
    if (lastThree.length === 3 && lastThree.every(t => t.type === "normal")) {
      finalType = "preferential";
    }
  }

  const number = await getNextTicketNumber();
  if (!number) return null;

  const prefix = finalType === "normal" ? "N" : "P";
  const formattedNumber = `${prefix}${String(number).padStart(3, "0")}`;

  await db.insert(tickets).values({
    number,
    type: finalType,
    status: "waiting",
  });

  // Obter a senha criada
  const created = await db
    .select()
    .from(tickets)
    .where(eq(tickets.number, number))
    .limit(1);

  if (created.length > 0) {
    return {
      ...created[0],
      displayNumber: formattedNumber,
    };
  }

  return null;
}

/**
 * Obter senhas aguardando
 */
export async function getWaitingTickets() {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(tickets).where(eq(tickets.status, "waiting")).orderBy(tickets.createdAt);
}

/**
 * Obter senhas chamadas (histórico)
 */
export async function getCalledTickets() {
  const db = await getDb();
  if (!db) return [];

  const calledTickets = await db.select().from(tickets).where(eq(tickets.status, "called")).orderBy(desc(tickets.calledAt));
  
  // Enriquecer com informações de guichê e atendente
  const enriched = await Promise.all(
    calledTickets.map(async (ticket) => {
      let counterNumber = "";
      let attendantName = "Atendente";
      
      if (ticket.counterId) {
        const counterResult = await db.select().from(counters).where(eq(counters.id, ticket.counterId)).limit(1);
        if (counterResult.length > 0) {
          counterNumber = String(counterResult[0].number);
        }
      }
      
      if (ticket.attendantId) {
        const attendantResult = await db.select().from(attendants).where(eq(attendants.id, ticket.attendantId)).limit(1);
        if (attendantResult.length > 0) {
          attendantName = attendantResult[0].name;
        }
      }
      
      const displayNumber = `${ticket.type === "normal" ? "N" : "P"}${String(ticket.number).padStart(3, "0")}`;
      
      return {
        ...ticket,
        counterNumber,
        attendantName,
        displayNumber,
      };
    })
  );
  
  return enriched;
}

/**
 * Obter senha atual (primeira da fila)
 */
export async function getCurrentTicket() {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(tickets)
    .where(eq(tickets.status, "called"))
    .orderBy(desc(tickets.calledAt))
    .limit(1);

  if (result.length === 0) return null;

  const ticket = result[0];
  let attendantName = "Atendente";
  let counterNumber = "";

  if (ticket.counterId) {
    const counterResult = await db
      .select()
      .from(counters)
      .where(eq(counters.id, ticket.counterId))
      .limit(1);
    if (counterResult.length > 0) {
      counterNumber = String(counterResult[0].number);
    }
  }

  if (ticket.attendantId) {
    const attendantResult = await db
      .select()
      .from(attendants)
      .where(eq(attendants.id, ticket.attendantId))
      .limit(1);
    if (attendantResult.length > 0) {
      attendantName = attendantResult[0].name;
    }
  }

  const displayNumber = `${ticket.type === "normal" ? "N" : "P"}${String(ticket.number).padStart(3, "0")}`;

  return {
    ...ticket,
    attendantName,
    counterNumber,
    displayNumber,
  };
}

/**
 * Chamar próxima senha
 */
export async function callNextTicket(counterId: number, attendantId: number) {
  const db = await getDb();
  if (!db) return null;

  // Obter próxima senha em espera
  const waitingTickets = await db
    .select()
    .from(tickets)
    .where(eq(tickets.status, "waiting"))
    .orderBy(tickets.createdAt)
    .limit(1);

  if (waitingTickets.length === 0) return null;

  const ticket = waitingTickets[0];

  // Atualizar status da senha
  await db
    .update(tickets)
    .set({
      status: "called",
      calledAt: new Date(),
      counterId,
      attendantId,
    })
    .where(eq(tickets.id, ticket.id));

  // Registrar chamada
  await db.insert(calls).values({
    ticketId: ticket.id,
    counterId,
    attendantId,
    calledAt: new Date(),
  });

  // Obter nome do atendente
  const attendantResult = await db
    .select()
    .from(attendants)
    .where(eq(attendants.id, attendantId))
    .limit(1);

  const attendantName = attendantResult.length > 0 ? attendantResult[0].name : "Atendente";
  const displayNumber = `${ticket.type === "normal" ? "N" : "P"}${String(ticket.number).padStart(3, "0")}`;
  const counterNumberStr = String(counterId);

  return {
    ...ticket,
    attendantName,
    counterNumber: counterNumberStr,
    displayNumber,
  };
}

/**
 * Obter senhas rechamadas
 */
export async function getRecalledTickets() {
  const db = await getDb();
  if (!db) return [];

  // Obter chamadas que foram feitas (histórico de recalls)
  const callsData = await db.select().from(calls).orderBy(desc(calls.calledAt));
  
  // Enriquecer com informações de ticket, guichê e atendente
  const enriched = await Promise.all(
    callsData.map(async (call) => {
      let displayNumber = "";
      let counterNumber = "";
      let attendantName = "Atendente";
      let ticketType = "normal";
      
      // Obter informações do ticket
      if (call.ticketId) {
        const ticketResult = await db.select().from(tickets).where(eq(tickets.id, call.ticketId)).limit(1);
        if (ticketResult.length > 0) {
          const ticket = ticketResult[0];
          ticketType = ticket.type;
          displayNumber = `${ticket.type === "normal" ? "N" : "P"}${String(ticket.number).padStart(3, "0")}`;
        }
      }
      
      // Obter informações do guichê
      if (call.counterId) {
        const counterResult = await db.select().from(counters).where(eq(counters.id, call.counterId)).limit(1);
        if (counterResult.length > 0) {
          counterNumber = String(counterResult[0].number);
        }
      }
      
      // Obter informações do atendente
      if (call.attendantId) {
        const attendantResult = await db.select().from(attendants).where(eq(attendants.id, call.attendantId)).limit(1);
        if (attendantResult.length > 0) {
          attendantName = attendantResult[0].name;
        }
      }
      
      return {
        ...call,
        displayNumber,
        counterNumber,
        attendantName,
        ticketType,
      };
    })
  );
  
  return enriched;
}

/**
 * Rechamar senha
 */
export async function recallTicket(ticketId: number, counterId: number, attendantId: number) {
  const db = await getDb();
  if (!db) return null;

  // Registrar nova chamada
  await db.insert(calls).values({
    ticketId,
    counterId,
    attendantId,
    calledAt: new Date(),
  });

  return true;
}

/**
 * Marcar senha como atendida
 */
export async function serveTicket(ticketId: number) {
  const db = await getDb();
  if (!db) return null;

  await db
    .update(tickets)
    .set({
      status: "served",
      servedAt: new Date(),
    })
    .where(eq(tickets.id, ticketId));

  return true;
}

/**
 * Obter guichês com atendentes
 */
export async function getCountersWithAttendants() {
  const db = await getDb();
  if (!db) return [];

  const result = await db.select().from(counters);
  const attendantsList = await db.select().from(attendants);

  return result.map(counter => ({
    ...counter,
    attendants: attendantsList.filter(a => a.counterId === counter.id),
  }));
}

/**
 * Obter estatísticas de atendimentos
 */
export async function getAttendanceStats(startDate?: Date, endDate?: Date, counterId?: number, attendantId?: number) {
  const db = await getDb();
  if (!db) return null;

  const start = startDate || new Date(new Date().setHours(0, 0, 0, 0));
  const end = endDate || new Date(new Date().setHours(23, 59, 59, 999));

  const allTickets = await db.select().from(tickets);
  let filteredTickets = allTickets.filter(
    t => t.createdAt >= start && t.createdAt <= end
  );

  // Aplicar filtros adicionais
  if (counterId) {
    filteredTickets = filteredTickets.filter(t => t.counterId === counterId);
  }
  if (attendantId) {
    filteredTickets = filteredTickets.filter(t => t.attendantId === attendantId);
  }

  const totalTickets = filteredTickets.length;
  const normalTickets = filteredTickets.filter(t => t.type === 'normal').length;
  const preferentialTickets = filteredTickets.filter(t => t.type === 'preferential').length;
  const servedTickets = filteredTickets.filter(t => t.status === 'served').length;

  const serviceTimes = filteredTickets
    .filter(t => t.calledAt && t.servedAt)
    .map(t => (t.servedAt!.getTime() - t.calledAt!.getTime()) / 1000);

  const avgServiceTime = serviceTimes.length > 0
    ? serviceTimes.reduce((a, b) => a + b, 0) / serviceTimes.length
    : 0;

  // Agrupar por dia
  const byDay: Record<string, number> = {};
  filteredTickets.forEach(t => {
    const day = new Date(t.createdAt).toISOString().split('T')[0];
    byDay[day] = (byDay[day] || 0) + 1;
  });

  // Agrupar por mês
  const byMonth: Record<string, number> = {};
  filteredTickets.forEach(t => {
    const month = new Date(t.createdAt).toISOString().slice(0, 7);
    byMonth[month] = (byMonth[month] || 0) + 1;
  });

  // Agrupar por ano
  const byYear: Record<string, number> = {};
  filteredTickets.forEach(t => {
    const year = new Date(t.createdAt).getFullYear().toString();
    byYear[year] = (byYear[year] || 0) + 1;
  });

  return {
    totalTickets,
    normalTickets,
    preferentialTickets,
    servedTickets,
    avgServiceTime: Math.round(avgServiceTime),
    byDay,
    byMonth,
    byYear,
  };
}
