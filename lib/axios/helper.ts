import axios from "axios";
import type { ApiValidationErrors, AppError, LocalizedMessage } from "@/types/api";

interface RawApiErrorPayload {
  message?: string | Partial<LocalizedMessage>;
  code?: string;
  errors?: ApiValidationErrors;
}

const DEFAULT_ERROR_MESSAGE: LocalizedMessage = {
  en: "Something went wrong. Please try again.",
  ar: "حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.",
};

const NETWORK_ERROR_MESSAGE: LocalizedMessage = {
  en: "Network error. Please check your internet connection.",
  ar: "خطأ في الشبكة. يرجى التحقق من اتصالك بالإنترنت.",
};

const TIMEOUT_ERROR_MESSAGE: LocalizedMessage = {
  en: "Request timed out. Please try again.",
  ar: "انتهت مهلة الطلب. يرجى المحاولة مرة أخرى.",
};

const CANCELLED_ERROR_MESSAGE: LocalizedMessage = {
  en: "Request was cancelled.",
  ar: "تم إلغاء الطلب.",
};

const toLocalizedMessage = (
  rawMessage: string | Partial<LocalizedMessage> | undefined,
  fallback: LocalizedMessage = DEFAULT_ERROR_MESSAGE
): LocalizedMessage => {
  if (!rawMessage) {
    return fallback;
  }

  if (typeof rawMessage === "string") {
    return { en: rawMessage, ar: rawMessage };
  }

  return {
    en: rawMessage.en || rawMessage.ar || fallback.en,
    ar: rawMessage.ar || rawMessage.en || fallback.ar,
  };
};

export const normalizeAxiosError = (error: unknown): AppError => {
  if (axios.isCancel(error)) {
    return {
      message: CANCELLED_ERROR_MESSAGE,
      status: null,
      code: "ERR_CANCELED",
    };
  }

  if (axios.isAxiosError<RawApiErrorPayload>(error)) {
    if (!error.response) {
      const isTimeout = error.code === "ECONNABORTED";
      return {
        message: isTimeout ? TIMEOUT_ERROR_MESSAGE : NETWORK_ERROR_MESSAGE,
        status: null,
        code: error.code,
      };
    }

    const { status, data } = error.response;
    return {
      message: toLocalizedMessage(data?.message),
      status: status ?? null,
      code: data?.code ?? error.code,
      errors: data?.errors,
    };
  }

  if (error instanceof Error) {
    return {
      message: { en: error.message, ar: error.message },
      status: null,
    };
  }

  return {
    message: DEFAULT_ERROR_MESSAGE,
    status: null,
  };
};
