
export const swrKeys = {
  // کاربر
  me: () => ["me"] as const,
  myBusinesses: () => ["businesses", "mine"] as const,

  // کسب‌وکار
  business: (id: string) => ["business", id] as const,

  // منو
  categories: (bizId: string) => ["categories", bizId] as const,
  items: (bizId: string, catId?: string) =>
    catId
      ? (["items", bizId, catId] as const)
      : (["items", bizId] as const),

  // میز
  branches: (bizId: string) => ["branches", bizId] as const,
  tables: (bizId: string, branchId?: string) =>
    branchId
      ? (["tables", bizId, branchId] as const)
      : (["tables", bizId] as const),

  // اشتراک
  plans: () => ["plans"] as const,
  paymentInfo: () => ["payment-info"] as const,
  myPayments: (bizId?: string) =>
    bizId
      ? (["payments", "mine", bizId] as const)
      : (["payments", "mine"] as const),
  businessSubscription: (bizId: string) =>
    ["subscription", bizId] as const,

  // ادمین
  adminPendingPayments: () => ["admin", "payments", "pending"] as const,
} as const;
