"use client";

import { Badge } from "@/app/components/ui/badge";
import { Card, CardContent } from "@/app/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/app/components/ui/table";
import {
  BANGLADESH_LOCATION_COUNTS,
  getStaticDivisions,
} from "@/data/bangladeshLocations";
import { useMemo } from "react";

export default function DivisionTab() {
  const divisions = useMemo(() => getStaticDivisions(), []);

  return (
    <div className="space-y-4 mt-4">
      <div className="rounded-lg border border-dashed bg-muted/40 px-4 py-2 text-xs text-muted-foreground">
        Static Bangladesh reference data — {BANGLADESH_LOCATION_COUNTS.divisions} divisions,{" "}
        {BANGLADESH_LOCATION_COUNTS.districts} districts,{" "}
        {BANGLADESH_LOCATION_COUNTS.cities} cities/upazilas. Backend CRUD is disabled.
      </div>

      <Card className="border-border bg-card shadow-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow className="text-[11px] uppercase font-bold">
                <TableHead>Name</TableHead>
                <TableHead>বাংলা</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {divisions.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-semibold">{item.name}</TableCell>
                  <TableCell>{item.bn}</TableCell>
                  <TableCell className="font-mono text-sm">{item.code}</TableCell>
                  <TableCell>
                    <Badge variant="default">Active</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
