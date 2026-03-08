import { listBriefingDates } from "@/lib/storage";
import { listLocalBriefingDates } from "@/lib/local-data";
import { format, parseISO } from "date-fns";

export const revalidate = 3600;

export default async function ArchivePage() {
  let dates = await listBriefingDates();

  if (dates.length === 0) {
    dates = await listLocalBriefingDates();
  }

  return (
    <div>
      <h2 className="mb-6 text-2xl font-bold">Archive</h2>
      {dates.length === 0 ? (
        <p style={{ color: "var(--muted)" }}>No briefings yet.</p>
      ) : (
        <ul className="space-y-2">
          {dates.map((date) => (
            <li key={date}>
              <a
                href={`/archive/${date}`}
                className="block rounded-lg p-3 hover:bg-[var(--reddit-bg)]"
                style={{ textDecoration: "none", color: "inherit" }}
              >
                {format(parseISO(date), "EEEE, MMMM d, yyyy")}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
