import {
  type ColumnDef,
} from "@tanstack/react-table";
import { Eye, Pencil, Trash } from "lucide-react";

interface CustomColumnDef<T> extends ColumnDef<T> {
  borderLeft?: boolean;
  borderRight?: boolean;
  bgPrimary?: string;
  bgSecondary?: string;
}

const manageProductColumns: CustomColumnDef<any>[] = [
    {
      id: "select",
      header: () => {
        const allSelected =
          data.length > 0 && selectedRows.size === data.length;
        return (
          <input
            type="checkbox"
            className="accent-teal-600"
            checked={allSelected}
            onChange={(e) => {
              if (e.target.checked) {
                // Select all visible rows
                setSelectedRows(new Set(data.map((_, idx) => idx)));
              } else {
                // Deselect all
                setSelectedRows(new Set());
              }
            }}
          />
        );
      },
      cell: ({ row }) => {
        const isSelected = selectedRows.has(row.index);
        return (
          <input
            type="checkbox"
            className="accent-teal-600"
            checked={isSelected}
            onChange={(e) => {
              setSelectedRows((prev) => {
                const newSet = new Set(prev);
                if (e.target.checked) {
                  newSet.add(row.index);
                } else {
                  newSet.delete(row.index);
                }
                return newSet;
              });
            }}
          />
        );
      },
    },
    {
      accessorKey: "productName",
      header: "Product Name",
      borderLeft: true,
    },
    {
      accessorKey: "productCategory",
      header: "Product Category",
    },
    {
      accessorKey: "costPrice",
      header: "Cost Price",
      cell: (info) => `$ ${info.getValue<number>().toFixed(1)}`,
    },
    {
      accessorKey: "sellingPrice",
      header: "Selling Price",
      cell: (info) => `$ ${info.getValue<number>().toFixed(1)}`,
    },
    {
      accessorKey: "description",
      header: "Description",
    },
    {
      accessorKey: "availableStock",
      header: "Available Stock",
    },
    {
      accessorKey: "unitsSold",
      header: "Units Sold",
    },
    {
      id: "actions",
      header: "Action",
      cell: () => (
        <div className="flex gap-2">
          <Eye className="w-4 h-4 cursor-pointer" />
          <Pencil className="w-4 h-4 cursor-pointer" />
          <Trash className="w-4 h-4 cursor-pointer text-red-500" />
        </div>
      ),
    },
  ];