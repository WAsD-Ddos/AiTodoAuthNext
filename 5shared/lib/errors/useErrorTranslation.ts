"use client";

import { useTranslations } from "next-intl";
import { ErrorCode } from "./codes";

export function useErrorTranslation() {
  const t = useTranslations('Errors');
  
  return (errorCode: ErrorCode): string => {
    return t(errorCode);
  };
}
