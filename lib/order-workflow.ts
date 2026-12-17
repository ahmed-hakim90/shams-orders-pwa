import type { Order, OrderStatus } from "./types";

type WorkflowStatus = { value: OrderStatus; label: string; description: string };

const operationalStatuses: WorkflowStatus[] = [
  { value: "on-hold", label: "قيد الانتظار", description: "محتاج تأكيد أو إجراء قبل التجهيز" },
  { value: "processing", label: "جاري التجهيز", description: "الفرع استلم الأوردر وبدأ تحضيره" },
  { value: "completed", label: "تم التسليم", description: "العميل استلم والأوردر اتقفل" },
  { value: "cancelled", label: "ملغي", description: "تم إيقاف تنفيذ الأوردر" },
];

const preorderStatuses: WorkflowStatus[] = [
  { value: "po-request", label: "طلب مسبق جديد", description: "السعر لسه محتاج تأكيد مع العميل" },
  { value: "po-confirmed", label: "طلب مسبق مؤكد", description: "العميل وافق على السعر ودفع 50%" },
  { value: "po-arrived", label: "طلب مسبق وصل", description: "المنتج وصل وفاضل 50% عند الاستلام" },
  ...operationalStatuses.filter((status) => status.value === "completed" || status.value === "cancelled"),
];

const statusLabels: Record<OrderStatus, string> = {
  pending: "بانتظار الدفع",
  "on-hold": "قيد الانتظار",
  processing: "جاري التجهيز",
  completed: "تم التسليم",
  cancelled: "ملغي",
  refunded: "مسترد",
  failed: "فشل الدفع",
  "checkout-draft": "مسودة دفع",
  "po-request": "طلب مسبق جديد",
  "po-confirmed": "طلب مسبق مؤكد",
  "po-arrived": "طلب مسبق وصل",
};

const fallbackTransitions: Partial<Record<OrderStatus, OrderStatus[]>> = {
  pending: ["on-hold", "processing", "cancelled"],
  failed: ["on-hold", "processing", "cancelled"],
  "on-hold": ["processing", "cancelled"],
  processing: ["on-hold", "completed", "cancelled"],
  completed: [],
  cancelled: [],
  "po-request": ["po-confirmed", "cancelled"],
  "po-confirmed": ["po-arrived", "cancelled"],
  "po-arrived": ["completed", "cancelled"],
};

export function isPreorder(order: Pick<Order, "created_via" | "status">) {
  return order.created_via === "shams-preorder" || order.status.startsWith("po-");
}

export function workflowStatuses(order: Pick<Order, "created_via" | "status">) {
  return isPreorder(order) ? preorderStatuses : operationalStatuses;
}

// A pre-order request takes no payment until the customer accepts the price.
export function paymentMethodLabel(order: Pick<Order, "payment_method" | "status">, fallback: string) {
  return order.payment_method || (order.status === "po-request" ? "لم يُدفع بعد" : fallback);
}

export function allowedStatusTransitions(order: Order) {
  return order.allowed_statuses || fallbackTransitions[order.status] || [];
}

export function statusLabel(status: OrderStatus) {
  return statusLabels[status] || status;
}
