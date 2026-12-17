import assert from "node:assert/strict";
import { test } from "node:test";
import { formatMetres, parseMetres } from "../../src/domain/measurements";
import {
  calculateEstimate,
  calculateLine,
  estimateExcelFormulas,
  estimateLineDisplay,
  safeExcelText,
} from "../../src/domain/estimates";

test("metre input accepts Vietnamese spoken dimensions without changing stored mm or amounts", () => {
  for (const value of ["2m34", "2,34", "2.34", " 2 m 34 "])
    assert.equal(parseMetres(value), 2340);
  assert.equal(parseMetres("0m456"), 456);
  assert.equal(parseMetres("0,001"), 1);
  assert.equal(parseMetres("20"), 20000);
  assert.equal(formatMetres(2340), "2,34");
  assert.equal(formatMetres(456), "0,456");
  for (const value of [
    "",
    "0",
    "-2",
    "20,001",
    "2,3456",
    "2.3.4",
    "2,3m4",
    "2e3",
    "2340",
    "2mm",
    "2m34m",
  ])
    assert.equal(parseMetres(value), null, value);
  assert.equal(
    calculateLine({
      id: "metres",
      description: "Kính",
      unit: "m2",
      measurement: "dimensions",
      width: parseMetres("2m34")!,
      height: parseMetres("0m456")!,
      quantity: 1,
      volume: 0,
      unitPrice: 2000000,
      agreedAmount: null,
    }).amount,
    2134080,
  );
});

test("estimate calculation matches rounded Excel formulas on IEEE-754 boundary cases and hides stale dimensions", () => {
  // 1.14 * 2.1 = 2.3939999999999997 in IEEE-754; exact is 2.394 * 1,250,250 = 2,993,098.5 -> 2,993,099
  const boundary = calculateLine({
    id: "fp-boundary",
    description: "Cửa nhôm",
    unit: "m2",
    measurement: "dimensions",
    width: 1140,
    height: 2100,
    quantity: 1,
    volume: 0,
    unitPrice: 1250250,
    agreedAmount: null,
  });
  assert.equal(boundary.volume, 2.394);
  assert.equal(boundary.amount, 2993099);

  // Excel formulas round volume to 6 decimals and product to 6 decimals before dong rounding
  assert.deepEqual(estimateExcelFormulas({ unit: "m2" }, 9), {
    volume: "ROUND(C9*D9*E9,6)",
    amount: "IF(ISNUMBER(J9),J9,ROUND(ROUND(G9*H9,6),0))",
  });
  assert.deepEqual(estimateExcelFormulas({ unit: "md" }, 10), {
    volume: "ROUND(C10*E10,6)",
    amount: "IF(ISNUMBER(J10),J10,ROUND(ROUND(G10*H10,6),0))",
  });
  assert.deepEqual(estimateExcelFormulas({ unit: "bo" }, 11), {
    volume: "E11",
    amount: "IF(ISNUMBER(J11),J11,ROUND(ROUND(G11*H11,6),0))",
  });

  // Stale dimensions/quantity must not leak when switching to manual or md
  assert.deepEqual(
    estimateLineDisplay({
      measurement: "manual",
      unit: "m2",
      width: 2340,
      height: 456,
    }),
    { showWidth: false, showHeight: false, showQuantity: false },
  );
  assert.deepEqual(
    estimateLineDisplay({
      measurement: "dimensions",
      unit: "md",
      width: 2340,
      height: 456,
    }),
    { showWidth: true, showHeight: false, showQuantity: true },
  );
  assert.deepEqual(
    estimateLineDisplay({
      measurement: "dimensions",
      unit: "bo",
      width: 350,
      height: 600,
    }),
    { showWidth: true, showHeight: true, showQuantity: true },
  );

  // Payment breakdown remains bounded and sums to total even with extreme inputs
  const estimate = calculateEstimate({
    lines: [boundary],
    payments: [33, 33, 34],
  });
  assert.equal(
    estimate.paymentAmounts.reduce((sum, v) => sum + v, 0),
    estimate.total,
  );

  // Formula injection prefixes are neutralized while normal Vietnamese text is preserved
  for (const payload of [
    "=SUM(A1:A2)",
    "+1+1",
    "-2+3",
    "@SUM(1,2)",
    "\t=CMD|' /C calc'!A0",
  ]) {
    assert.equal(safeExcelText(payload), `'${payload}`);
  }
  assert.equal(safeExcelText("Cửa đi nhôm Xingfa"), "Cửa đi nhôm Xingfa");
});
