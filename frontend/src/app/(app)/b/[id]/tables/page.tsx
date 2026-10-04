
"use client";

import { useEffect, useState, useRef } from "react";
import useSWR from "swr";
import QRCode from "qrcode";
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
  QrCode,
  Download,
  Printer,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogHeader, DialogBody, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import * as tablesApi from "@/lib/api/tables";
import * as tenantApi from "@/lib/api/tenant";
import type { Table } from "@/lib/api/tables";
import { useBusinessContext } from "../business-context";

export default function BusinessTablesPage() {
  const biz = useBusinessContext();
  const [dialog, setDialog] = useState<{ open: boolean; edit?: Table }>({ open: false });
  const [qrTable, setQrTable] = useState<Table | null>(null);

  const { data: branches } = useSWR(
    ["branches", biz.id],
    () => tenantApi.listBranches(biz.id)
  );

  const branchId = branches?.[0]?.id;

  const { data: tables, mutate, isLoading } = useSWR(
    branchId ? ["tables", branchId] : null,
    () => tablesApi.listTables(branchId!)
  );

  async function deleteTable(id: string) {
    if (!confirm("این میز حذف شود؟")) return;
    try {
      await tablesApi.deleteTable(id);
      mutate();
    } catch (e: any) {
      alert(e.message);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold mb-1">میزها</h1>
          <p className="text-sm text-muted-foreground">
            میزهای {biz.name} و QR اختصاصی هر میز
          </p>
        </div>
        {branchId && (
          <Button onClick={() => setDialog({ open: true })} className="gap-1">
            <Plus className="w-4 h-4" />
            افزودن میز
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground p-4">
          <Loader2 className="w-4 h-4 animate-spin" />
          در حال بارگذاری...
        </div>
      ) : tables && tables.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tables.map((t) => (
            <Card key={t.id} className="p-5">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="text-2xl font-bold mb-1">میز {t.number}</div>
                  <div className="text-xs text-muted-foreground">
                    {t.capacity} نفر{t.location ? ` · ${t.location}` : ""}
                  </div>
                </div>
                <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <QrCode className="w-5 h-5" />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setQrTable(t)}
                  className="flex-1 gap-1"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  QR
                </Button>
                <button
                  onClick={() => setDialog({ open: true, edit: t })}
                  className="w-9 h-9 rounded-lg border border-border hover:bg-muted flex items-center justify-center"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => deleteTable(t.id)}
                  className="w-9 h-9 rounded-lg border border-border hover:bg-muted flex items-center justify-center text-destructive"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-10 text-center">
          <div className="w-12 h-12 mx-auto rounded-xl bg-muted flex items-center justify-center text-muted-foreground mb-4">
            <QrCode className="w-6 h-6" />
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            هنوز میزی نساخته‌ای
          </p>
          {branchId && (
            <Button onClick={() => setDialog({ open: true })} className="gap-1">
              <Plus className="w-4 h-4" />
              ساخت اولین میز
            </Button>
          )}
        </Card>
      )}

      {branchId && (
        <TableDialog
          open={dialog.open}
          edit={dialog.edit}
          branchId={branchId}
          onClose={() => setDialog({ open: false })}
          onSaved={() => {
            mutate();
            setDialog({ open: false });
          }}
        />
      )}

      {qrTable && <QRDialog table={qrTable} onClose={() => setQrTable(null)} />}
    </div>
  );
}

function TableDialog({
  open,
  edit,
  branchId,
  onClose,
  onSaved,
}: {
  open: boolean;
  edit?: Table;
  branchId: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [number, setNumber] = useState("");
  const [capacity, setCapacity] = useState("4");
  const [location, setLocation] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setNumber(edit?.number || "");
      setCapacity(edit ? String(edit.capacity) : "4");
      setLocation(edit?.location || "");
    }
  }, [open, edit]);

  async function save() {
    if (!number.trim()) return;
    setSaving(true);
    try {
      const cap = parseInt(capacity, 10) || 4;
      if (edit) {
        await tablesApi.updateTable(edit.id, { number, capacity: cap, location });
      } else {
        await tablesApi.createTable({
          branch_id: branchId,
          number,
          capacity: cap,
          location,
        });
      }
      onSaved();
    } catch (e: any) {
      alert(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogHeader
        title={edit ? "ویرایش میز" : "میز جدید"}
        description="شماره میز و ظرفیت"
      />
      <DialogBody>
        <div className="space-y-1.5">
          <Label htmlFor="tbl-num">شماره میز</Label>
          <Input
            id="tbl-num"
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            placeholder="۱"
            autoFocus
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="tbl-cap">ظرفیت (نفر)</Label>
          <Input
            id="tbl-cap"
            type="number"
            dir="ltr"
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="tbl-loc">موقعیت (اختیاری)</Label>
          <Input
            id="tbl-loc"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="کنار پنجره"
          />
        </div>
      </DialogBody>
      <DialogFooter>
        <Button variant="ghost" onClick={onClose}>
          انصراف
        </Button>
        <Button onClick={save} disabled={saving || !number.trim()}>
          {saving ? "در حال ذخیره..." : "ذخیره"}
        </Button>
      </DialogFooter>
    </Dialog>
  );
}

function QRDialog({ table, onClose }: { table: Table; onClose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [url, setUrl] = useState("");

  useEffect(() => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const menuUrl = `${origin}/m/${table.qr_token}`;
    setUrl(menuUrl);

    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, menuUrl, {
        width: 280,
        margin: 2,
        color: { dark: "#000000", light: "#ffffff" },
      });
    }
  }, [table]);

  function download() {
    if (!canvasRef.current) return;
    const link = document.createElement("a");
    link.download = `miz-${table.number}.png`;
    link.href = canvasRef.current.toDataURL("image/png");
    link.click();
  }

  function print() {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL("image/png");
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`
      <html dir="rtl">
        <head>
          <title>میز ${table.number}</title>
          <style>
            body { display: flex; flex-direction: column; align-items: center;
              justify-content: center; min-height: 100vh; margin: 0;
              font-family: sans-serif; }
            h1 { font-size: 32px; margin-bottom: 20px; }
            img { width: 300px; }
            p { color: #666; margin-top: 20px; }
          </style>
        </head>
        <body>
          <h1>میز ${table.number}</h1>
          <img src="${dataUrl}" />
          <p>برای دیدن منو، QR را با دوربین گوشی اسکن کنید</p>
          <script>setTimeout(() => window.print(), 500);</script>
        </body>
      </html>
    `);
    w.document.close();
  }

  return (
    <Dialog open onClose={onClose}>
      <DialogHeader
        title={`QR میز ${table.number}`}
        description="برای چاپ روی میز"
      />
      <DialogBody>
        <div className="flex justify-center py-4 bg-white rounded-xl">
          <canvas ref={canvasRef} />
        </div>
        <p
          className="text-xs text-muted-foreground text-center break-all"
          dir="ltr"
        >
          {url}
        </p>
      </DialogBody>
      <DialogFooter>
        <Button variant="outline" onClick={print} className="gap-1">
          <Printer className="w-4 h-4" />
          چاپ
        </Button>
        <Button onClick={download} className="gap-1">
          <Download className="w-4 h-4" />
          دانلود PNG
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
