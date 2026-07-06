"use client";

import { useErrorTranslation, ErrorCode } from "@/5shared/lib/errors";

type TodoListErrorProps = {
  errorCode: ErrorCode;
};

export function TodoListError({ errorCode }: TodoListErrorProps) {
  const translateError = useErrorTranslation();

  return <p className="text-sm text-red-500">{translateError(errorCode)}</p>;
}
