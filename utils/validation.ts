import type { RegisterOptions } from "react-hook-form";
import { EMAIL_REGEX, PHONE_REGEX } from "@/constants/regex";

export const getEmailRule = (message: string): RegisterOptions["pattern"] => ({
  value: EMAIL_REGEX,
  message,
});

export const getPhoneRule = (message: string): RegisterOptions["pattern"] => ({
  value: PHONE_REGEX,
  message,
});

export const getMinLengthRule = (min: number, message: string): RegisterOptions["minLength"] => ({
  value: min,
  message,
});

export const getMaxLengthRule = (max: number, message: string): RegisterOptions["maxLength"] => ({
  value: max,
  message,
});
