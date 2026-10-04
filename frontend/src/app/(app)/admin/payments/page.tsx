
"use client";

import { useState } from "react";
import {
  Loader2,
  Check,
  X,
  Clock,
  FileText,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogHeader,
  DialogBody,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import * as subApi from "@/lib/api/subscription";
import type { ManualPayment } from "@/lib/api/subscription";
import { useAdminPendingPayments } from "@/hooks/useSubscription";
import { invalidateAfterAdminApprove } from "@/lib/swr/mutations";
import { formatPrice } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth";

export default function AdminPaymentsPage() {
  const user = useAuthStore((s) => s.user);
  const isAdmin = !!user?.is_super_admin;

  const { data: payments, isLoading, mutate } = useAdminPendingPayments(isAdmin);

  const [detail, setDetail] = useState<ManualPayment | null>(null);
  const [reject, setReject] = useState<ManualPayment | null>(null);
  const [approving, setApproving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  if (!isAdmin) {
    return (
      <div className="p-8 text-center text-muted-foreground">دسترسی ندارید</div>
    );
  }

  async function approve(p: ManualPayment) {
    setApproving(true);
    try {
      await subApi.approvePayment(p.id);
      await invalidateAfterAdminApprove();
      await mutate();
      setDetail(null);
    } catch (e: any) {
      alert(e.message);
    } finally {
      setApproving(false);
    }
  }

  async function handleRefresh() {
    setRefreshing(true);
    await mutate();
    setTimeout(() => setRefreshing(false), 500);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold mb-1">تأیید پرداخت‌ها</h1>
          <p className="text-sm text-muted-foreground">
            پرداخت‌های دستی در انتظار تأیید
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={refreshing}
          className="gap-2"
        >
          <RefreshCw className={refreshing ? "w-3.5 h-3.5 animate-spin" : "w-3.5 h-3.5"} />
          بروزرسانی
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center gap-2 text-muted-foreground p-4">
          <Loader2 className="w-4 h-4 animate-spin" />
          در حال بارگذاری...
        </div>
      ) : payments && payments.length > 0 ? (
        <div className="space-y-3">
          {payments.map((p) => (
            <Card
              key={p.id}
              className="p-5 flex items-center gap-4 cursor-pointer hover:border-primary/50 transition-colors"
              onClick={() => setDetail(p)}
            >
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium mb-1">
                  پلن {p.plan_name} · {p.months} ماه
                </div>
                <div className="text-xs text-muted-foreground flex items-center gap-3 flex-wrap">
                  <span>
                    کد: <span dir="ltr">{p.tracking_code || "—"}</span>
                  </span>
                  <span>{new Date(p.created_at).toLocaleString("fa-IR")}</span>
                </div>
              </div>
              <div className="text-sm font-bold whitespace-nowrap">
                {formatPrice(p.total_amount)}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-10 text-center">
          <div className="text-4xl mb-3">✅</div>
          <p className="text-muted-foreground text-sm">
            هیچ پرداختی در انتظار تأیید نیست
          </p>
        </Card>
      )}

      <PaymentDetailDialog
        payment={detail}
        approving={approving}
        onClose={() => setDetail(null)}
        onApprove={() => detail && approve(detail)}
        onReject={() => {
          setReject(detail);
          setDetail(null);
        }}
      />

      <RejectDialog
        payment={reject}
        onClose={() => setReject(null)}
        onDone={async () => {
          await mutate();
          setReject(null);
        }}
      />
    </div>
  );
}

function PaymentDetailDialog({
  payment,
  approving,
  onClose,
  onApprove,
  onReject,
}: {
  payment: ManualPayment | null;
  approving: boolean;
  onClose: () => void;
  onApprove: () => void;
  onReject: () => void;
}) {
  if (!payment) return null;

  return (
    <Dialog open onClose={onClose}>
      <DialogHeader
        title="جزئیات پرداخت"
        description={`پلن ${payment.plan_name}`}
      />
      <DialogBody>
        <div className="space-y-3">
          <Row label="مبلغ پلن" value={formatPrice(payment.amount)} />
          <Row label="مالیات" value={formatPrice(payment.vat_amount)} />
          <Row
            label="مبلغ کل"
            value={formatPrice(payment.total_amount)}
            bold
          />
          <div className="border-t border-border pt-3 space-y-3">
            <Row label="کد پیگیری" value={payment.tracking_code || "—"} ltr />
            <Row label="مدت" value={`${payment.months} ماه`} />
          </div>

          {payment.note && (
            <div className="border-t border-border pt-3">
              <div className="text-xs text-muted-foreground mb-1">
                توضیح
              </div>
              <div className="text-sm">{payment.note}</div>
            </div>
          )}

          {payment.receipt_url && (
            <div className="border-t border-border pt-3">
              <div className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                <FileText className="w-3.5 h-3.5" />
                تصویر رسید
              </div>
              <a
                href={payment.receipt_url}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                <img
                  src={payment.receipt_url}
                  alt="رسید"
                  className="w-full rounded-xl border border-border max-h-80 object-contain bg-muted"
                />
                <div className="text-xs text-primary mt-2 flex items-center gap-1">
                  <ExternalLink className="w-3 h-3" />
                  باز کردن در تب جدید
                </div>
              </a>
            </div>
          )}
        </div>
      </DialogBody>
      <DialogFooter>
        <Button variant="destructive" onClick={onReject} className="gap-1">
          <X className="w-4 h-4" />
          رد کردن
        </Button>
        <Button onClick={onApprove} disabled={approving} className="gap-1">
          {approving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Check className="w-4 h-4" />
          )}
          تأیید و فعال‌سازی
        </Button>
      </DialogFooter>
    </Dialog>
  );
}

function RejectDialog({
  payment,
  onClose,
  onDone,
}: {
  payment: ManualPayment | null;
  onClose: () => void;
  onDone: () => Promise<void>;
}) {
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  if (!payment) return null;

  async function submit() {
    if (!reason.trim()) {
      setError("دلیل رد الزامی است");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await subApi.rejectPayment(payment!.id, reason);
      await onDone();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open onClose={onClose}>
      <DialogHeader title="رد پرداخت" />
      <DialogBody>
        <div className="space-y-1.5">
          <Label htmlFor="reason">دلیل رد</Label>
          <Input
            id="reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="مثلاً: مبلغ واریزی صحیح نیست"
          />
          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>
      </DialogBody>
      <DialogFooter>
        <Button variant="ghost" onClick={onClose}>
          انصراف
        </Button>
        <Button variant="destructive" onClick={submit} disabled={saving}>
          {saving ? "..." : "رد کردن"}
        </Button>
      </DialogFooter>
    </Dialog>
  );
}

function Row({
  label,
  value,
  bold,
  ltr,
}: {
  label: string;
  value: string;
  bold?: boolean;
  ltr?: boolean;
}) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className={bold ? "font-bold" : ""} dir={ltr ? "ltr" : undefined}>
        {value}
      </span>
    </div>
  );
}
