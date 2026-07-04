export enum ErrorCode {
  UNAUTHORIZED = "unauthorized",
  FORBIDDEN = "forbidden",
  SOMETHING_WRONG = "somethingWrong",
  BAN_FAILED = "banFailed",
  UNBAN_FAILED = "unbanFailed",
  DELETE_FAILED = "deleteFailed",
  LOGIN_TAKEN = "loginTaken",
  NOT_FOUND_OR_NO_ACCESS = "notFoundOrNoAccess",
  CHECK_STATUS_FAILED = "checkStatusFailed",
  RATE_LIMIT_EXCEEDED = "rateLimitExceeded",
  UNKNOWN_IP = "unknownIp",
}
