"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/5shared/lib/auth/authOptions";
import { prisma } from "@/prisma/client";
import { ActionSuccess, ActionError } from "@/5shared/lib/types/action-result";
import { TodoItem } from "@entities/todo";
import { redis } from "@/5shared/lib/redis/redis";
import { ErrorCode } from "@/5shared/lib/errors";

const CACHE_TTL = 300;

export async function getTodos(): Promise<ActionSuccess<TodoItem[]> | ActionError> {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return { status: "error", errorCode: ErrorCode.UNAUTHORIZED };
  }

  const cacheKey = `user:todos:${session.user.id}`;

  try {
    const cached = await redis.get<TodoItem[]>(cacheKey);
    if (cached) {
      return { status: "success", data: cached };
    }

    const todos = await prisma.todo.findMany({
      where: { userId: Number(session.user.id), deletedAt: null },
      orderBy: { createdAt: "desc" },
    });

    await redis.setex(cacheKey, CACHE_TTL, JSON.stringify(todos));

    return { status: "success", data: todos };
  } catch {
    return { status: "error", errorCode: ErrorCode.SOMETHING_WRONG };
  }
}
