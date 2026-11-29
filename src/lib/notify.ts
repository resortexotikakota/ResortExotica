export async function notifyOwner(event: string, payload: Record<string, unknown>) {
  const webhookUrl = process.env.OWNER_WEBHOOK_URL;
  if (!webhookUrl) return;
  try {
    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        resort: "Resort Exotika, Kota",
        event,
        timestamp: new Date().toISOString(),
        ...payload,
      }),
    });
  } catch (err) {
    console.warn("Owner webhook failed:", err);
  }
}
