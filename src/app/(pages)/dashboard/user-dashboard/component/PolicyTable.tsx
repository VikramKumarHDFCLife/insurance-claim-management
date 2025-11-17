"use client"
import {
  Badge,
  Button,
  Flex,
} from "@hdfclife-insurance/one-x-ui";
import { createColumnHelper } from "@tanstack/react-table";
import React from "react";
import { handleClaim } from "@/app/(pages)/dashboard/admin-dashboard/services/claimService";
import { policyAPI } from "../../services/apiService";
import GenericTable from "../../components/GenericTable";

// Types for the data structure
type Policy = {
  id: string;
  policy_number: string;
  policy_type: string;
  premium_amount: string;
  coverage_amount: string;
  start_date: string;
  end_date: string;
  status: string;
  created_date: string;
};

// User Details
type PolicyWithUser = Policy & {
  user_name: string;
  actions?: string;
};



interface PolicyTableProps {
  data: PolicyWithUser[];
  onDataRefresh?: () => void;
}

export default function PolicyTable({ data, onDataRefresh }: PolicyTableProps) {
  const [claimedPolicies, setClaimedPolicies] = React.useState<Set<string>>(new Set());
  const [pendingClaims, setPendingClaims] = React.useState<Set<string>>(new Set());
  const [rejectedClaims, setRejectedClaims] = React.useState<Set<string>>(new Set());

  const handleClaimClick = async (policyNumber: string) => {
    try {
      // Step 1: Add to pending claims and disable button
      setPendingClaims(prev => new Set([...prev, policyNumber]));
      
      // Step 2: Call the service function with policy number
      const response = await handleClaim(policyNumber);
      
      // Step 3: Update UI state based on actual result
      setPendingClaims(prev => {
        const newSet = new Set(prev);
        newSet.delete(policyNumber);
        return newSet;
      });
      
      if (response.approved || response.status === "PROCESS") {
        setClaimedPolicies(prev => new Set([...prev, policyNumber]));
        // Refresh data after successful claim
        if (onDataRefresh) {
          onDataRefresh();
        }
      } else {
        setRejectedClaims(prev => new Set([...prev, policyNumber]));
        // Auto-remove from rejected after 5 seconds to re-enable button
        setTimeout(() => {
          setRejectedClaims(prev => {
            const newSet = new Set(prev);
            newSet.delete(policyNumber);
            return newSet;
          });
        }, 5000);
      }
      
    } catch (error) {
      // Handle error - remove from pending
      setPendingClaims(prev => {
        const newSet = new Set(prev);
        newSet.delete(policyNumber);
        return newSet;
      });
      
      console.error(`Error processing claim for policy ${policyNumber}:`, error);
      
      // Show error state briefly
      setRejectedClaims(prev => new Set([...prev, policyNumber]));
      setTimeout(() => {
        setRejectedClaims(prev => {
          const newSet = new Set(prev);
          newSet.delete(policyNumber);
          return newSet;
        });
      }, 3000);
    }
  };



  // creating the table architecture
  const columnHelper = createColumnHelper<PolicyWithUser>();


  // defining the structure of column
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
        

        // include the cancelled policy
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
              <Button 
                size="xs" 
                variant="secondary"
                disabled={true}
              >
                <b>Approved</b>
              </Button>
            ) : isPending ? (
              <Button 
                size="xs" 
                variant="secondary"
                disabled={true}
              >
                <b>Processing...</b>
              </Button>
            ) : isRejected ? (
              <Button 
                size="xs" 
                variant="secondary"
                disabled={true}
              >
                <b>Rejected</b>
              </Button>
            ) : (
              <Button 
                onClick={() => handleClaimClick(policy.policy_number)} 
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

export type { Policy, PolicyWithUser };
