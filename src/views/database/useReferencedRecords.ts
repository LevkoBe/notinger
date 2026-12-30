import { useMemo, useState } from "react";
import { useRows, type Column } from "../../data/data";
import { referencedRecordsOf, type ReferencedRecord } from "../../derived/derived";

function haveSameLabels(records: readonly ReferencedRecord[], otherRecords: readonly ReferencedRecord[]): boolean {
  return (
    records.length === otherRecords.length &&
    records.every(({ id, label }, index) => id === otherRecords[index].id && label === otherRecords[index].label)
  );
}

export function useReferencedRecords(referringColumns: readonly Column[]): readonly ReferencedRecord[] {
  const columns = useRows("columns");
  const records = useRows("records");
  const latestRecords = useMemo(
    () => referencedRecordsOf(referringColumns, { columns, records }),
    [referringColumns, columns, records],
  );
  const [knownRecords, setKnownRecords] = useState(latestRecords);
  if (knownRecords === latestRecords || haveSameLabels(knownRecords, latestRecords)) return knownRecords;
  setKnownRecords(latestRecords);
  return latestRecords;
}
