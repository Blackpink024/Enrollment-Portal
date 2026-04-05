import { Router, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { cmsSettings } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

function isValidHttpsUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:";
  } catch {
    return false;
  }
}

router.get("/settings/cms-url", async (_req: Request, res: Response) => {
  const rows = await db.select().from(cmsSettings).where(eq(cmsSettings.key, "cms_base_url"));
  res.json({ cmsBaseUrl: rows.length > 0 ? rows[0].value : "" });
});

router.put("/settings/cms-url", async (req: Request, res: Response) => {
  const { cmsBaseUrl } = req.body ?? {};
  if (typeof cmsBaseUrl !== "string") {
    res.status(400).json({ error: "cmsBaseUrl must be a string" });
    return;
  }
  const url = cmsBaseUrl.trim();
  if (url !== "" && !isValidHttpsUrl(url)) {
    res.status(400).json({ error: "cmsBaseUrl must be a valid https:// URL" });
    return;
  }
  await db
    .insert(cmsSettings)
    .values({ key: "cms_base_url", value: url })
    .onConflictDoUpdate({
      target: cmsSettings.key,
      set: { value: url },
    });
  res.json({ saved: true, cmsBaseUrl: url });
});

export { isValidHttpsUrl };
export default router;
