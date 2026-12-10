import { directoryItem, directoryStream } from "./ga4-plan";

type Tag = (command: string, ...args: unknown[]) => void;

function analyticsTag() {
  const browser = window as Window & { gtag?: Tag };
  if (navigator.doNotTrack === "1" ||
      (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl ||
      !document.cookie.split(";").some(cookie => cookie.trim().startsWith("_ga="))) return;
  return browser.gtag;
}

export async function checkoutAttribution() {
  const tag = analyticsTag();
  if (!tag) return;
  function get(field: string) {
    return new Promise<string | undefined>(resolve => {
      const timer = setTimeout(resolve, 300);
      tag!("get", directoryStream, field, (value: unknown) => {
        clearTimeout(timer);
        resolve(value == null ? undefined : String(value));
      });
    });
  }
  const [client, session] = await Promise.all([get("client_id"), get("session_id")]);
  return { client, session };
}

export async function trackCheckoutStart() {
  const tag = analyticsTag();
  if (!tag) return;
  await new Promise<void>(resolve => {
    const timer = setTimeout(resolve, 350);
    tag("event", "begin_checkout", { send_to: directoryStream, currency: "USD", value: 12,
      items: [directoryItem(12)], event_callback: () => { clearTimeout(timer); resolve(); } });
  });
}
