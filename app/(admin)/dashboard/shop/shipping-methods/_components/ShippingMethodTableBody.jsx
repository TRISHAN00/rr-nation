"use client";

import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { TableBody, TableCell, TableRow } from "@/app/components/ui/table";
import { Pencil, Trash2 } from "lucide-react";
import { Can } from "../../../_components/Can";

const money = (value) => `৳${Number(value || 0).toFixed(2)}`;

export default function ShippingMethodTableBody({ loading, methods, onEdit, onDelete }) {
  if (loading) {
    return (
      <TableBody>
        {Array.from({ length: 4 }).map((_, i) => (
          <TableRow key={i}>
            {Array.from({ length: 9 }).map((_, j) => (
              <TableCell key={j}>
                <div className="h-4 bg-muted/50 rounded animate-pulse" />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    );
  }

  return (
    <TableBody>
      {(methods || []).map((item) => (
        <TableRow key={item.id}>
          <TableCell>
            <div className="font-semibold">{item.name}</div>
            {item.description && (
              <div className="text-xs text-muted-foreground">{item.description}</div>
            )}
          </TableCell>
          <TableCell className="font-mono text-sm">{item.code}</TableCell>
          <TableCell>{money(item.shippingCharge ?? item.baseFee)}</TableCell>
          <TableCell>{money(item.discount ?? item.discountAmount)}</TableCell>
          <TableCell>{money(item.shippingTotal)}</TableCell>
          <TableCell>
            <div>{item.estimatedDeliveryDays || 0} days</div>
            {item.estimatedDeliveryTime && (
              <div className="text-xs text-muted-foreground">
                {item.estimatedDeliveryTime}
              </div>
            )}
          </TableCell>
          <TableCell>{item.sortOrder ?? 0}</TableCell>
          <TableCell>
            <Badge variant={item.isActive ? "default" : "secondary"}>
              {item.isActive ? "Active" : "Inactive"}
            </Badge>
          </TableCell>
          <TableCell className="text-right">
            <div className="flex justify-end gap-1">
              <Can permission="shipping.update">
              <Button variant="ghost" size="icon" onClick={() => onEdit(item)}>
                <Pencil className="h-4 w-4" />
              </Button>
              </Can>
              <Can permission="shipping.delete">
              <Button variant="ghost" size="icon" onClick={() => onDelete(item)}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
              </Can>
            </div>
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  );
}
