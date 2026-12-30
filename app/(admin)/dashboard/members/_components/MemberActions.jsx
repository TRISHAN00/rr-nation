"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import MemberSearch from "./MemberSearch";

export default function MemberActions({ setAdminApproval, setMemberType, setPaymentStatus }) {
  return (
    <div className="p-4 bg-card border rounded-xl space-y-4 my-4">
      {/* Filter Grid */}
      <div className="flex flex-col justify-between w-full gap-3 lg:flex-row lg:gap-4">
        {/* 1. Search Box */}
        <MemberSearch />

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:flex">
          {/* 2. Admin Approval Select */}
          <Select
            defaultValue="all"
            onValueChange={(value) =>
              setAdminApproval(value === "all" ? "" : value)
            }
          >
            <SelectTrigger className="h-10 w-full lg:w-40 bg-muted/20 border-muted">
              <SelectValue placeholder="Approval Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Approvals</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>

          {/* 3. Member Type Select */}
          <Select
            defaultValue="all"
            onValueChange={(value) =>
              setMemberType(value === "all" ? "" : value)
            }
          >
            <SelectTrigger className="h-10 w-full lg:w-40 bg-muted/20 border-muted">
              <SelectValue placeholder="Member Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="member">Member</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
              <SelectItem value="advisor">Advisor</SelectItem>
              <SelectItem value="core_team">Core Team</SelectItem>
            </SelectContent>
          </Select>

          {/* 4. Payment Status Select */}
          <Select
            defaultValue="paid"
            onValueChange={(value) => setPaymentStatus(value === "all" ? "" : value)}
          >
            <SelectTrigger className="h-10 w-full lg:w-40 bg-muted/20 border-muted">
              <SelectValue placeholder="Payment Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Payments</SelectItem>
              <SelectItem value="pending">Pending Payment</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
              <SelectItem value="refunded">Refunded</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
