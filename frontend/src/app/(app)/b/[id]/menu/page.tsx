
"use client";

import { useEffect, useState } from "react";
import useSWR from "swr";
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
  FolderOpen,
  UtensilsCrossed,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogHeader, DialogBody, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import * as menuApi from "@/lib/api/menu";
import type { Category, Item } from "@/lib/api/menu";
import { formatPrice } from "@/lib/utils";
import { useBusinessContext } from "../business-context";
import { ImageUploader } from "@/components/app/image-uploader";
import { IconPicker } from "@/components/app/icon-picker";

export default function BusinessMenuPage() {
  const biz = useBusinessContext();
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const [catDialog, setCatDialog] = useState<{ open: boolean; edit?: Category }>({ open: false });
  const [itemDialog, setItemDialog] = useState<{ open: boolean; edit?: Item }>({ open: false });

  const { data: categories, mutate: mutateCats, isLoading: loadingCats } = useSWR(
    ["categories", biz.id],
    () => menuApi.listCategories()
  );

  const { data: items, mutate: mutateItems, isLoading: loadingItems } = useSWR(
    selectedCat ? ["items", selectedCat] : null,
    () => menuApi.listItems(selectedCat!)
  );

  useEffect(() => {
    if (categories && categories.length > 0 && !selectedCat) {
      setSelectedCat(categories[0].id);
    }
  }, [categories, selectedCat]);

  async function deleteCategory(id: string) {
    if (!confirm("این دسته و همه آیتم‌هایش حذف می‌شوند. مطمئنی؟")) return;
    try {
      await menuApi.deleteCategory(id);
      mutateCats();
      if (selectedCat === id) setSelectedCat(null);
    } catch (e: any) {
      alert(e.message);
    }
  }

  async function deleteItem(id: string) {
    if (!confirm("این آیتم حذف شود؟")) return;
    try {
      await menuApi.deleteItem(id);
      mutateItems();
    } catch (e: any) {
      alert(e.message);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold mb-1">منو</h1>
          <p className="text-sm text-muted-foreground">
            دسته‌ها و آیتم‌های منوی {biz.name}
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-[280px_1fr] gap-6">
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-muted-foreground">دسته‌ها</h2>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setCatDialog({ open: true })}
              className="h-7 px-2"
            >
              <Plus className="w-3.5 h-3.5" />
            </Button>
          </div>

          {loadingCats ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground p-3">
              <Loader2 className="w-4 h-4 animate-spin" />
              در حال بارگذاری...
            </div>
          ) : categories && categories.length > 0 ? (
            <div className="space-y-1">
              {categories.map((c) => (
                <div
                  key={c.id}
                  className={`group flex items-center gap-2 px-3 py-2.5 rounded-lg cursor-pointer transition-colors ${
                    selectedCat === c.id ? "bg-primary/10 text-primary" : "hover:bg-muted"
                  }`}
                  onClick={() => setSelectedCat(c.id)}
                >
                  <FolderOpen className="w-4 h-4 shrink-0" />
                  <span className="flex-1 text-sm font-medium truncate">{c.name}</span>
                  <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setCatDialog({ open: true, edit: c });
                      }}
                      className="w-6 h-6 rounded hover:bg-background flex items-center justify-center"
                    >
                      <Pencil className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteCategory(c.id);
                      }}
                      className="w-6 h-6 rounded hover:bg-background flex items-center justify-center text-destructive"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Card className="p-6 text-center">
              <p className="text-sm text-muted-foreground mb-3">هنوز دسته‌ای نداری</p>
              <Button size="sm" onClick={() => setCatDialog({ open: true })} className="gap-1">
                <Plus className="w-4 h-4" />
                ساخت اولین دسته
              </Button>
            </Card>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-muted-foreground">آیتم‌ها</h2>
            {selectedCat && (
              <Button size="sm" onClick={() => setItemDialog({ open: true })} className="gap-1">
                <Plus className="w-4 h-4" />
                افزودن آیتم
              </Button>
            )}
          </div>

          {!selectedCat ? (
            <Card className="p-8 text-center">
              <p className="text-sm text-muted-foreground">یک دسته انتخاب کن</p>
            </Card>
          ) : loadingItems ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground p-4">
              <Loader2 className="w-4 h-4 animate-spin" />
              در حال بارگذاری...
            </div>
          ) : items && items.length > 0 ? (
            <div className="space-y-2">
              {items.map((it) => (
                <Card key={it.id} className="p-4 flex items-center gap-4">
                  {it.image_url ? (
                    <img
                      src={it.image_url}
                      alt={it.name}
                      className="w-14 h-14 rounded-lg object-cover bg-muted"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-lg bg-muted flex items-center justify-center text-muted-foreground">
                      <UtensilsCrossed className="w-5 h-5" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium truncate">{it.name}</h3>
                      {!it.available && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-destructive/10 text-destructive">
                          ناموجود
                        </span>
                      )}
                    </div>
                    {it.description && (
                      <p className="text-xs text-muted-foreground truncate">
                        {it.description}
                      </p>
                    )}
                  </div>
                  <div className="text-sm font-semibold whitespace-nowrap">
                    {formatPrice(it.price)}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setItemDialog({ open: true, edit: it })}
                      className="w-8 h-8 rounded-lg hover:bg-muted flex items-center justify-center"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteItem(it.id)}
                      className="w-8 h-8 rounded-lg hover:bg-muted flex items-center justify-center text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-8 text-center">
              <p className="text-sm text-muted-foreground mb-3">این دسته خالی است</p>
              <Button size="sm" onClick={() => setItemDialog({ open: true })} className="gap-1">
                <Plus className="w-4 h-4" />
                افزودن آیتم
              </Button>
            </Card>
          )}
        </div>
      </div>

      <CategoryDialog
        open={catDialog.open}
        edit={catDialog.edit}
        onClose={() => setCatDialog({ open: false })}
        onSaved={() => {
          mutateCats();
          setCatDialog({ open: false });
        }}
      />

      {selectedCat && (
        <ItemDialog
          open={itemDialog.open}
          edit={itemDialog.edit}
          categoryId={selectedCat}
          onClose={() => setItemDialog({ open: false })}
          onSaved={() => {
            mutateItems();
            setItemDialog({ open: false });
          }}
        />
      )}
    </div>
  );
}

function CategoryDialog({
  open,
  edit,
  onClose,
  onSaved,
}: {
  open: boolean;
  edit?: Category;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [icon3dUrl, setIcon3dUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    if (open) {
      setName(edit?.name || "");
      setDesc(edit?.description || "");
      setIcon3dUrl((edit as any)?.icon_3d_url || "");
    }
  }, [open, edit]);

  async function save() {
    if (!name.trim()) return;
    setSaving(true);
    try {
      const payload: any = { name, description: desc };
      if (icon3dUrl) {
        payload.icon_3d_url = icon3dUrl;
        payload.icon_type = "3d";
      }

      if (edit) {
        await menuApi.updateCategory(edit.id, payload);
      } else {
        await menuApi.createCategory(payload);
      }
      onSaved();
    } catch (e: any) {
      alert(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Dialog open={open} onClose={onClose}>
        <DialogHeader
          title={edit ? "ویرایش دسته" : "دسته جدید"}
          description="مثلاً نوشیدنی گرم، نوشیدنی سرد، غذا"
        />
        <DialogBody>
          <div className="space-y-1.5">
            <Label htmlFor="cat-name">نام دسته</Label>
            <Input
              id="cat-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="نوشیدنی گرم"
              autoFocus
            />
          </div>

          <div className="space-y-1.5">
            <Label>آیکون</Label>
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="flex items-center gap-3 w-full p-3 rounded-xl border-2 border-dashed border-border hover:border-primary/50 hover:bg-muted/30 transition-colors"
            >
              {icon3dUrl ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={icon3dUrl}
                    alt="آیکون"
                    className="w-12 h-12 object-contain"
                  />
                  <span className="text-sm text-muted-foreground">
                    تغییر آیکون
                  </span>
                </>
              ) : (
                <>
                  <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center text-2xl">
                    ☕
                  </div>
                  <span className="text-sm text-muted-foreground">
                    انتخاب آیکون
                  </span>
                </>
              )}
            </button>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cat-desc">توضیح (اختیاری)</Label>
            <Input
              id="cat-desc"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="قهوه، چای، دمنوش"
            />
          </div>
        </DialogBody>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>
            انصراف
          </Button>
          <Button onClick={save} disabled={saving || !name.trim()}>
            {saving ? "در حال ذخیره..." : "ذخیره"}
          </Button>
        </DialogFooter>
      </Dialog>

      <Dialog open={pickerOpen} onClose={() => setPickerOpen(false)}>
        <DialogHeader
          title="انتخاب آیکون"
          description="از بین دسته‌بندی‌ها آیکون مناسب رو انتخاب کن"
        />
        <DialogBody>
          <IconPicker
            value={icon3dUrl}
            onChange={setIcon3dUrl}
            onClose={() => setPickerOpen(false)}
          />
        </DialogBody>
      </Dialog>
    </>
  );
}

function ItemDialog({
  open,
  edit,
  categoryId,
  onClose,
  onSaved,
}: {
  open: boolean;
  edit?: Item;
  categoryId: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [price, setPrice] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [available, setAvailable] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setName(edit?.name || "");
      setDesc(edit?.description || "");
      setPrice(edit ? String(edit.price) : "");
      setImageUrl(edit?.image_url || "");
      setAvailable(edit?.available ?? true);
    }
  }, [open, edit]);

  async function save() {
    const p = parseInt(price, 10);
    if (!name.trim() || isNaN(p) || p < 0) {
      alert("نام و قیمت را درست وارد کن");
      return;
    }
    setSaving(true);
    try {
      if (edit) {
        await menuApi.updateItem(edit.id, {
          name,
          description: desc,
          price: p,
          image_url: imageUrl,
          available,
        });
      } else {
        await menuApi.createItem({
          category_id: categoryId,
          name,
          description: desc,
          price: p,
          image_url: imageUrl,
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
        title={edit ? "ویرایش آیتم" : "آیتم جدید"}
        description="اطلاعات آیتم منو"
      />
      <DialogBody>
        <div className="space-y-1.5">
          <Label htmlFor="item-name">نام</Label>
          <Input
            id="item-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="اسپرسو"
            autoFocus
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="item-desc">توضیح (اختیاری)</Label>
          <Input
            id="item-desc"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="تک شات، دانه ترکیبی"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="item-price">قیمت (تومان)</Label>
          <Input
            id="item-price"
            type="number"
            dir="ltr"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="50000"
          />
        </div>
        <ImageUploader
          value={imageUrl}
          onChange={setImageUrl}
          kind="item"
          label="عکس آیتم"
        />
        {edit && (
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={available}
              onChange={(e) => setAvailable(e.target.checked)}
              className="w-4 h-4 accent-primary"
            />
            موجود در منو
          </label>
        )}
      </DialogBody>
      <DialogFooter>
        <Button variant="ghost" onClick={onClose}>
          انصراف
        </Button>
        <Button onClick={save} disabled={saving}>
          {saving ? "در حال ذخیره..." : "ذخیره"}
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
