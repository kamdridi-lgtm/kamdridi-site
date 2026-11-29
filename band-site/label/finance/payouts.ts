import { getLabelApplication } from "@/lib/label-storage";
import { buildRoyaltyReport } from "@/label/analytics/advanced_stats";
import { payArtistRoyalties } from "@/label/connect/payouts";
import { readLabelJson, writeLabelJson } from "@/label/core/json_store";

export type PayoutRecord = {
  id: string;
  artistId: string;
  amountCents: number;
  thresholdCents: number;
  status: "blocked_threshold" | "paid" | "failed";
  basis: "reconciled_ledger";
  transferId?: string;
  error?: string;
  receiptNumber: string;
  createdAt: string;
};

async function persistPayoutRecord(record: PayoutRecord) {
  const history = await readLabelJson<PayoutRecord[]>("payout-history.json", []);
  history.unshift(record);
  await writeLabelJson("payout-history.json", history.slice(0, 5000));
}

export async function calculateArtistPayable(artistId: string) {
  const artist = await getLabelApplication(artistId);
  if (!artist) throw new Error("Artist not found.");

  // buildRoyaltyReport is an informational estimate only. It must never create payable money.
  const report = await buildRoyaltyReport(artistId);
  const payableCents = Math.max(0, Math.round(artist.payableRoyaltiesCents || 0));

  return {
    artist,
    report,
    payableCents,
    payableBasis: "reconciled_ledger" as const
  };
}

export async function processArtistPayout(
  artistId: string,
  thresholdCents = Number(process.env.LABEL_PAYOUT_THRESHOLD_CENTS || 5000)
) {
  const { artist, payableCents } = await calculateArtistPayable(artistId);
  const createdAt = new Date().toISOString();
  const record: PayoutRecord = {
    id: `payout_${Date.now()}_${Math.random().toString(16).slice(2)}`,
    artistId,
    amountCents: payableCents,
    thresholdCents,
    status: "blocked_threshold",
    basis: "reconciled_ledger",
    receiptNumber: `KDR-${createdAt.slice(0, 10).replace(/-/g, "")}-${artist.id.slice(-5).toUpperCase()}`,
    createdAt
  };

  if (payableCents < thresholdCents) {
    await persistPayoutRecord(record);
    return record;
  }

  try {
    const payout = await payArtistRoyalties(artistId);
    record.amountCents = payout.amount;
    record.transferId = payout.transferId;
    record.status = "paid";
    await persistPayoutRecord(record);
    return record;
  } catch (error) {
    record.status = "failed";
    record.error = error instanceof Error ? error.message : "Payout failed.";
    await persistPayoutRecord(record);
    throw error;
  }
}

export async function listPayoutHistory() {
  return readLabelJson<PayoutRecord[]>("payout-history.json", []);
}

export async function exportPayoutsCsv() {
  const payouts = await listPayoutHistory();
  return [
    "receiptNumber,artistId,amountCAD,status,basis,transferId,error,createdAt",
    ...payouts.map((payout) =>
      [
        payout.receiptNumber,
        payout.artistId,
        (payout.amountCents / 100).toFixed(2),
        payout.status,
        payout.basis || "reconciled_ledger",
        payout.transferId || "",
        payout.error || "",
        payout.createdAt
      ]
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(",")
    )
  ].join("\n");
}
