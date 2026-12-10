import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

// Bundle the production data module so its Astro-style relative imports resolve.
const result = await build({
  entryPoints: [fileURLToPath(new URL('../src/data/offers.ts', import.meta.url))],
  bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent',
});
const { displayPrice, priceText, nightlyPrice, offers, cruiseTypes } = await import(
  `data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString('base64')}`
);

test('explicitly approved supplied prices retain USD without an invented UGX conversion', () => {
  for (const offer of [...offers, ...cruiseTypes].filter(offer => offer.priceApproved)) {
    const price = displayPrice(offer);
    assert.equal(price.currency, 'USD');
    assert.equal(price.hasStartingPrice, true);
    assert.equal(price.secondary, null);
    assert.match(price.amount, /^USD /);
    assert.equal('fromUGX' in offer, false);
  }
});

test('an explicitly supplied UGX amount takes precedence while retaining USD context', () => {
  const price = displayPrice({ priceApproved: true, fromUGX: 10_500_000, fromUSD: 2_950 });
  assert.equal(price.currency, 'UGX');
  assert.equal(price.amount, 'UGX 10,500,000');
  assert.equal(price.secondary, 'USD 2,950');
  assert.equal(priceText({ priceApproved: true, fromUGX: 10_500_000, fromUSD: 2_950 }), 'From UGX 10,500,000');
  assert.equal(displayPrice({ priceApproved: true, fromUGX: 10_500_000, fromUSD: null }).secondary, null);
});

test('invalid or absent amounts never produce a misleading numeric starting price', () => {
  for (const amount of [null, undefined, 0, -1, NaN, Infinity]) {
    const fallback = displayPrice({ priceApproved: true, fromUGX: amount, fromUSD: 2_950 });
    assert.equal(fallback.amount, 'USD 2,950');
    const unknown = displayPrice({ priceApproved: true, fromUGX: amount, fromUSD: null });
    assert.equal(unknown.hasStartingPrice, false);
    assert.equal(unknown.currency, null);
    assert.equal(priceText({ priceApproved: true, fromUGX: amount, fromUSD: null }), 'Request a quote');
  }
});

// The owner approved new land-only starting prices for the six offers on 10 December 2026.
test('all six retained offers and four yacht rates keep their exact approved USD amounts', () => {
  const expected = { maldives: 1450, seychelles: 1350, dubai: 650, africa: 2450, zanzibar: 2950, europe: 2950 };
  for (const [slug, amount] of Object.entries(expected)) {
    const offer = offers.find(item => item.slug === slug);
    assert.equal(offer.fromUSD, amount);
    assert.equal(offer.priceApproved, true);
  }
  assert.deepEqual(cruiseTypes.map(offer => offer.fromUSD), [450, 280, 650, 1200]);
});

// Owner request, 10 December 2026: lead with a per-night price, rounded up from the approved package total.
test('packages lead with a per-night price that never understates the approved package total', () => {
  const expected = { maldives: ['USD 208', 7], seychelles: ['USD 193', 7], dubai: ['USD 163', 4], africa: ['USD 350', 7], zanzibar: ['USD 328', 9], europe: ['USD 369', 8] };
  for (const [slug, [amount, nights]] of Object.entries(expected)) {
    const offer = offers.find(item => item.slug === slug);
    const nightly = nightlyPrice(offer);
    assert.equal(nightly.amount, amount, slug);
    assert.equal(nightly.nights, nights, slug);
    assert.equal(nightly.total, displayPrice(offer).amount, 'the package total stays visible');
    assert.ok(Number(amount.replace(/\D/g, '')) * nights >= offer.fromUSD, 'rounded up, never down');
  }
  // Charters, quote-only trips and unapproved or UGX-led prices keep the plain package display.
  for (const offer of cruiseTypes) assert.equal(nightlyPrice(offer), null);
  for (const offer of offers.filter(item => !item.priceApproved || item.fromUSD === null)) assert.equal(nightlyPrice(offer), null);
  assert.equal(nightlyPrice({ priceApproved: false, fromUSD: 700, duration: { nights: 7 } }), null);
  assert.equal(nightlyPrice({ priceApproved: true, fromUGX: 5_000_000, fromUSD: 700, duration: { nights: 7 } }), null);
});