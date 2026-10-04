
import { mutate } from "swr";
import { swrKeys } from "./keys";

export async function invalidateAfterBusinessChange(bizId?: string) {
  await Promise.all([
    mutate(swrKeys.myBusinesses()),
    bizId ? mutate(swrKeys.business(bizId)) : Promise.resolve(),
  ]);
}

export async function invalidateAfterPaymentSubmit(bizId: string) {
  await Promise.all([
    mutate(swrKeys.myPayments(bizId)),
    mutate(swrKeys.businessSubscription(bizId)),
  ]);
}

export async function invalidateAfterAdminApprove() {
  await Promise.all([
    mutate(swrKeys.adminPendingPayments()),
    mutate(swrKeys.myBusinesses()),
  ]);
}

export async function invalidateAfterMenuChange(bizId: string) {
  await Promise.all([
    mutate(swrKeys.categories(bizId)),
    mutate(swrKeys.items(bizId)),
  ]);
}

export async function invalidateAfterTableChange(bizId: string) {
  await mutate(swrKeys.tables(bizId));
}

export async function invalidateAll() {
  await mutate(() => true, undefined, { revalidate: true });
}
