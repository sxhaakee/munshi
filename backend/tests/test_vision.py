"""Photo-to-table: the model transcribes, code checks the arithmetic, the user reviews."""

from __future__ import annotations

from munshi.vision import audit

COLS = ["Item", "Qty", "Rate", "Amount"]
ROWS = [["Rice 5kg", "2", "340", "680"], ["Toor Dal 1kg", "3", "165", "495"]]


def test_audit_passes_a_consistent_bill():
    warnings, checks = audit(COLS, ROWS, [{"label": "TOTAL", "column": "Amount", "value": "1175"}])
    assert warnings == [] and len(checks) == 2


def test_audit_catches_a_misread_row_and_a_wrong_total():
    rows = [["Rice 5kg", "2", "340", "880"], ["Toor Dal 1kg", "3", "165", "495"]]  # 680 misread as 880
    warnings, _ = audit(COLS, rows, [{"label": "TOTAL", "column": "Amount", "value": "1175"}])
    assert any("Row 1: 2 × 340 = 680, but the photo shows 880" in w for w in warnings)
    assert any("add up to 1375, but the printed TOTAL is 1175" in w for w in warnings)
