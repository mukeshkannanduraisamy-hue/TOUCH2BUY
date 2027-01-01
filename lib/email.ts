import "server-only";

const { RESEND_API_KEY: key, EMAIL_FROM: from, EMAIL_FAKE_URL: fakeUrl } = process.env;

/** False until both are set, and while the key is only a word to fill the space. Then nobody can sign in, because no code can be sent. */
export const emailReady = Boolean(key?.startsWith("re_") && from);

/** Sends one email through Resend. Throws when it was not accepted. */
export async function sendEmail(mail: { to: string; subject: string; text: string; html: string }) {
  if (!emailReady) throw new Error("Email is not set up");
  /* Tests stand in for Resend on this computer. Any other address is refused, so real emails cannot be redirected. */
  const base = fakeUrl && /^http:\/\/localhost:\d+$/.test(fakeUrl) ? fakeUrl : "https://api.resend.com";
  const r = await fetch(`${base}/emails`, { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ from, ...mail }), signal: AbortSignal.timeout(10_000) });
  if (!r.ok) throw new Error(`Resend answered ${r.status}`);
}
