import { TableHead, TableHeader, TableRow } from "@/app/components/ui/table";

export default function OrganizerRegFormFieldTableHeader() {
  return (
    <TableHeader className="bg-muted/50">
      <TableRow>
        <TableHead className="w-[60px]">#</TableHead>
        <TableHead>Field Label</TableHead>
        <TableHead>Type</TableHead>
        <TableHead>Placeholder</TableHead>
        <TableHead>Order</TableHead>
        <TableHead>Status</TableHead>
        <TableHead className="text-right">Actions</TableHead>
      </TableRow>
    </TableHeader>
  );
}
