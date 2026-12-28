import {
  blankEntryFromClassification,
  classifyDateFromSchedule,
  isNonWorkClassification,
  scheduledSessionsForDate,
  type DayClassification,
} from "@/lib/reports/classify";
import { computeEntryCompleteness } from "@/lib/reports/completeness";
import {
  normalizeAndValidateDayTimes,
  type SessionValidationIssue,
} from "@/lib/reports/time";
import { workedAndUndertime } from "@/lib/reports/undertime";
import type { WeekdayRules } from "@/lib/validation/onboarding";
import type { DailyEntryUpdateInput } from "@/lib/validation/reports";

export type RecalculatedEntry = {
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
  issues: SessionValidationIssue[];
};

export function recalculateDailyEntry(input: {
  workDate: string;
  weekdayRules: WeekdayRules;
  update: DailyEntryUpdateInput;
}): RecalculatedEntry {
  const { classification, accomplishments } = input.update;
  const classificationLabel = input.update.classificationLabel ?? null;
  const remarks = input.update.remarks ?? null;

  // Non-work days never hold times or hours, so times left over from a workday are erased.
  if (isNonWorkClassification(classification)) {
    const noSession = { arrival: null, departure: null };
    return {
      classification,
      classificationLabel,
      amArrival: null,
      amDeparture: null,
      pmArrival: null,
      pmDeparture: null,
      workedMinutes: 0,
      calculatedUndertimeMinutes: 0,
      undertimeOverrideMinutes: null,
      accomplishments,
      remarks,
      isComplete: computeEntryCompleteness({
        classification,
        classificationLabel,
        am: noSession,
        pm: noSession,
        accomplishments,
      }),
      issues: [],
    };
  }

  const times = normalizeAndValidateDayTimes({
    amArrival: input.update.amArrival,
    amDeparture: input.update.amDeparture,
    pmArrival: input.update.pmArrival,
    pmDeparture: input.update.pmDeparture,
  });

  const undertimeOverrideMinutes = input.update.undertimeOverrideMinutes ?? null;

  const am = { arrival: times.amArrival, departure: times.amDeparture };
  const pm = { arrival: times.pmArrival, departure: times.pmDeparture };

  if (times.issues.length > 0) {
    return {
      classification,
      classificationLabel,
      amArrival: times.amArrival,
      amDeparture: times.amDeparture,
      pmArrival: times.pmArrival,
      pmDeparture: times.pmDeparture,
      workedMinutes: 0,
      calculatedUndertimeMinutes: 0,
      undertimeOverrideMinutes,
      accomplishments,
      remarks,
      isComplete: false,
      issues: times.issues,
    };
  }

  const scheduled = scheduledSessionsForDate(input.workDate, input.weekdayRules);
  const { workedMinutes, calculatedUndertimeMinutes } = workedAndUndertime({
    am,
    pm,
    scheduled,
    undertimeOverrideMinutes,
  });

  const isComplete = computeEntryCompleteness({
    classification,
    classificationLabel,
    am,
    pm,
    accomplishments,
  });

  return {
    classification,
    classificationLabel,
    amArrival: times.amArrival,
    amDeparture: times.amDeparture,
    pmArrival: times.pmArrival,
    pmDeparture: times.pmDeparture,
    workedMinutes,
    calculatedUndertimeMinutes,
    undertimeOverrideMinutes,
    accomplishments,
    remarks,
    isComplete,
    issues: [],
  };
}

export function resetEntryFromSchedule(workDate: string, weekdayRules: WeekdayRules) {
  const classified = classifyDateFromSchedule(workDate, weekdayRules);
  return blankEntryFromClassification(classified);
}
