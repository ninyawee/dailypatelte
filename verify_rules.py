#!/usr/bin/env -S uv run --script
#
# /// script
# requires-python = ">=3.12"
# dependencies = []
# ///
"""
Verify color rules against extracted chart data.

Loads extracted data from data/ directory, applies rules, and reports match rate.
"""
import json
from pathlib import Path
from collections import defaultdict


def load_data() -> list[dict]:
    """Load all month data files."""
    data_dir = Path(__file__).parent / "data"
    all_rows = []
    for f in sorted(data_dir.glob("*.json")):
        month_data = json.loads(f.read_text())
        month_name = f.stem  # e.g. "feb", "mar", "apr"
        for row in month_data:
            row["month"] = month_name
            all_rows.append(row)
    return all_rows


def load_rules() -> dict:
    """Load rules from rules.json."""
    rules_path = Path(__file__).parent / "rules.json"
    return json.loads(rules_path.read_text())


def verify(data: list[dict], rules: dict) -> None:
    """Check each row against the rules and report match rate."""
    rasi_rules = rules["rasi_rules"]

    total = 0
    must_wear_match = 0
    forbidden_match = 0
    must_wear_partial = 0
    forbidden_partial = 0

    mismatches = []
    rasi_stats = defaultdict(lambda: {"total": 0, "must_match": 0, "forb_match": 0})

    for row in data:
        rasi = row.get("rasi", "")
        if rasi not in rasi_rules:
            mismatches.append({
                "month": row["month"],
                "day": row["day"],
                "issue": f"Unknown rasi: {rasi}",
            })
            continue

        total += 1
        rule = rasi_rules[rasi]
        stats = rasi_stats[rasi]
        stats["total"] += 1

        # Check must_wear
        expected_must = set(rule.get("must_wear", []))
        actual_must = set(row.get("must_wear", []))

        if expected_must == actual_must:
            must_wear_match += 1
            stats["must_match"] += 1
        elif expected_must & actual_must:
            must_wear_partial += 1
            mismatches.append({
                "month": row["month"],
                "day": row["day"],
                "rasi": rasi,
                "issue": "must_wear partial",
                "expected": sorted(expected_must),
                "actual": sorted(actual_must),
                "overlap": sorted(expected_must & actual_must),
            })
        else:
            mismatches.append({
                "month": row["month"],
                "day": row["day"],
                "rasi": rasi,
                "issue": "must_wear MISMATCH",
                "expected": sorted(expected_must),
                "actual": sorted(actual_must),
            })

        # Check forbidden
        expected_forb = set(rule.get("forbidden", []))
        actual_forb = set(row.get("forbidden", []))

        if expected_forb == actual_forb:
            forbidden_match += 1
            stats["forb_match"] += 1
        elif expected_forb & actual_forb:
            forbidden_partial += 1

    print("=" * 60)
    print("COLOR RULES VERIFICATION REPORT")
    print("=" * 60)
    print(f"\nTotal rows checked: {total}")
    print(f"\n--- Must Wear (ต้องใส่ดี) ---")
    print(f"  Exact match:   {must_wear_match}/{total} ({must_wear_match/total*100:.1f}%)")
    print(f"  Partial match: {must_wear_partial}/{total} ({must_wear_partial/total*100:.1f}%)")
    print(f"  No match:      {total - must_wear_match - must_wear_partial}/{total}")

    print(f"\n--- Forbidden (ห้ามใส่เด็ดขาด) ---")
    print(f"  Exact match:   {forbidden_match}/{total} ({forbidden_match/total*100:.1f}%)")
    print(f"  Partial match: {forbidden_partial}/{total} ({forbidden_partial/total*100:.1f}%)")

    print(f"\n--- Per-Rasi Accuracy (must_wear) ---")
    for rasi, stats in sorted(rasi_stats.items()):
        pct = stats["must_match"] / stats["total"] * 100 if stats["total"] else 0
        print(f"  {rasi:12s}: {stats['must_match']}/{stats['total']} ({pct:.0f}%)")

    print(f"\n--- Mismatches (first 20) ---")
    for m in mismatches[:20]:
        print(f"  {m['month']} day {m['day']:2d} | {m.get('rasi','')} | {m['issue']}")
        if "expected" in m:
            print(f"    expected: {m['expected']}")
            print(f"    actual:   {m['actual']}")


def discover_rules(data: list[dict]) -> None:
    """Auto-discover rules from data by grouping by rasi."""
    rasi_groups = defaultdict(lambda: {"must_wear": [], "forbidden": [], "optional": []})

    for row in data:
        rasi = row.get("rasi", "")
        if not rasi:
            continue
        rasi_groups[rasi]["must_wear"].append(tuple(sorted(row.get("must_wear", []))))
        rasi_groups[rasi]["forbidden"].append(tuple(sorted(row.get("forbidden", []))))
        rasi_groups[rasi]["optional"].append(tuple(sorted(row.get("optional", []))))

    print("\n" + "=" * 60)
    print("AUTO-DISCOVERED RULES (by rasi)")
    print("=" * 60)

    discovered = {}
    for rasi, groups in sorted(rasi_groups.items()):
        print(f"\n  {rasi} ({len(groups['must_wear'])} occurrences):")

        # Find most common must_wear
        from collections import Counter
        must_counts = Counter(groups["must_wear"])
        forb_counts = Counter(groups["forbidden"])

        most_common_must = must_counts.most_common(3)
        most_common_forb = forb_counts.most_common(3)

        print(f"    must_wear:")
        for combo, count in most_common_must:
            pct = count / len(groups["must_wear"]) * 100
            print(f"      {list(combo)} x{count} ({pct:.0f}%)")

        print(f"    forbidden:")
        for combo, count in most_common_forb:
            pct = count / len(groups["forbidden"]) * 100
            print(f"      {list(combo)} x{count} ({pct:.0f}%)")

        # Use most common as rule
        if most_common_must:
            discovered[rasi] = {
                "must_wear": list(most_common_must[0][0]),
                "forbidden": list(most_common_forb[0][0]) if most_common_forb else [],
            }

    # Save discovered rules
    out = Path(__file__).parent / "rules_discovered.json"
    out.write_text(json.dumps({"rasi_rules": discovered}, ensure_ascii=False, indent=2))
    print(f"\n  Saved to {out}")


if __name__ == "__main__":
    import sys

    data = load_data()
    print(f"Loaded {len(data)} rows from data/")

    if "--discover" in sys.argv:
        discover_rules(data)
    else:
        rules = load_rules()
        verify(data, rules)
        discover_rules(data)
