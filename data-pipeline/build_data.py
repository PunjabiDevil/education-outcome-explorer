import json
import os
import pandas as pd

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
RAW_CSV = os.path.join(BASE_DIR, "raw", "HEO18.20261227194810.csv")
OUT_DIR = os.path.abspath(os.path.join(BASE_DIR, "..", "public", "data"))
os.makedirs(OUT_DIR, exist_ok=True)

COL_YEAR = "Graduation Year"
COL_GENDER = "Gender"
COL_FIELD = "Field of Study"
COL_OUTCOME = "Type of Graduation Outcome"
COL_LEVEL = "NFQ Level"
COL_YEARS_SINCE = "Years Since Graduation"
COL_COUNTRY = "Country of Domicile"
COL_UNIT = "UNIT"
COL_VALUE = "VALUE"

TOTAL_LABELS = {
    "",
    "-",
    "99",
    "all genders",
    "all fields of education",
    "all graduate outcomes",
    "all nfq levels",
    "all countries",
    "all countries excluding ireland",
    "country of domicile unknown",
}


def is_total(series: pd.Series) -> pd.Series:
    s = series.fillna("").astype(str).str.strip().str.lower()
    return s.isin(TOTAL_LABELS) | s.str.startswith("all ")


def main():
    chunks = []
    reader = pd.read_csv(
        RAW_CSV,
        sep=None,
        engine="python",
        chunksize=250_000,
    )

    for chunk in reader:
        chunk.columns = [c.strip() for c in chunk.columns]
        df = chunk.copy()

        df[COL_VALUE] = pd.to_numeric(df[COL_VALUE], errors="coerce").fillna(0)
        df["_year_num"] = pd.to_numeric(df[COL_YEAR], errors="coerce")
        df["_years_since_num"] = pd.to_numeric(df[COL_YEARS_SINCE], errors="coerce")

        # Keep Persons, recent cohorts, and Ireland domicile (avoids double-counting All countries)
        df = df[
            (df[COL_UNIT].astype(str).str.strip().str.lower() == "persons")
            & (df["_year_num"] >= 2018)
            & (df[COL_COUNTRY].astype(str).str.strip() == "Ireland")
            & (~is_total(df[COL_GENDER]))
            & (~is_total(df[COL_FIELD]))
            & (~is_total(df[COL_LEVEL]))
        ]

        # Keep Year 1 post-graduation for the headline snapshot (adjust if you want another horizon)
        df = df[df["_years_since_num"] == 1]

        if df.empty:
            continue

        grouped = (
            df.groupby([COL_FIELD, COL_YEAR, COL_LEVEL, COL_OUTCOME], as_index=False)[COL_VALUE]
            .sum()
        )
        chunks.append(grouped)

    if not chunks:
        raise RuntimeError(
            "0 rows matched. Check if your CSV has non-All Field/Level/Outcome rows for >= 2018 and Years Since Graduation == 1."
        )

    combined = (
        pd.concat(chunks, ignore_index=True)
        .groupby([COL_FIELD, COL_YEAR, COL_LEVEL, COL_OUTCOME], as_index=False)[COL_VALUE]
        .sum()
    )

    records = []
    for (field, year, level), grp in combined.groupby([COL_FIELD, COL_YEAR, COL_LEVEL]):
        outcome_totals = {
            str(r[COL_OUTCOME]).strip().lower(): float(r[COL_VALUE])
            for _, r in grp.iterrows()
        }

        total_grads = outcome_totals.get("all graduate outcomes")
        if not total_grads:
            total_grads = sum(outcome_totals.values())
        if total_grads <= 0:
            continue

        # Match common HEO18 outcome labels case-insensitively; inspect printed labels to refine
        emp_count = sum(
            v for k, v in outcome_totals.items()
            if "employ" in k and "unemploy" not in k
        )
        study_count = sum(
            v for k, v in outcome_totals.items()
            if "study" in k or "education" in k or "further" in k
        )

        emp_rate = round((emp_count / total_grads) * 100, 1) if emp_count else 0.0
        study_rate = round((study_count / total_grads) * 100, 1) if study_count else 0.0

        records.append({
            "field": str(field).strip(),
            "sector": f"NFQ {str(level).strip()} (Yr 1)",
            "institution": "Ireland (HEO18)",
            "year": str(year).strip(),
            "level": str(level).strip(),
            "employment_rate": min(emp_rate, 100.0),
            "further_study_rate": min(study_rate, 100.0),
            "course_relevance": 0.0,
            "salary_1y": 0,
            "salary_5y": 0,
            "salary_10y": 0,
            "graduates": int(round(total_grads)),
        })

    records.sort(key=lambda r: r["graduates"], reverse=True)
    records = records[:300]

    filters = {
        "fields": sorted({r["field"] for r in records}),
        "institutions": sorted({r["institution"] for r in records}),
        "years": sorted({r["year"] for r in records}),
        "levels": sorted({r["level"] for r in records}),
    }

    with open(os.path.join(OUT_DIR, "outcomes.json"), "w", encoding="utf-8") as f:
        json.dump(records, f, indent=2)

    with open(os.path.join(OUT_DIR, "filters.json"), "w", encoding="utf-8") as f:
        json.dump(filters, f, indent=2)

    print("Distinct outcomes seen:", sorted(combined[COL_OUTCOME].dropna().unique()))
    print(f"Wrote {len(records)} records to public/data/outcomes.json")


if __name__ == "__main__":
    main()