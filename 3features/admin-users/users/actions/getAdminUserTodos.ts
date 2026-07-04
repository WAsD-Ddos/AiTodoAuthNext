"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/5shared/lib/auth/authOptions";
import { prisma } from "@/prisma/client";
import { ActionResult } from "@/5shared/lib/types/action-result";
import { TodoItem } from "@entities/todo";
import { redis } from "@/5shared/lib/redis/redis";
import { ErrorCode } from "@/5shared/lib/errors";

const CACHE_TTL = 3600;

export async function getAdminUserTodos(userId: number): Promise<ActionResult<TodoItem[]>> {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return { status: "error", errorCode: ErrorCode.UNAUTHORIZED };
  }

  if (session.user.role !== "ADMIN") {
    return { status: "error", errorCode: ErrorCode.FORBIDDEN };
  }

  const cacheKey = `admin:todos:${userId}`;

  try {
    const cached = await redis.get<TodoItem[]>(cacheKey);
    if (cached) {
      return { status: "success", data: cached };
    }

    const todos = await prisma.todo.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    await redis.setex(cacheKey, CACHE_TTL, JSON.stringify(todos));

    return { status: "success", data: todos };
  } catch {
    return { status: "error", errorCode: ErrorCode.SOMETHING_WRONG };
  }
}
