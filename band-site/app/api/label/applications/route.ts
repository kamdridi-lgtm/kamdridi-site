import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createLabelApplication, listLabelApplications } from "@/lib/label-storage";
import { requireLabelAdmin } from "@/lib/label-auth";
import { sendLabelEmail } from "@/label/notifications/email_system";
import { checkRateLimit } from "@/label/security/backup";
import { storeLabelFile } from "@/lib/label-file-storage";
import type { LabelDemoFile } from "@/lib/label-storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireLabelAdmin();
    return NextResponse.json({ applications: await listLabelApplications() });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unauthorized." },
      { status: 401 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const forwarded = request.headers.get("x-forwarded-for") || "unknown";
    const ip = forwarded.split(",")[0]?.trim() || "unknown";
    const ipHash = crypto.createHash("sha256").update(ip).digest("hex");
    const rate = await checkRateLimit(`label-apply:${ipHash}`, 10, 60 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json({ error: "Too many submissions. Try again later." }, { status: 429 });
    }

    const form = await request.formData();

    // Hidden honeypot field. Real users never fill it.
    if (String(form.get("website") || "").trim()) {
      return NextResponse.json({ error: "Submission rejected." }, { status: 400 });
    }

    const artistName = String(form.get("artistName") || "").trim();
    const legalName = String(form.get("legalName") || "").trim();
    const email = String(form.get("email") || "").trim().toLowerCase();
    const bio = String(form.get("bio") || "").trim();
    const links = String(form.get("links") || "").trim();
    const rightsConfirmed = String(form.get("rightsConfirmed")) === "true";
    const demo1 = form.get("demo1");
    const demo2 = form.get("demo2");

    if (!artistName || !legalName || !email || !bio || !links || !rightsConfirmed) {
      return NextResponse.json(
        { error: "Complete artist info and rights confirmation are required." },
        { status: 400 }
      );
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({ error: "A valid email address is required." }, { status: 400 });
    }

    if (!(demo1 instanceof File) || !(demo2 instanceof File)) {
      return NextResponse.json({ error: "Two demo audio files are required." }, { status: 400 });
    }

    const demos = (await Promise.all([
      storeLabelFile(demo1, "demos"),
      storeLabelFile(demo2, "demos")
    ])).filter(Boolean) as LabelDemoFile[];

    if (demos.length < 2) {
      return NextResponse.json({ error: "Two demo audio files are required." }, { status: 400 });
    }

    const app = await createLabelApplication({
      artistName,
      legalName,
      email,
      bio,
      links,
      demos,
      contractAccepted: false,
      paymentStatus: "not_required",
      status: "pending_review"
    });

    const adminRecipient =
      process.env.LABEL_ADMIN_EMAILS?.split(",").map((value) => value.trim()).find(Boolean) ||
      "contact@kamdridi.com";

    const notification = await sendLabelEmail({
      event: "application_received",
      to: adminRecipient,
      params: { artistName },
      idempotencyKey: `label-application-${app.id}`
    });

    if (notification.status === "failed") {
      console.error("[Label Application] Admin notification failed:", notification.error);
    }

    return NextResponse.json(
      {
        mode: "review",
        application: app,
        message:
          "Application received for review. No fee has been charged and no label agreement is created by this submission."
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[Label Application] Submission failed:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Application failed." },
      { status: 500 }
    );
  }
}
