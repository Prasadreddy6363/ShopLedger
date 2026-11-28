'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function item(name, price, qty, hsn, gstRate) {
  return { name, sku: name.toUpperCase().replace(/ /g, '-'), price, qty, hsn, gstRate };
}

function calculate(orderId, items, coupon) {
  const order = { id: orderId, items, coupon };
  const invoiceFigures = invoice.computeInvoiceFigures(order);
  const checkoutFigures = pricing.computeTotals(items, coupon);
  return { invoiceFigures, checkoutFigures };
}

test('Invoice uses checkout GST slabs and capped coupon discount before tax', () => {
  const { invoiceFigures, checkoutFigures } = calculate(1004, [
    item('Rice', 1000, 1, '1006', 5),
    item('Ghee', 1240, 1, '0405', 12)
  ], 'SAVE10');

  assert.equal(invoiceFigures.subtotal, checkoutFigures.subtotal);
  assert.equal(invoiceFigures.discount, checkoutFigures.discount);
  assert.equal(invoiceFigures.tax, checkoutFigures.tax);
  assert.equal(invoiceFigures.total, checkoutFigures.total);
  assert.deepEqual(invoiceFigures.rows.map(row => row.lineTax), [46.65, 138.84]);
});

test('CURRENT BEHAVIOUR: #1001 mixed 5% and 12% items without coupon', () => {
  const { invoiceFigures, checkoutFigures } = calculate(1001, [
    item('Rice', 100, 1, '1006', 5),
    item('Ghee', 100, 1, '0405', 12)
  ], '');

  assert.deepEqual(invoiceFigures, {
    subtotal: 200,
    discount: 0,
    tax: 17,
    cgst: 8.5,
    sgst: 8.5,
    total: 217,
    rows: [
      { name: 'Rice', sku: 'RICE', hsn: '1006', qty: 1, price: 100, gstPercent: 5, line: 100, lineTax: 5 },
      { name: 'Ghee', sku: 'GHEE', hsn: '0405', qty: 1, price: 100, gstPercent: 12, line: 100, lineTax: 12 }
    ]
  });
  assert.equal(checkoutFigures.tax, 17);
  assert.equal(checkoutFigures.total, 217);
});

test('#1002 SAVE10 invoice matches checkout discount before tax', () => {
  const { invoiceFigures, checkoutFigures } = calculate(1002, [
    item('Rice', 300, 1, '1006', 5),
    item('Ghee', 300, 1, '0405', 12)
  ], 'SAVE10');

  assert.equal(invoiceFigures.subtotal, 600);
  assert.equal(invoiceFigures.tax, 45.9);
  assert.equal(invoiceFigures.discount, 60);
  assert.equal(invoiceFigures.rows[0].lineTax, 13.5);
  assert.equal(invoiceFigures.rows[1].lineTax, 32.4);
  assert.equal(invoiceFigures.total, 585.9);
  assert.equal(checkoutFigures.discount, 60);
  assert.equal(checkoutFigures.tax, 45.9);
  assert.equal(checkoutFigures.total, 585.9);
});

test('#1004 SAVE10 invoice applies the ₹150 cap before tax', () => {
  const { invoiceFigures, checkoutFigures } = calculate(1004, [
    item('Rice', 1000, 1, '1006', 5),
    item('Ghee', 1240, 1, '0405', 12)
  ], 'SAVE10');

  assert.equal(invoiceFigures.subtotal, 2240);
  assert.equal(invoiceFigures.tax, 185.49);
  assert.equal(invoiceFigures.discount, 150);
  assert.equal(invoiceFigures.total, 2275.49);
  assert.equal(checkoutFigures.discount, 150);
  assert.equal(checkoutFigures.tax, 185.49);
  assert.equal(checkoutFigures.total, 2275.49);
});

test('CURRENT BEHAVIOUR: #1008 all 18% items without coupon', () => {
  const { invoiceFigures, checkoutFigures } = calculate(1008, [
    item('Tea', 140, 2, '0902', 18)
  ], '');

  assert.deepEqual(invoiceFigures, {
    subtotal: 280,
    discount: 0,
    tax: 50.4,
    cgst: 25.2,
    sgst: 25.2,
    total: 330.4,
    rows: [
      { name: 'Tea', sku: 'TEA', hsn: '0902', qty: 2, price: 140, gstPercent: 18, line: 280, lineTax: 50.4 }
    ]
  });
  assert.equal(checkoutFigures.tax, 50.4);
  assert.equal(checkoutFigures.total, 330.4);
});
