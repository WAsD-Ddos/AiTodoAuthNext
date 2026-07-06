"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/5shared/lib/auth/authOptions";
import { prisma } from "@/prisma/client";
import { ActionResult } from "@/5shared/lib/types/action-result";
import { redis } from "@/5shared/lib/redis/redis";
import { ErrorCode } from "@/5shared/lib/errors";

export async function banUser(
  userId: number,
  durationSeconds?: number,
): Promise<ActionResult<void>> {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return { status: "error", errorCode: ErrorCode.UNAUTHORIZED };
  }

  if (session.user.role !== "ADMIN") {
    return { status: "error", errorCode: ErrorCode.FORBIDDEN };
  }

  try {
const updated = await prisma.user.update({
  where: { 
    id: userId
  },
  data: {
    bannedAt: new Date(),
    bannedUntil: durationSeconds
      ? new Date(Date.now() + durationSeconds * 1000)
      : null,
  },
  select: { id: true },
});



    if (durationSeconds) {
      await redis.set(`blacklist:${updated.id}`, "banned", { ex: durationSeconds });
    } else {
      await redis.set(`blacklist:${updated.id}`, "banned"); // без TTL = постоянный
    }
    
    await redis.del("admin:users");
    return { status: "success" };
  } catch {
    return { status: "error", errorCode: ErrorCode.BAN_FAILED };
  }
}
