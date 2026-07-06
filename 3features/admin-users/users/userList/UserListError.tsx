"use client";

import { useErrorTranslation, ErrorCode } from "@/5shared/lib/errors";

type UserListErrorProps = {
  errorCode: ErrorCode;
};

export function UserListError({ errorCode }: UserListErrorProps) {
  const translateError = useErrorTranslation();

  return (
    <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded text-red-700">
      {translateError(errorCode)}
    </div>
  );
}
