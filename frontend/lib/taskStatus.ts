export type TaskStatus =
  | "ACTIVE"
  | "PENDING"
  | "COMPLETED"
  | "DELAYED";

export const TASK_STATUS_CONFIG: Record<
  TaskStatus,
  {
    label: string;

    text: string;

    bg: string;

    border: string;
  }
> = {
  ACTIVE: {
    label: "ACTIVE",

    text: "text-blue-700",

    bg: "bg-blue-50",

    border: "border-blue-100",
  },

  PENDING: {
    label: "PENDING",

    text: "text-amber-700",

    bg: "bg-amber-50",

    border: "border-amber-100",
  },

  COMPLETED: {
    label: "COMPLETED",

    text: "text-emerald-700",

    bg: "bg-emerald-50",

    border: "border-emerald-100",
  },

  DELAYED: {
    label: "DELAYED",

    text: "text-rose-700",

    bg: "bg-rose-50",

    border: "border-rose-100",
  },
};