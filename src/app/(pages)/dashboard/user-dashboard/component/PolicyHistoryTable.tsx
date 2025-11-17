import React, { useState, useEffect } from 'react';
import { Badge, Button, Text } from "@hdfclife-insurance/one-x-ui";
import { createColumnHelper } from "@tanstack/react-table";
import { claimsAPI, dataTransforms } from "../../services/apiService";
import GenericTable from "../../components/GenericTable";

// Define claim history interface
interface ClaimHistoryData {
  id: string;
  policy_number: string;
  claim_amount: number;
  claim_date: string;
  status: string;
  processed_date: string | null;
  reason: string;
}

const PolicyHistoryTable = () => {
  const [claimsHistory, setClaimsHistory] = useState<ClaimHistoryData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch claims history from API
  const fetchClaimsHistory = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const apiData = await claimsAPI.getClaimHistory();
      const transformedData = dataTransforms.transformClaimData(apiData);
      setClaimsHistory(transformedData);
    } catch (err) {
      console.error("Error fetching claims history:", err);
      setError(err instanceof Error ? err.message : "Failed to load claims history");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClaimsHistory();
  }, []);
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

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-IN');
  };

  // Create column helper
  const columnHelper = createColumnHelper<ClaimHistoryData>();

  // Define columns structure
  const columns = [
    columnHelper.accessor("id", {
      header: "Claim ID",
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
    columnHelper.accessor("claim_date", {
      header: "Claim Date",
      cell: (info) => formatDate(info.getValue()),
    }),
    columnHelper.accessor("status", {
      header: "Status",
      cell: (info) => getStatusBadge(info.getValue()),
    }),
    columnHelper.accessor("processed_date", {
      header: "Processed Date",
      cell: (info) => formatDate(info.getValue()),
    }),
    columnHelper.accessor("reason", {
      header: "Reason",
      cell: (info) => info.getValue(),
    }),
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center p-8">
        <Text>Loading claims history...</Text>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col justify-center items-center p-8 text-red-600">
        <Text>Error: {error}</Text>
        <Button 
          variant="secondary" 
          size="sm" 
          className="mt-2"
          onClick={fetchClaimsHistory}
        >
          Retry
        </Button>
      </div>
    );
  }

  return (
    <GenericTable
      data={claimsHistory}
      columns={columns}
      enablePagination={true}
      enableSorting={false}
      enableFiltering={false}
      pageSize={5}
      enableRowSelection={false}
    />
  );
}

export default PolicyHistoryTable;