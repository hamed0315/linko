
import { apiFetch } from "./client";

export type UploadKind = "receipt" | "logo" | "cover" | "item" | "misc";

export interface UploadResult {
  url: string;
  key: string;
  filename: string;
  size: number;
}

export async function uploadImage(
  file: File,
  kind: UploadKind = "misc"
): Promise<UploadResult> {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("kind", kind);

  return apiFetch<UploadResult>("/upload/image", {
    method: "POST",
    body: fd,
  });
}
