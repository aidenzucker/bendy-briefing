import fs from "fs";
import path from "path";
import type { Briefing } from "./types";

export async function readLocalBriefing(): Promise<Briefing | null> {
  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) return null;

  const files = fs
    .readdirSync(dataDir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .reverse();

  if (files.length === 0) return null;

  const content = fs.readFileSync(path.join(dataDir, files[0]), "utf-8");
  return JSON.parse(content) as Briefing;
}

export async function readLocalBriefingByDate(
  date: string
): Promise<Briefing | null> {
  const filePath = path.join(process.cwd(), "data", `${date}.json`);
  if (!fs.existsSync(filePath)) return null;

  const content = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(content) as Briefing;
}

export async function listLocalBriefingDates(): Promise<string[]> {
  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) return [];

  return fs
    .readdirSync(dataDir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => f.replace(".json", ""))
    .sort()
    .reverse();
}
