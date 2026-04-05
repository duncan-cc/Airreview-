import type { RawListingData } from "@/lib/scraper/types";
import type { DimensionScore } from "../types";

interface Field {
  label: string;
  weight: number;
  passes: boolean;
  hint: string;
}

export function scoreCompleteness(data: RawListingData): DimensionScore {
  const issues: string[] = [];
  const wins: string[] = [];

  const fields: Field[] = [
    {
      label: "Title",
      weight: 10,
      passes: data.title.length >= 30,
      hint: "Title is too short — aim for 30+ characters that highlight your listing's best feature",
    },
    {
      label: "Main description",
      weight: 20,
      passes: data.description.length >= 300,
      hint: "Description is under 300 characters — detailed listings get 20% more bookings per Airbnb",
    },
    {
      label: "Space description",
      weight: 15,
      passes: data.spaceDescription.length >= 100,
      hint: "Add a 'Space' section — guests want to know exactly what they're booking",
    },
    {
      label: "Neighborhood description",
      weight: 15,
      passes: data.neighborhoodDescription.length >= 50,
      hint: "Add a neighbourhood overview — location context increases conversion",
    },
    {
      label: "Getting around info",
      weight: 10,
      passes: data.gettingAroundDescription.length >= 30,
      hint: "Add transport info — guests value knowing how to get around",
    },
    {
      label: "House rules",
      weight: 15,
      passes: data.houseRules.length >= 20,
      hint: "House rules are missing or very brief — set clear expectations to reduce disputes",
    },
    {
      label: "Check-in instructions",
      weight: 15,
      passes: data.checkInInstructions.length >= 30,
      hint: "Add check-in instructions — clear access info improves your Check-in rating",
    },
  ];

  let score = 0;
  for (const f of fields) {
    if (f.passes) {
      score += f.weight;
      if (f.weight >= 15) wins.push(`${f.label} looks complete`);
    } else {
      issues.push(f.hint);
    }
  }

  return {
    key: "completeness",
    label: "Listing Completeness",
    score: Math.round(score),
    weight: 0.15,
    issues,
    wins,
    icon: "FileText",
  };
}
