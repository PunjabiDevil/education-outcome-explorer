import json
import os

os.makedirs("../public/data", exist_ok=True)

# Starter dataset (we can swap this with real HEA/CSO CSV parsing next)
records = [
    {
        "field": "Computer Science",
        "sector": "Technology & Software",
        "institution": "All Universities",
        "year": "2024",
        "level": "Bachelor & Masters",
        "employment_rate": 91.4,
        "further_study_rate": 6.2,
        "course_relevance": 82.0,
        "salary_1y": 42000,
        "salary_5y": 65000,
        "salary_10y": 84000,
        "graduates": 1850
    },
    {
        "field": "Computer Science",
        "sector": "Financial Services",
        "institution": "All Universities",
        "year": "2024",
        "level": "Bachelor & Masters",
        "employment_rate": 89.0,
        "further_study_rate": 5.0,
        "course_relevance": 74.0,
        "salary_1y": 40000,
        "salary_5y": 62000,
        "salary_10y": 80000,
        "graduates": 420
    },
    {
        "field": "Business & Finance",
        "sector": "Financial Services",
        "institution": "All Universities",
        "year": "2024",
        "level": "Bachelor & Masters",
        "employment_rate": 85.2,
        "further_study_rate": 11.4,
        "course_relevance": 68.5,
        "salary_1y": 31000,
        "salary_5y": 48000,
        "salary_10y": 66000,
        "graduates": 2100
    },
    {
        "field": "Business & Finance",
        "sector": "Technology & Software",
        "institution": "All Universities",
        "year": "2024",
        "level": "Bachelor & Masters",
        "employment_rate": 82.0,
        "further_study_rate": 9.8,
        "course_relevance": 61.0,
        "salary_1y": 30000,
        "salary_5y": 46000,
        "salary_10y": 62000,
        "graduates": 650
    },
    {
        "field": "Engineering & Tech",
        "sector": "Engineering",
        "institution": "All Universities",
        "year": "2024",
        "level": "Bachelor & Masters",
        "employment_rate": 88.6,
        "further_study_rate": 8.1,
        "course_relevance": 79.0,
        "salary_1y": 33000,
        "salary_5y": 47000,
        "salary_10y": 61000,
        "graduates": 1540
    },
    {
        "field": "Health & Medicine",
        "sector": "Healthcare & Pharma",
        "institution": "All Universities",
        "year": "2024",
        "level": "Bachelor & Masters",
        "employment_rate": 94.1,
        "further_study_rate": 4.2,
        "course_relevance": 91.5,
        "salary_1y": 35000,
        "salary_5y": 51000,
        "salary_10y": 68000,
        "graduates": 1920
    },
    {
        "field": "Humanities & Arts",
        "sector": "Education & Research",
        "institution": "All Universities",
        "year": "2024",
        "level": "Bachelor & Masters",
        "employment_rate": 72.4,
        "further_study_rate": 19.5,
        "course_relevance": 48.0,
        "salary_1y": 26500,
        "salary_5y": 38000,
        "salary_10y": 49000,
        "graduates": 1680
    }
]

filters = {
    "fields": sorted(list({r["field"] for r in records})),
    "institutions": sorted(list({r["institution"] for r in records})),
    "years": sorted(list({r["year"] for r in records})),
    "levels": sorted(list({r["level"] for r in records})),
}

with open("../public/data/outcomes.json", "w") as f:
    json.dump(records, f, indent=2)

with open("../public/data/filters.json", "w") as f:
    json.dump(filters, f, indent=2)

print("Success! Created outcomes.json and filters.json in public/data/")