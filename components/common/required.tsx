import type { ReactNode } from "react";

interface RequiredProps {
  children?: ReactNode;
}

export default function Required({ children }: RequiredProps) {
  return (
    <span className="ms-1 text-destructive" aria-hidden="true">
      {children ?? "*"}
    </span>
  );
}
