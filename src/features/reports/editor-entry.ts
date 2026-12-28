import type { DayClassification } from "@/lib/reports/classify";
import { formatDtrClock } from "@/lib/reports/dtr-format";
import { pgTimeToHhmm } from "@/lib/reports/pg-time";

export type EditorEntry = {
  id: string;
  workDate: string;
  classification: DayClassification;
  classificationLabel: string | null;
  amArrival: string | null;
  amDeparture: string | null;
  pmArrival: string | null;
  pmDeparture: string | null;
  workedMinutes: number;
  calculatedUndertimeMinutes: number;
  undertimeOverrideMinutes: number | null;
  accomplishments: string[];
  remarks: string | null;
  isComplete: boolean;
};

export function clockForEditor(value: string | null | undefined): string {
  return formatDtrClock(pgTimeToHhmm(value) ?? value ?? "");
}

/**
 * Merge a server row into editor state. `null` from the server means the field was
 * cleared, so only `undefined` (field missing) falls back to the previous value.
 */
export function mapSavedEntry(
  saved: Record<string, unknown>,
  fallback: EditorEntry,
): EditorEntry {
  const text = (
    key:
      | "classificationLabel"
      | "remarks"
      | "amArrival"
      | "amDeparture"
      | "pmArrival"
      | "pmDeparture",
  ) => (saved[key] === undefined ? fallback[key] : (saved[key] as string | null));

  return {
    id: String(saved.id ?? fallback.id),
    workDate: String(saved.workDate ?? fallback.workDate),
    classification:
      (saved.classification as DayClassification) ?? fallback.classification,
    classificationLabel: text("classificationLabel"),
    amArrival: clockForEditor(text("amArrival")),
    amDeparture: clockForEditor(text("amDeparture")),
    pmArrival: clockForEditor(text("pmArrival")),
    pmDeparture: clockForEditor(text("pmDeparture")),
    workedMinutes: Number(saved.workedMinutes ?? fallback.workedMinutes),
    calculatedUndertimeMinutes: Number(
      saved.calculatedUndertimeMinutes ?? fallback.calculatedUndertimeMinutes,
    ),
    undertimeOverrideMinutes:
      saved.undertimeOverrideMinutes === undefined
        ? fallback.undertimeOverrideMinutes
        : (saved.undertimeOverrideMinutes as number | null),
    accomplishments: Array.isArray(saved.accomplishments)
      ? (saved.accomplishments as string[])
      : fallback.accomplishments,
    remarks: text("remarks"),
    isComplete: Boolean(saved.isComplete ?? fallback.isComplete),
  };
}
