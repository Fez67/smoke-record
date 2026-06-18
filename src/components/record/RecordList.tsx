import type { SmokeRecord } from "../../models/smoke";
import { EmptyState } from "../ui/EmptyState";
import { RecordListItem } from "./RecordListItem";

type RecordListProps = {
  records: SmokeRecord[];
  emptyText: string;
  onEdit: (record: SmokeRecord) => void;
  onDelete: (id: string) => void;
};

export function RecordList({ records, emptyText, onEdit, onDelete }: RecordListProps) {
  if (!records.length) return <EmptyState>{emptyText}</EmptyState>;
  return (
    <ul className="space-y-2">
      {records.map((record) => (
        <RecordListItem key={record.id} record={record} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </ul>
  );
}
