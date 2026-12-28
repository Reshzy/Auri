import { describe, expect, it } from "vitest";
import { mapSavedEntry, type EditorEntry } from "@/features/reports/editor-entry";

const previous: EditorEntry = {
  id: "e1",
  workDate: "2026-08-03",
  classification: "workday",
  classificationLabel: "Old label",
  amArrival: "07:00:00",
  amDeparture: "12:00:00",
  pmArrival: "13:00:00",
  pmDeparture: "18:00:00",
  workedMinutes: 600,
  calculatedUndertimeMinutes: 0,
  undertimeOverrideMinutes: null,
  accomplishments: ["Item"],
  remarks: "Old remarks",
  isComplete: true,
};

describe("mapSavedEntry", () => {
  it("keeps fields the server cleared empty instead of restoring old values", () => {
    const saved = mapSavedEntry(
      {
        ...previous,
        classificationLabel: null,
        amArrival: null,
        amDeparture: null,
        pmArrival: null,
        pmDeparture: null,
        workedMinutes: 0,
        remarks: null,
      },
      previous,
    );
    expect(saved).toMatchObject({
      classificationLabel: null,
      amArrival: "",
      amDeparture: "",
      pmArrival: "",
      pmDeparture: "",
      workedMinutes: 0,
      remarks: null,
    });
  });

  it("falls back to previous values only when fields are missing", () => {
    expect(mapSavedEntry({}, previous)).toMatchObject({
      classificationLabel: "Old label",
      amArrival: "7:00",
      amDeparture: "12:00",
      pmArrival: "1:00",
      pmDeparture: "6:00",
      remarks: "Old remarks",
    });
  });
});
