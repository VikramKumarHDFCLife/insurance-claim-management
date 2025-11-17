// Example: How to use GenericTable for PolicyTable
import React, { useState } from 'react';
import { createColumnHelper } from "@tanstack/react-table";
import { Badge, Button, Flex } from "@hdfclife-insurance/one-x-ui";
import GenericTable from '../components/GenericTable';
import { Policy, PolicyWithUser } from '../user-dashboard/component/PolicyTable';

interface PolicyTableNewProps {
  data: PolicyWithUser[];
}

export default function PolicyTableNew({ data }: PolicyTableNewProps) {
  const [claimedPolicies, setClaimedPolicies] = useState<Set<string>>(new Set());
  const [pendingClaims, setPendingClaims] = useState<Set<string>>(new Set());
  const [rejectedClaims, setRejectedClaims] = useState<Set<string>>(new Set());

  const handleClaimClick = async (policyId: string) => {
    // Your existing claim logic here
    console.log("Claim clicked for policy:", policyId);
  };

  // Create column helper
  const columnHelper = createColumnHelper<PolicyWithUser>();

  // Define columns structure
  const columns = [
    columnHelper.accessor("policy_number", {
      header: "Policy Number",
      cell: (info) => info.getValue(),
      enableSorting: false,
    }),
    columnHelper.accessor("user_name", {
      header: "Policy Holder Name",
      cell: (info) => info.getValue(),
      enableSorting: false,
      filterFn: "fuzzy",
    }),
    columnHelper.accessor("policy_type", {
      header: "Policy Type",
      cell: (info) => info.getValue(),
      enableSorting: false,
    }),
    columnHelper.accessor("premium_amount", {
      header: "Premium Amount",
      cell: (info) => `₹${info.getValue()}`,
      enableSorting: false,
    }),
    columnHelper.accessor("coverage_amount", {
      header: "Coverage Amount",
      cell: (info) => `₹${info.getValue()}`,
      enableSorting: false,
    }),
    columnHelper.accessor("start_date", {
      header: "Start Date",
      cell: (info) => {
        const dateStr = info.getValue() as string;
        return new Date(dateStr.split('/').reverse().join('-')).toLocaleDateString();
      },
      enableSorting: false,
    }),
    columnHelper.accessor("end_date", {
      header: "End Date",
      cell: (info) => {
        const dateStr = info.getValue() as string;
        return new Date(dateStr.split('/').reverse().join('-')).toLocaleDateString();
      },
      enableSorting: false,
    }),
    columnHelper.accessor("status", {
      header: "Status",
      enableSorting: false,
      cell: (info) => {
        const row = info.row.original;
        const endDateStr = row.end_date;
        const endDate = new Date(endDateStr.split('/').reverse().join('-'));
        const currentDate = new Date();
        
        const isExpired = endDate < currentDate;
        const status = isExpired ? "Expired" : "Active";
        const statusColor = isExpired ? "red" : "green";
        
        return (
          <Badge color={statusColor as any}>
            {status}
          </Badge>
        );
      },
    }),
    columnHelper.accessor("created_date", {
      header: "Created Date",
      cell: (info) => {
        const dateStr = info.getValue() as string;
        return new Date(dateStr.split('/').reverse().join('-')).toLocaleDateString();
      },
      enableSorting: true,
    }),
    columnHelper.accessor("actions", {
      id: "action",
      header: "Actions",
      enableSorting: false,
      cell: (info) => {
        const policy = info.row.original;
        const isClaimed = claimedPolicies.has(policy.id);
        const isPending = pendingClaims.has(policy.id);
        const isRejected = rejectedClaims.has(policy.id);
        
        return (
          <Flex gap={2}>
            {isClaimed ? (
              <Button size="xs" variant="secondary" disabled={true}>
                <b>Approved</b>
              </Button>
            ) : isPending ? (
              <Button size="xs" variant="secondary" disabled={true}>
                <b>Processing...</b>
              </Button>
            ) : isRejected ? (
              <Button size="xs" variant="secondary" disabled={true}>
                <b>Rejected</b>
              </Button>
            ) : (
              <Button 
                onClick={() => handleClaimClick(policy.id)} 
                size="xs" 
                variant="primary" 
                color="green"
              >
                <b>Claim</b>
              </Button>
            )}
          </Flex>
        );
      },
    }),
  ];

  return (
    <GenericTable
      data={data}
      columns={columns}
      enablePagination={true}
      enableSorting={true}
      enableFiltering={true}
      pageSize={10}
      enableRowSelection={true}
      pinnedColumns={{
        right: ["action"]
      }}
    />
  );
}
