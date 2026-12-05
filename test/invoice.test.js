'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function compare(order, expectedInvoice, expectedCheckout) {
  var checkout = pricing.computeTotals(order.items, order.coupon || '');
  var figures = invoice.computeInvoiceFigures(order);

  assert.deepEqual({
    subtotal: checkout.subtotal,
    discount: checkout.discount,
    taxable: checkout.taxable,
    tax: checkout.tax,
    cgst: checkout.cgst,
    sgst: checkout.sgst,
    total: checkout.total
  }, expectedCheckout);
  assert.deepEqual(figures, expectedInvoice);
}

test('CURRENT BEHAVIOUR: #1001 mixed 5% and 12% items without a coupon', function () {
  compare({
    id: 1001,
    coupon: '',
    items: [
      { id: 1, name: 'Rice', price: 60, qty: 2, hsn: '1006', gstRate: 5 },
      { id: 2, name: 'Ghee', price: 500, qty: 1, hsn: '0405', gstRate: 12 }
    ]
  }, {
    subtotal: 620,
    discount: 0,
    tax: 66,
    cgst: 33,
    sgst: 33,
    total: 686,
    rows: [
      { name: 'Rice', sku: '-', hsn: '1006', qty: 2, price: 60, gstPercent: 5, line: 120, lineTax: 6 },
      { name: 'Ghee', sku: '-', hsn: '0405', qty: 1, price: 500, gstPercent: 12, line: 500, lineTax: 60 }
    ]
  }, {
    subtotal: 620,
    discount: 0,
    taxable: 620,
    tax: 66,
    cgst: 33,
    sgst: 33,
    total: 686
  });
});

test('CURRENT BEHAVIOUR: #1002 uncapped SAVE10 follows checkout discount and GST', function () {
  compare({
    id: 1002,
    coupon: 'SAVE10',
    items: [
      { id: 3, name: 'Rice', price: 600, qty: 1, hsn: '1006', gstRate: 5 },
      { id: 4, name: 'Tea', price: 400, qty: 1, hsn: '0902', gstRate: 18 }
    ]
  }, {
    subtotal: 1000,
    discount: 100,
    tax: 91.8,
    cgst: 45.9,
    sgst: 45.9,
    total: 991.8,
    rows: [
      { name: 'Rice', sku: '-', hsn: '1006', qty: 1, price: 600, gstPercent: 5, line: 600, lineTax: 27 },
      { name: 'Tea', sku: '-', hsn: '0902', qty: 1, price: 400, gstPercent: 18, line: 400, lineTax: 64.8 }
    ]
  }, {
    subtotal: 1000,
    discount: 100,
    taxable: 900,
    tax: 91.8,
    cgst: 45.9,
    sgst: 45.9,
    total: 991.8
  });
});

test('CURRENT BEHAVIOUR: #1004 SAVE10 uses its ₹150 cap before per-line GST', function () {
  compare({
    id: 1004,
    coupon: 'SAVE10',
    items: [
      { id: 5, name: 'Rice', price: 1120, qty: 1, hsn: '1006', gstRate: 5 },
      { id: 6, name: 'Ghee', price: 1120, qty: 1, hsn: '0405', gstRate: 12 }
    ]
  }, {
    subtotal: 2240,
    discount: 150,
    tax: 177.65,
    cgst: 88.83,
    sgst: 88.82,
    total: 2267.65,
    rows: [
      { name: 'Rice', sku: '-', hsn: '1006', qty: 1, price: 1120, gstPercent: 5, line: 1120, lineTax: 52.25 },
      { name: 'Ghee', sku: '-', hsn: '0405', qty: 1, price: 1120, gstPercent: 12, line: 1120, lineTax: 125.4 }
    ]
  }, {
    subtotal: 2240,
    discount: 150,
    taxable: 2090,
    tax: 177.65,
    cgst: 88.83,
    sgst: 88.82,
    total: 2267.65
  });
});

test('CURRENT BEHAVIOUR: #1008 all 18% items without a coupon', function () {
  compare({
    id: 1008,
    coupon: '',
    items: [
      { id: 7, name: 'Tea', price: 500, qty: 1, hsn: '0902', gstRate: 18 },
      { id: 8, name: 'Coffee', price: 200, qty: 1, hsn: '0901', gstRate: 18 }
    ]
  }, {
    subtotal: 700,
    discount: 0,
    tax: 126,
    cgst: 63,
    sgst: 63,
    total: 826,
    rows: [
      { name: 'Tea', sku: '-', hsn: '0902', qty: 1, price: 500, gstPercent: 18, line: 500, lineTax: 90 },
      { name: 'Coffee', sku: '-', hsn: '0901', qty: 1, price: 200, gstPercent: 18, line: 200, lineTax: 36 }
    ]
  }, {
    subtotal: 700,
    discount: 0,
    taxable: 700,
    tax: 126,
    cgst: 63,
    sgst: 63,
    total: 826
  });
});

test('Invoice follows checkout for #1004: capped coupon is applied before per-line GST', function () {
  var order = {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      { id: 5, name: 'Rice', price: 1120, qty: 1, hsn: '1006', gstRate: 5 },
      { id: 6, name: 'Ghee', price: 1120, qty: 1, hsn: '0405', gstRate: 12 }
    ]
  };
  var checkout = pricing.computeTotals(order.items, order.coupon);
  var figures = invoice.computeInvoiceFigures(order);

  assert.deepEqual({
    subtotal: checkout.subtotal,
    discount: checkout.discount,
    taxable: checkout.taxable,
    tax: checkout.tax,
    cgst: checkout.cgst,
    sgst: checkout.sgst,
    total: checkout.total
  }, {
    subtotal: 2240,
    discount: 150,
    taxable: 2090,
    tax: 177.65,
    cgst: 88.83,
    sgst: 88.82,
    total: 2267.65
  });
  assert.deepEqual(figures, {
    subtotal: 2240,
    discount: 150,
    tax: 177.65,
    cgst: 88.83,
    sgst: 88.82,
    total: 2267.65,
    rows: [
      { name: 'Rice', sku: '-', hsn: '1006', qty: 1, price: 1120, gstPercent: 5, line: 1120, lineTax: 52.25 },
      { name: 'Ghee', sku: '-', hsn: '0405', qty: 1, price: 1120, gstPercent: 12, line: 1120, lineTax: 125.4 }
    ]
  });
});
