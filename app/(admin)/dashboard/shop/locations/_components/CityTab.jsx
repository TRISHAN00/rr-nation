"use client";

import { Badge } from "@/app/components/ui/badge";
import { Card, CardContent } from "@/app/components/ui/card";
import { Input } from "@/app/components/ui/input";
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
  getStaticCities,
  getStaticDistricts,
  getStaticDivisions,
} from "@/data/bangladeshLocations";
import { useMemo, useState } from "react";

export default function CityTab() {
  const divisions = useMemo(() => getStaticDivisions(), []);
  const [selectedDivision, setSelectedDivision] = useState(() =>
    String(getStaticDivisions()[0]?.id || ""),
  );
  const [selectedDistrict, setSelectedDistrict] = useState(() => {
    const firstDivision = getStaticDivisions()[0];
    return String(getStaticDistricts(firstDivision?.id)[0]?.id || "");
  });
  const [query, setQuery] = useState("");

  const districts = useMemo(
    () => (selectedDivision ? getStaticDistricts(selectedDivision) : []),
    [selectedDivision],
  );
  const allCities = useMemo(
    () => (selectedDistrict ? getStaticCities(selectedDistrict) : []),
    [selectedDistrict],
  );
  const cities = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return allCities;
    return allCities.filter((city) =>
      [city.name, city.bn].some((value) =>
        String(value || "").toLowerCase().includes(needle),
      ),
    );
  }, [allCities, query]);

  const districtName =
    districts.find((item) => String(item.id) === String(selectedDistrict))
      ?.name || "—";

  const handleDivisionChange = (value) => {
    setSelectedDivision(value);
    const nextDistrict = getStaticDistricts(value)[0];
    setSelectedDistrict(String(nextDistrict?.id || ""));
    setQuery("");
  };

  return (
    <div className="space-y-4 mt-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="rounded-lg border border-dashed bg-muted/40 px-4 py-2 text-xs text-muted-foreground">
          Static Bangladesh reference data — {BANGLADESH_LOCATION_COUNTS.cities} cities/upazilas across{" "}
          {BANGLADESH_LOCATION_COUNTS.districts} districts.
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Select value={selectedDivision} onValueChange={handleDivisionChange}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="Division" />
            </SelectTrigger>
            <SelectContent>
              {divisions.map((division) => (
                <SelectItem key={division.id} value={String(division.id)}>
                  {division.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={selectedDistrict}
            onValueChange={(value) => {
              setSelectedDistrict(value);
              setQuery("");
            }}
            disabled={!selectedDivision}
          >
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="District" />
            </SelectTrigger>
            <SelectContent>
              {districts.map((district) => (
                <SelectItem key={district.id} value={String(district.id)}>
                  {district.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search city/upazila"
            className="sm:w-56"
          />
        </div>
      </div>

      <Card className="border-border bg-card shadow-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow className="text-[11px] uppercase font-bold">
                <TableHead>Name</TableHead>
                <TableHead>বাংলা</TableHead>
                <TableHead>District</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cities.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                    No cities found
                  </TableCell>
                </TableRow>
              ) : (
                cities.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-semibold">{item.name}</TableCell>
                    <TableCell>{item.bn}</TableCell>
                    <TableCell className="text-muted-foreground">{districtName}</TableCell>
                    <TableCell>
                      <Badge variant="default">Active</Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
