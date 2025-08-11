import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import clsx from "clsx";
import type { CustomColumnDef, Product } from "../../types/ManageProducts";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { setSelectedRows } from "../../redux/slices/productSlice";

export default function ChartTable({
  columns,
  data,
  total,
  onLoadMore
}) {

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="flex flex-col h-fit min-h-0 m-6">
      <div className="flex-1 min-h-0 overflow-auto border border-gray-300 rounded-sm">
        <table className="min-w-full text-sm text-left">
          <thead className="bg-[#151515] text-white sticky top-0 z-10">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className={clsx(
                      "px-4 py-4",
                      (header.column.columnDef as CustomColumnDef<Product>)
                        .borderLeft
                        ? "border-l-2 border-[#2d2d2d]"
                        : "border-l-0",
                      (header.column.columnDef as CustomColumnDef<Product>)
                        .borderRight
                        ? "border-r-2 border-[#2d2d2d]"
                        : "border-r-0"
                    )}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row, rowIndex) => (
              <tr
                key={row.id}
                className={rowIndex % 2 === 0 ? "bg-white" : "bg-gray-100"}
              >
                {row.getVisibleCells().map((cell) => {
                  const colDef = cell.column
                    .columnDef as CustomColumnDef<Product>;
                  return (
                    <td
                      key={cell.id}
                      className={clsx(
                        "px-4 py-4 text-black",
                        colDef.borderLeft
                          ? "border-l-2 border-[#2d2d2d]"
                          : "border-l-0",
                        colDef.borderRight
                          ? "border-r-2 border-[#2d2d2d]"
                          : "border-r-0",
                        colDef.bgPrimary && colDef.bgSecondary
                          ? rowIndex % 2 === 0
                            ? colDef.bgPrimary
                            : colDef.bgSecondary
                          : ""
                      )}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        {data.length < total && (
          <div className="p-4 text-center">
            <button
              onClick={onLoadMore}
              className="px-4 py-2 bg-teal-600 text-white rounded hover:bg-teal-700"
            >
              Load More
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
