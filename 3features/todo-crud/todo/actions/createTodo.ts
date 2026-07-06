"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/5shared/lib/auth/authOptions";
import { prisma } from "@/prisma/client";
import { ActionResult } from "@/5shared/lib/types/action-result";
import { TodoItem } from "@entities/todo";
import { CreateTodoFormData } from "@features/todo-crud/todo/createTodo/CreateTodo.type";
import { revalidatePath } from "next/cache";
import { redis } from "@/5shared/lib/redis/redis";
import { ErrorCode } from "@/5shared/lib/errors";

export async function createTodo(data: CreateTodoFormData): Promise<ActionResult<TodoItem>> {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return { status: "error", errorCode: ErrorCode.UNAUTHORIZED };
  }

  if (session.user.isBanned) {
    return { status: "banned" };
  }

  try {
    const todo = await prisma.todo.create({
      data: {
        title: data.title.trim(),
        description: data.description?.trim() ?? null,
        completed: data.completed,
        userId: Number(session.user.id),
      },
    });

    revalidatePath("/profile");
    await redis.del(`user:todos:${session.user.id}`);
    return { status: "success", data: todo };
  } catch {
    return { status: "error", errorCode: ErrorCode.SOMETHING_WRONG };
  }
}
