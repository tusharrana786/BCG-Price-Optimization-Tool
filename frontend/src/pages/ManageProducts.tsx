import React, { useEffect, useState } from "react";
import ProductTable from "../components/table/ProductTable";
import type { CustomColumnDef, Product } from "../types/ManageProducts";
import { useLocation, useNavigate } from "react-router-dom"; // for navigation and reading URL
import axios from "axios";
import axiosClient from "../lib/axiosClient";
import { Eye, Pencil, Trash } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "../redux/store";
import {
  fetchProducts,
  setPage,
  setSearch,
  setCategory,
  setDemandForecast,
} from "../redux/slices/productSlice";
import EditProduct from "../components/products/EditProduct";
import ViewProduct from "../components/products/ViewProduct";
import DeleteProduct from "../components/products/DeleteProduct";

const ManageProducts = () => {
  const dispatch = useDispatch<AppDispatch>();
  const location = useLocation();
  const navigate = useNavigate();

  const {
    data,
    total,
    page,
    limit,
    search,
    category,
    demandForecast,
    selectedRows,
    loading,
    error,
  } = useSelector((state: RootState) => state.products);

  const columns: CustomColumnDef<Product>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <input
          type="checkbox"
          {...{
            checked: table.getIsAllPageRowsSelected(),
            indeterminate: table.getIsSomePageRowsSelected(),
            onChange: table.getToggleAllPageRowsSelectedHandler(),
            className: "accent-teal-600",
          }}
        />
      ),
      cell: ({ row }) => (
        <input
          type="checkbox"
          {...{
            checked: row.getIsSelected(),
            disabled: !row.getCanSelect(),
            onChange: row.getToggleSelectedHandler(),
            className: "accent-teal-600",
          }}
        />
      ),
    },
    {
      accessorKey: "name",
      header: "Product Name",
      borderLeft: true,
      visible: true,
    },
    {
      accessorKey: "category",
      header: "Product Category",
      borderLeft: true,
      visible: true,
    },
    {
      accessorKey: "cost_price",
      header: "Cost Price",
      cell: (info) => <>${info.getValue<number>().toFixed(1)}</>,
      borderLeft: true,
    },
    {
      accessorKey: "selling_price",
      header: "Selling Price",
      cell: (info) => <>${info.getValue<number>().toFixed(1)}</>,
    },
    {
      accessorKey: "description",
      header: "Description",
      borderLeft: true,
      visible: true,
    },
    {
      accessorKey: "stock_available",
      header: "Available Stock",
      borderLeft: true,
      visible: true,
    },
    {
      accessorKey: "units_sold",
      header: "Units Sold",
      visible: true,
      borderLeft: true,
    },
    {
      id: "actions",
      header: "Action",
      cell: ({row}) => (
        <div className="flex gap-2">
          <ViewProduct rowData={row.original}/>
          <EditProduct rowData={row.original}/>
          <DeleteProduct rowData={row.original}/>
        </div>
      ),
      borderLeft: true,
    },
  ];

  const [visibleColumns, setVisibleColumns] = useState(columns);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const dfParam = params.get("showDemandForecast");
    const searchParam = params.get("search");
    const categoryParam = params.get("category");
    const pageParam = params.get("page");

    dispatch(setDemandForecast(dfParam === "true"));
    dispatch(setSearch(searchParam || ""));
    dispatch(setCategory(categoryParam || undefined));
    dispatch(setPage(pageParam ? Number(pageParam) : 1));
  }, [location.search, dispatch]);

  // When page, search, category or limit or demandForecast changes, fetch products
  useEffect(() => {
    dispatch(fetchProducts());
  }, [page, limit, category, search, demandForecast, dispatch]);

  // Manage demand_forecast column insertion/removal
  useEffect(() => {
    const demandColumn: CustomColumnDef<Product> = {
      accessorKey: "demand_forecast",
      header: "Calculated Demand Forecast",
      cell: (info) => (
        <span className="text-teal-500">{info.getValue<number>() || "-"}</span>
      ),
      visible: true,
    };

    setVisibleColumns((prevColumns) => {
      const hasDemandColumn = prevColumns.some(
        (col) => col.accessorKey === "demand_forecast"
      );

      if (demandForecast && !hasDemandColumn) {
        const unitsSoldIndex = prevColumns.findIndex(
          (col) => col.accessorKey === "units_sold"
        );
        const newColumns = [...prevColumns];
        newColumns.splice(unitsSoldIndex + 1, 0, demandColumn);
        return newColumns;
      } else if (!demandForecast && hasDemandColumn) {
        return prevColumns.filter(
          (col) => col.accessorKey !== "demand_forecast"
        );
      }
      return prevColumns;
    });
  }, [demandForecast]);


  const updateQueryParams = (newParams: {
    page?: number;
    search?: string;
    category?: string | undefined;
    showDemandForecast?: boolean;
  }) => {
    const params = new URLSearchParams(location.search);

    if (newParams.page !== undefined)
      params.set("page", newParams.page.toString());
    if (newParams.search !== undefined) params.set("search", newParams.search);
    if (newParams.category !== undefined) {
      if (newParams.category) {
        params.set("category", newParams.category);
      } else {
        params.delete("category");
      }
    }
    if (newParams.showDemandForecast !== undefined) {
      params.set("showDemandForecast", newParams.showDemandForecast.toString());
    }

    navigate({ search: params.toString() }, { replace: true });
  };

  const handleLoadMore = () => {
    const nextPage = page + 1;
    dispatch(setPage(nextPage));
    updateQueryParams({ page: nextPage });
  };

  console.log(selectedRows)

  return (
    <>
      {/* You can add UI for search, category filters, and toggling demandForecast here */}
      <ProductTable
        columns={visibleColumns}
        data={data}
        total={total}
        onLoadMore={handleLoadMore}
      />
    </>
  );
};

export default ManageProducts;
