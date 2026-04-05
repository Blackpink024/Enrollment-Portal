import { Router, type Request, type Response } from "express";
import { pool, db } from "@workspace/db";
import { cmsSettings } from "@workspace/db";
import { eq } from "drizzle-orm";
import { mockEnrollments } from "../lib/mock-enrollments";

const router = Router();

// Ensure the exchange_requests table exists (runs on server startup)
pool.query(`
  CREATE TABLE IF NOT EXISTS exchange_requests (
    id SERIAL PRIMARY KEY,
    direction TEXT NOT NULL,
    request_type TEXT NOT NULL,
    system_name TEXT NOT NULL,
    callback_url TEXT,
    origin_request_id INTEGER,
    status TEXT NOT NULL DEFAULT 'pending',
    message TEXT,
    requested_at TIMESTAMPTZ,
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
  )
`).catch((err: Error) => console.error("Failed to create exchange_requests table:", err.message));

const VALID_INCOMING_TYPES = ["send_curriculum", "pull_enrollment", "send_enrollment", "pull_schedules"];
const VALID_OUTGOING_TYPES = ["send_enrollment", "pull_schedules"];

async function getCmsBaseUrl(): Promise<string | null> {
  try {
    const rows = await db.select().from(cmsSettings).where(eq(cmsSettings.key, "cms_base_url"));
    return rows[0]?.value ?? null;
  } catch {
    return null;
  }
}

function getOurBaseUrl(): string {
  if (process.env.REPLIT_DEV_DOMAIN) return `https://${process.env.REPLIT_DEV_DOMAIN}`;
  return process.env.OUR_BASE_URL ?? "";
}

async function sendStatusCallback(callbackUrl: string, originRequestId: number, status: "approved" | "rejected", message: string | null) {
  await fetch(`${callbackUrl}/api/integrations/incoming-exchange-request/${originRequestId}/status`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status, message }),
  });
}

async function executeOutgoingTransfer(request: Record<string, unknown>) {
  const cmsBaseUrl = await getCmsBaseUrl();
  if (!cmsBaseUrl) throw new Error("CMS base URL not configured");

  if (request.request_type === "send_enrollment") {
    const enrollments = mockEnrollments.map((e) => ({ ...e, subjectId: null, programId: null }));
    const response = await fetch(`${cmsBaseUrl}/api/integrations/enrollment-data`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enrollments }),
    });
    if (!response.ok) throw new Error(`CMS responded with ${response.status}`);
  } else if (request.request_type === "pull_schedules") {
    // The CMS pushes schedule data to our GET /api/schedules endpoint after approval.
    // No outbound call needed — the CMS handles the transfer on their side.
  }
}

router.post("/integrations/incoming-exchange-request", async (req: Request, res: Response) => {
  const { requestType, systemName, callbackUrl, originRequestId, requestedAt } = req.body ?? {};

  if (!requestType || !VALID_INCOMING_TYPES.includes(requestType)) {
    res.status(400).json({ error: "Invalid or missing requestType" });
    return;
  }
  if (!systemName) {
    res.status(400).json({ error: "systemName is required" });
    return;
  }
  if (originRequestId == null || typeof originRequestId !== "number") {
    res.status(400).json({ error: "originRequestId must be a number" });
    return;
  }

  const { rows } = await pool.query(
    `INSERT INTO exchange_requests (direction, request_type, system_name, callback_url, origin_request_id, status, requested_at)
     VALUES ('incoming', $1, $2, $3, $4, 'pending', $5) RETURNING id`,
    [requestType, systemName, callbackUrl ?? null, originRequestId, requestedAt ? new Date(requestedAt) : new Date()]
  );

  res.status(201).json({ received: true, id: rows[0].id });
});

router.post("/integrations/incoming-exchange-request/:originRequestId/status", async (req: Request, res: Response) => {
  const id = parseInt(req.params.originRequestId, 10);
  const { status, message } = req.body ?? {};

  if (isNaN(id)) { res.status(400).json({ error: "Invalid originRequestId" }); return; }
  if (!status || !["approved", "rejected"].includes(status)) {
    res.status(400).json({ error: "status must be 'approved' or 'rejected'" });
    return;
  }

  const { rows } = await pool.query("SELECT * FROM exchange_requests WHERE id = $1", [id]);
  if (rows.length === 0) { res.status(404).json({ error: "Request not found" }); return; }

  const request = rows[0];
  if (request.direction !== "outgoing") { res.status(400).json({ error: "Request is not outgoing" }); return; }
  if (request.status !== "pending") { res.status(409).json({ error: "Request already resolved" }); return; }

  if (status === "approved") {
    try {
      await executeOutgoingTransfer(request);
    } catch (err) {
      await pool.query(
        "UPDATE exchange_requests SET status='rejected', message=$1, resolved_at=NOW() WHERE id=$2",
        [`Transfer failed: ${(err as Error).message}`, id]
      );
      res.json({ updated: true });
      return;
    }
  }

  await pool.query(
    "UPDATE exchange_requests SET status=$1, message=$2, resolved_at=NOW() WHERE id=$3",
    [status, message ?? null, id]
  );

  res.json({ updated: true });
});

router.get("/integrations/exchange-requests", async (_req: Request, res: Response) => {
  const { rows } = await pool.query("SELECT * FROM exchange_requests ORDER BY created_at DESC");
  res.json({ requests: rows });
});

router.post("/integrations/exchange-requests", async (req: Request, res: Response) => {
  const { requestType } = req.body ?? {};

  if (!requestType || !VALID_OUTGOING_TYPES.includes(requestType)) {
    res.status(400).json({ error: "requestType must be 'send_enrollment' or 'pull_schedules'" });
    return;
  }

  const cmsBaseUrl = await getCmsBaseUrl();
  if (!cmsBaseUrl) {
    res.status(400).json({ error: "CMS base URL not configured. Set it in Settings first." });
    return;
  }

  const ourBaseUrl = getOurBaseUrl();

  const { rows } = await pool.query(
    `INSERT INTO exchange_requests (direction, request_type, system_name, callback_url, status, requested_at)
     VALUES ('outgoing', $1, 'enrollment', $2, 'pending', NOW()) RETURNING *`,
    [requestType, ourBaseUrl]
  );
  const localRequest = rows[0];

  let notified = true;
  let notifyError: string | null = null;

  try {
    const response = await fetch(`${cmsBaseUrl}/api/integrations/incoming-exchange-request`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        requestType,
        systemName: "enrollment",
        callbackUrl: ourBaseUrl,
        originRequestId: localRequest.id,
        requestedAt: new Date().toISOString(),
      }),
    });

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      notifyError = `CMS not notified: ${response.status}${text ? ` — ${text.slice(0, 200)}` : ""}`;
      notified = false;
    }
  } catch (err) {
    notifyError = `CMS not notified: ${(err as Error).message}`;
    notified = false;
  }

  if (!notified && notifyError) {
    await pool.query(
      "UPDATE exchange_requests SET message=$1 WHERE id=$2",
      [notifyError, localRequest.id]
    );
    const { rows: updated } = await pool.query("SELECT * FROM exchange_requests WHERE id=$1", [localRequest.id]);
    res.status(201).json({ request: updated[0], notified: false, notifyError });
    return;
  }

  res.status(201).json({ request: localRequest, notified: true });
});

router.post("/integrations/exchange-requests/:id/retry-notify", async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const { rows } = await pool.query("SELECT * FROM exchange_requests WHERE id=$1", [id]);
  if (rows.length === 0) { res.status(404).json({ error: "Request not found" }); return; }

  const request = rows[0];
  if (request.direction !== "outgoing") { res.status(400).json({ error: "Can only retry outgoing requests" }); return; }
  if (request.status !== "pending") { res.status(409).json({ error: "Request is no longer pending" }); return; }

  const cmsBaseUrl = await getCmsBaseUrl();
  if (!cmsBaseUrl) { res.status(400).json({ error: "CMS base URL not configured" }); return; }

  try {
    const response = await fetch(`${cmsBaseUrl}/api/integrations/incoming-exchange-request`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        requestType: request.request_type,
        systemName: "enrollment",
        callbackUrl: request.callback_url ?? getOurBaseUrl(),
        originRequestId: request.id,
        requestedAt: request.requested_at ?? new Date().toISOString(),
      }),
    });

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      const notifyError = `CMS not notified: ${response.status}${text ? ` — ${text.slice(0, 200)}` : ""}`;
      await pool.query("UPDATE exchange_requests SET message=$1 WHERE id=$2", [notifyError, id]);
      res.json({ retried: true, notified: false, notifyError });
      return;
    }

    await pool.query("UPDATE exchange_requests SET message=NULL WHERE id=$1", [id]);
    res.json({ retried: true, notified: true });
  } catch (err) {
    const notifyError = `CMS not notified: ${(err as Error).message}`;
    await pool.query("UPDATE exchange_requests SET message=$1 WHERE id=$2", [notifyError, id]);
    res.json({ retried: true, notified: false, notifyError });
  }
});

router.post("/integrations/exchange-requests/:id/approve", async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);

  const { rows } = await pool.query("SELECT * FROM exchange_requests WHERE id = $1", [id]);
  if (rows.length === 0) { res.status(404).json({ error: "Not found" }); return; }

  const request = rows[0];
  if (request.direction !== "incoming") { res.status(400).json({ error: "Can only approve incoming requests" }); return; }
  if (request.status !== "pending") { res.status(409).json({ error: "Already resolved" }); return; }

  await pool.query(
    "UPDATE exchange_requests SET status='approved', resolved_at=NOW() WHERE id=$1",
    [id]
  );

  if (request.callback_url && request.origin_request_id != null) {
    try {
      await sendStatusCallback(request.callback_url, request.origin_request_id, "approved", null);
    } catch (err) {
      console.error("Callback failed:", (err as Error).message);
    }
  }

  res.json({ approved: true });
});

router.post("/integrations/exchange-requests/:id/reject", async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  const { message } = req.body ?? {};

  const { rows } = await pool.query("SELECT * FROM exchange_requests WHERE id = $1", [id]);
  if (rows.length === 0) { res.status(404).json({ error: "Not found" }); return; }

  const request = rows[0];
  if (request.direction !== "incoming") { res.status(400).json({ error: "Can only reject incoming requests" }); return; }
  if (request.status !== "pending") { res.status(409).json({ error: "Already resolved" }); return; }

  const reason = message ?? "Rejected by admin";
  await pool.query(
    "UPDATE exchange_requests SET status='rejected', message=$1, resolved_at=NOW() WHERE id=$2",
    [reason, id]
  );

  if (request.callback_url && request.origin_request_id != null) {
    try {
      await sendStatusCallback(request.callback_url, request.origin_request_id, "rejected", reason);
    } catch (err) {
      console.error("Callback failed:", (err as Error).message);
    }
  }

  res.json({ rejected: true });
});

export default router;
