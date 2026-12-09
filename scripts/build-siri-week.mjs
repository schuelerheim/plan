import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";

const weeksDirectory = "weeks";
const outputPath = "siri/woche.json";
const timeZone = "Europe/Berlin";
const lunchKey = "mittag";
const dinnerKey = "abend";

const weekdayOffset = new Map([
  ["Montag", 0],
  ["Dienstag", 1],
  ["Mittwoch", 2],
  ["Donnerstag", 3],
  ["Freitag", 4],
  ["Samstag", 5],
  ["Sonntag", 6],
]);

function isoDate(date) {
  return date.toLocaleDateString("sv-SE", { timeZone });
}

function addDays(iso, days) {
  const date = new Date(`${iso}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return isoDate(date);
}

function spokenItems(items) {
  if (!Array.isArray(items)) return "";
  return items
    .map((item) => (item && typeof item.name === "string" ? item.name : ""))
    .map((name) => name.trim())
    .filter((name) => name.length > 0 && !/^salat vom buffet$/i.test(name))
    .map((name) =>
      name
        .replace(/[",.;:!?()\[\]{}\/\\]/g, " ")
        .replace(/\s+/g, " ")
        .trim(),
    )
    .filter((name) => name.length > 0)
    .join(" und ");
}

function sentences(lunch, dinner) {
  if (!lunch && !dinner) {
    return {
      [lunchKey]: "Heute gibt es kein Essen",
      [dinnerKey]: "Heute gibt es kein Essen",
    };
  }
  if (lunch && !dinner) {
    return {
      [lunchKey]: `Zum Mittag gibt es ${lunch}`,
      [dinnerKey]: `Zum Abendessen gibt es heute nichts zum Mittag gab es ${lunch}`,
    };
  }
  if (!lunch && dinner) {
    return {
      [lunchKey]: `Zum Mittag gibt es heute nichts zum Abendessen gibt es ${dinner}`,
      [dinnerKey]: `Zum Abendessen gibt es ${dinner}`,
    };
  }
  return {
    [lunchKey]: `Zum Mittag gibt es ${lunch}`,
    [dinnerKey]: `Zum Abendessen gibt es ${dinner}`,
  };
}

const weekFiles = (await readdir(weeksDirectory))
  .filter((file) => /^\d{4}-\d{2}-\d{2}\.json$/.test(file))
  .sort();

const today = isoDate(new Date());
const currentWeekFile = [...weekFiles]
  .reverse()
  .find((file) => file.slice(0, 10) <= today);

const plan = {};

if (currentWeekFile) {
  const week = JSON.parse(
    await readFile(`${weeksDirectory}/${currentWeekFile}`, "utf8"),
  );
  const monday = currentWeekFile.slice(0, 10);
  for (const day of Array.isArray(week.days) ? week.days : []) {
    const offset = weekdayOffset.get(String(day?.day ?? "").trim());
    if (offset === undefined) continue;
    plan[addDays(monday, offset)] = sentences(
      spokenItems(day.lunch),
      spokenItems(day.dinner),
    );
  }
}

await mkdir("siri", { recursive: true });
await writeFile(outputPath, JSON.stringify(plan, null, 2) + "\n", "utf8");
console.log(
  `Wrote ${outputPath} from ${currentWeekFile ?? "no week file"} with ${Object.keys(plan).length} day(s).`,
);
