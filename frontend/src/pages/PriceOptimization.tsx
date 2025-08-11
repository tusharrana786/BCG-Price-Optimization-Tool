import React, { useEffect, useState } from "react";
import type { CustomColumnDef, Product } from "../types/ManageProducts";
import { useLocation, useNavigate } from "react-router-dom";
import ChartTable from "../components/table/chartTable";
import axiosClient from "../lib/axiosClient";

const PriceOptimization = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Local state for products data and pagination/filter state
  const [data, setData] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(30); // fixed limit for now
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Columns definition
  const columns: CustomColumnDef<Product>[] = [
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
      accessorKey: "description",
      header: "Description",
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
      accessorKey: "optimized_price",
      header: "Optimized Price",
      cell: (info) => (
        <div className="flex flex-row justify-between">
          <span>${info.row.original.selling_price.toFixed(2)}</span>
          <span className="text-teal-500">${info.getValue<number>().toFixed(2)}</span>
        </div>
      ),
      visible: true,
      borderLeft: true,
    },
  ];

  // Parse URL query params on mount or location change
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setPage(params.get("page") ? Number(params.get("page")) : 1);
    setSearch(params.get("search") || "");
    setCategory(params.get("category") || undefined);
  }, [location.search]);

  // Fetch products from API with filters and pagination
  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        page,
        limit,
        search,
        category,
      };
      // Clean undefined params from object
      Object.keys(params).forEach(
        (key) => params[key] === undefined && delete params[key]
      );

      const response = await axiosClient.get("/products/optimized-prize-list/", {
        params,
      });

      if (response.data.success) {
        // Append if page > 1, else replace
        setData((prev) =>
          page === 1
            ? response.data.data.products
            : [...prev, ...response.data.data.products]
        );
        setTotal(response.data.data.total);
      } else {
        setError(response.data.message || "Failed to fetch products");
      }
    } catch (err) {
      setError("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  // Fetch products whenever page, search, or category changes
  useEffect(() => {
    fetchProducts();
  }, [page, search, category]);

  // Update URL query params when filters or page changes
  const updateQueryParams = (newParams: {
    page?: number;
    search?: string;
    category?: string | undefined;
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

    navigate({ search: params.toString() }, { replace: true });
  };

  // Handle Load More button click to load next page
  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    updateQueryParams({ page: nextPage });
  };

  return (
    <>
      <ChartTable
        columns={columns}
        data={data}
        total={total}
        onLoadMore={handleLoadMore}
      />
    </>
  );
};

export default PriceOptimization;
