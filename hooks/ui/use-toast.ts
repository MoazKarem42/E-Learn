"use client";

import { useCallback } from "react";
import { useSnackbar, type OptionsObject } from "notistack";

export const useToast = () => {
  const { enqueueSnackbar, closeSnackbar } = useSnackbar();

  const ToastSuccess = useCallback(
    (message: string, options?: OptionsObject) =>
      enqueueSnackbar(message, { variant: "success", ...options }),
    [enqueueSnackbar]
  );

  const ToastError = useCallback(
    (message: string, options?: OptionsObject) =>
      enqueueSnackbar(message, { variant: "error", ...options }),
    [enqueueSnackbar]
  );

  const ToastInfo = useCallback(
    (message: string, options?: OptionsObject) =>
      enqueueSnackbar(message, { variant: "info", ...options }),
    [enqueueSnackbar]
  );

  const ToastWarning = useCallback(
    (message: string, options?: OptionsObject) =>
      enqueueSnackbar(message, { variant: "warning", ...options }),
    [enqueueSnackbar]
  );

  return {
    ToastSuccess,
    ToastError,
    ToastInfo,
    ToastWarning,
    closeToast: closeSnackbar,
  };
};
