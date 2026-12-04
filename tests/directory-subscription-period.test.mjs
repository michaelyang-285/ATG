import { strict as assert } from "node:assert";
import test from "node:test";
import { paidDirectoryPeriodEnd } from "../lib/directory/subscription-period.ts";

const end = Math.floor(Date.now() / 1000) + 365 * 86400;
const item = {
  current_period_end: end,
  price: { currency: "usd", unit_amount: 1200, recurring: { interval: "year", interval_count: 1 } },
};
const sub = {
  status: "active", latest_invoice: "in_renewal",
  metadata: { directory_entry: "listing", plan: "atg_annual" }, items: { data: [item] },
};

test("a confirmed invoice activates the exact paid term without reading invoice details", () => {
  assert.equal(paidDirectoryPeriodEnd(sub, "in_renewal"), new Date(end * 1000).toISOString());
  const legacy = { ...item, price: { ...item.price, unit_amount: 900 } };
  assert.equal(paidDirectoryPeriodEnd({ ...sub, items: { data: [legacy] } }, "in_renewal"), new Date(end * 1000).toISOString());
});

test("an earlier checkout or a subscription update alone cannot pay for a renewal", () => {
  assert.equal(paidDirectoryPeriodEnd(sub, "in_original"), null);
  assert.equal(paidDirectoryPeriodEnd(sub), null);
});

test("unrelated, expired, canceled and past-due plans cannot grant access", () => {
  for (const overrides of [
    { metadata: {} }, { status: "canceled" }, { status: "past_due" },
    { items: { data: [{ ...item, current_period_end: 1 }] } },
    { items: { data: [{ ...item, price: { ...item.price, unit_amount: 100 } }] } },
  ]) assert.equal(paidDirectoryPeriodEnd({ ...sub, ...overrides }, "in_renewal"), null);
});
