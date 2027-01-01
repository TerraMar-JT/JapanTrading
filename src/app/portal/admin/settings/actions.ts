"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/portal/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export type SaveState = { ok?: boolean; error?: string } | null;

const CATEGORIES = ["origin", "product", "destination"] as const;

export async function saveDropdowns(
  _prev: SaveState,
  formData: FormData
): Promise<SaveState> {
  await requireAdmin();
  const parse = (v: FormDataEntryValue | null) =>
    String(v ?? "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

  const rows = CATEGORIES.flatMap((category) =>
    parse(formData.get(category)).map((value, i) => ({ category, value, sort: i }))
  );

  try {
    const admin = createAdminClient();
    await admin.from("dropdown_options").delete().in("category", [...CATEGORIES]);
    if (rows.length) {
      const { error } = await admin.from("dropdown_options").insert(rows);
      if (error) return { error: "Could not save: " + error.message };
    }
    revalidatePath("/portal/admin/settings");
    return { ok: true };
  } catch {
    return { error: "Could not save. Please try again." };
  }
}
