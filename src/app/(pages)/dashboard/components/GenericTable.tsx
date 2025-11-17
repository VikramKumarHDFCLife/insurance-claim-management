"use client"
import {
  Flex,
  IconButton,
  Pagination,
  Table,
  colors,
} from "@hdfclife-insurance/one-x-ui";
import {
  ArrowDown,
  ArrowUp,
  ArrowsDownUp,
} from "@phosphor-icons/react";
import { RankingInfo, rankItem } from "@tanstack/match-sorter-utils";
import {
  Column,
  FilterFn,
  PaginationState,
  SortingState,
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import React, { CSSProperties } from "react";

interface GenericTableProps<T> {
  data: T[];
  columns: ColumnDef<T, any>[];
  enablePagination?: boolean;
  enableSorting?: boolean;
  enableFiltering?: boolean;
  pageSize?: number;
  enableRowSelection?: boolean;
  pinnedColumns?: {
    left?: string[];
    right?: string[];
  };
}

declare module "@tanstack/react-table" {
  interface FilterFns {
    fuzzy: FilterFn<unknown>;
  }
  interface FilterMeta {
    itemRank: RankingInfo;
  }
}

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value);
  addMeta({
    itemRank,
  });
  return itemRank.passed;
};

const getCommonPinningStyles = <T,>(column: Column<T>): CSSProperties => {
  const isPinned = column.getIsPinned();
  const isLastLeftPinnedColumn =
    isPinned === "left" && column.getIsLastColumn("left");
  const isFirstRightPinnedColumn =
    isPinned === "right" && column.getIsFirstColumn("right");
  return {
    left: isPinned === "left" ? `${column.getStart("left")}px` : undefined,
    right: isPinned === "right" ? `${column.getAfter("right")}px` : undefined,
    opacity: isPinned ? 0.95 : 1,
    position: isPinned ? "sticky" : "relative",
    width: column.getSize(),
    boxShadow: isLastLeftPinnedColumn
      ? `-4px 0 4px -4px ${colors.neutral.grey[200]} inset`
      : isFirstRightPinnedColumn
        ? `-4px 0px 4px 0px ${colors.neutral.grey[200]}`
        : undefined,
    background: "white",
    zIndex: isPinned ? 1 : 0,
  };
};

export default function GenericTable<T>({
  data,
  columns,
  enablePagination = false,
  enableSorting = false,
  enableFiltering = false,
  pageSize = 10,
  enableRowSelection = false,
  pinnedColumns,
}: GenericTableProps<T>) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [rowSelection, setRowSelection] = React.useState({});
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize,
  });

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    enableRowSelection,
    getSortedRowModel: enableSorting ? getSortedRowModel() : undefined,
    onSortingChange: enableSorting ? setSorting : undefined,
    onRowSelectionChange: enableRowSelection ? setRowSelection : undefined,
    getPaginationRowModel: enablePagination ? getPaginationRowModel() : undefined,
    onPaginationChange: enablePagination ? setPagination : undefined,
    filterFns: { fuzzy: fuzzyFilter },
    globalFilterFn: enableFiltering ? fuzzyFilter : undefined,
    getFilteredRowModel: enableFiltering ? getFilteredRowModel() : undefined,
    state: {
      ...(enablePagination && { pagination }),
      ...(pinnedColumns && { columnPinning: pinnedColumns }),
      ...(enableSorting && { sorting }),
      ...(enableRowSelection && { rowSelection }),
    },
  });

  return (
    <>
      <Table.ScrollContainer type="always">
        <Table withTableBorder>
          <Table.Head>
            {table.getHeaderGroups().map((headerGroup, i) => (
              <Table.Row key={i}>
                {headerGroup.headers.map((header, i) => (
                  <Table.Th
                    key={i}
                    className="!py-4 bg-indigo-50"
                    style={{
                      ...getCommonPinningStyles(header.column),
                      fontWeight: "bold",
                    }}
                  >
                    {header.isPlaceholder ? null : (
                      <Flex gap={1} align="center">
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                        {enableSorting && header.column.getCanSort() && (
                          <IconButton
                            variant="link"
                            color="gray"
                            size="xs"
                            onClick={header.column.getToggleSortingHandler()}
                          >
                            {header.column.getIsSorted() === "asc" ? (
                              <ArrowUp />
                            ) : header.column.getIsSorted() === "desc" ? (
                              <ArrowDown />
                            ) : (
                              <ArrowsDownUp />
                            )}
                          </IconButton>
                        )}
                      </Flex>
                    )}
                  </Table.Th>
                ))}
              </Table.Row>
            ))}
          </Table.Head>
          <Table.Body>
            {table.getRowModel().rows.map((row, i) => (
              <Table.Row key={i}>
                {row.getVisibleCells().map((cell, cellIndex) => (
                  <Table.Cell
                    key={cellIndex}
                    className="!py-4"
                    style={{
                      ...getCommonPinningStyles(cell.column),
                    }}
                  >
                    {flexRender(
                      cell.column.columnDef.cell,
                      cell.getContext(),
                    )}
                  </Table.Cell>
                ))}
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </Table.ScrollContainer>

      {enablePagination && (
        <Flex justify="flex-end" className="mt-3">
          <Pagination
            count={data.length}
            onPrevious={() => table.previousPage()}
            onNext={() => table.nextPage()}
            pageSize={pagination.pageSize}
            onPageChange={(details: { page: number }) =>
              table.setPageIndex(details.page - 1)
            }
          />
        </Flex>
      )}
    </>
  );
}

export type { GenericTableProps };
