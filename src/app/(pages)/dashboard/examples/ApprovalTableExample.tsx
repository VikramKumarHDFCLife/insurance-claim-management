// Example: How to use GenericTable for ApprovalTable
import React, { useState } from 'react';
import { createColumnHelper } from "@tanstack/react-table";
import { Badge, Button } from "@hdfclife-insurance/one-x-ui";
import GenericTable from '../components/GenericTable';

// Define types
interface ClaimData {
  id: string;
  policy_number: string;
  user_name: string;
  claim_amount: number;
  claim_date: string;
  status: string;
  submitted_date: string;
  reason: string;
}

interface ApprovalTableNewProps {
  data: ClaimData[];
}

export default function ApprovalTableNew({ data }: ApprovalTableNewProps) {
  const [claims, setClaims] = useState(data);

  const handleApprove = (claimId: string) => {
    setClaims(prevClaims => 
      prevClaims.map(claim => 
        claim.id === claimId 
          ? { ...claim, status: "Approved" }
          : claim
      )
    );
  };

  const handleReject = (claimId: string) => {
    setClaims(prevClaims => 
      prevClaims.map(claim => 
        claim.id === claimId 
          ? { ...claim, status: "Rejected" }
          : claim
      )
    );
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Approved":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5"></span>
            Approved
          </span>
        );
      case "Rejected":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">
            <span className="w-1.5 h-1.5 bg-red-500 rounded-full mr-1.5"></span>
            Rejected
          </span>
        );
      case "Pending":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">
            <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full mr-1.5"></span>
            Pending
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200">
            {status}
          </span>
        );
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN');
  };

  // Create column helper
  const columnHelper = createColumnHelper<ClaimData>();

  // Define columns structure
  const columns = [
    columnHelper.accessor("id", {
      header: "Claim ID",
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor("user_name", {
      header: "User",
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor("policy_number", {
      header: "Policy Number",
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor("claim_amount", {
      header: "Claim Amount",
      cell: (info) => formatCurrency(info.getValue()),
    }),
    columnHelper.accessor("submitted_date", {
      header: "Submitted Date",
      cell: (info) => formatDate(info.getValue()),
    }),
    columnHelper.accessor("status", {
      header: "Status",
      cell: (info) => getStatusBadge(info.getValue()),
    }),
    columnHelper.accessor("reason", {
      header: "Reason",
      cell: (info) => info.getValue(),
    }),
    {
      id: "actions",
      header: "Actions",
      cell: (info: any) => {
        const claim = info.row.original;
        if (claim.status === "Pending") {
          return (
            <div className="flex space-x-2">
              <Button 
                size="xs" 
                variant="tertiary"
                onClick={() => handleApprove(claim.id)}
                className="bg-green-600 hover:bg-green-700 text-white border-green-600"
              >
                Approve
              </Button>
              <Button 
                size="xs" 
                variant="tertiary"
                onClick={() => handleReject(claim.id)}
                className="border-red-300 text-red-700 hover:bg-red-50"
              >
                Reject
              </Button>
            </div>
          );
        }
        return <span className="text-gray-500 text-sm">-</span>;
      },
    },
  ];

  return (
    <GenericTable
      data={claims}
      columns={columns}
      enablePagination={true}
      enableSorting={false}
      enableFiltering={false}
      pageSize={5}
      enableRowSelection={false}
    />
  );
}

export type { ClaimData };
