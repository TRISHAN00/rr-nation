"use client";

import { Badge } from "@/app/components/ui/badge";
import { Card, CardContent } from "@/app/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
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
  getStaticDistricts,
  getStaticDivisions,
} from "@/data/bangladeshLocations";
import { useMemo, useState } from "react";

export default function DistrictTab() {
  const divisions = useMemo(() => getStaticDivisions(), []);
  const [selectedDivision, setSelectedDivision] = useState(() =>
    String(getStaticDivisions()[0]?.id || ""),
  );

  const districts = useMemo(
    () => (selectedDivision ? getStaticDistricts(selectedDivision) : []),
    [selectedDivision],
  );
  const divisionName =
    divisions.find((item) => String(item.id) === String(selectedDivision))
      ?.name || "—";

  return (
    <div className="space-y-4 mt-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="rounded-lg border border-dashed bg-muted/40 px-4 py-2 text-xs text-muted-foreground">
          Static Bangladesh reference data — {BANGLADESH_LOCATION_COUNTS.districts} districts across{" "}
          {BANGLADESH_LOCATION_COUNTS.divisions} divisions.
        </div>
        <Select value={selectedDivision} onValueChange={setSelectedDivision}>
          <SelectTrigger className="w-full sm:w-60">
            <SelectValue placeholder="Select Division" />
          </SelectTrigger>
          <SelectContent>
            {divisions.map((division) => (
              <SelectItem key={division.id} value={String(division.id)}>
                {division.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card className="border-border bg-card shadow-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow className="text-[11px] uppercase font-bold">
                <TableHead>Name</TableHead>
                <TableHead>বাংলা</TableHead>
                <TableHead>Division</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {districts.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-semibold">{item.name}</TableCell>
                  <TableCell>{item.bn}</TableCell>
                  <TableCell className="text-muted-foreground">{divisionName}</TableCell>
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
