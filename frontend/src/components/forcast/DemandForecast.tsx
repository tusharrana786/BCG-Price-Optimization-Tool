import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { updateDemandForecast } from "../../redux/slices/productSlice";
import type { RootState } from "../../redux/store";
import ChartTable from "../table/chartTable";

export default function PriceDemandChart() {
  const dispatch = useDispatch();
  const { selectedRows, data, loading } = useSelector(
    (state: RootState) => state.products
  );

  // Filter products only with selected IDs
  const filteredData = data.filter((p) => selectedRows.includes(p.id));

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
      accessorKey: "cost_price",
      header: "Cost Price",
      cell: (info) => <>${info.getValue<number>().toFixed(1)}</>,
      borderLeft: true,
    },
    {
      accessorKey: "selling_price",
      header: "Selling Price",
      cell: (info) => <>${info.getValue<number>().toFixed(1)}</>,
      borderLeft: true,
    },
    {
      accessorKey: "stock_available",
      header: "Available Stock",
      borderLeft: true,
    },
    {
      accessorKey: "units_sold",
      header: "Units Sold",
      visible: true,
      borderLeft: true,
    },
    {
      accessorKey: "demand_forecast",
      header: "Calculated Demand Forecast",
      visible: true,
      borderLeft: true,
      bgPrimary: "bg-teal-300",
      bgSecondary: "bg-teal-400",
    },
  ];

  useEffect(() => {
    if (selectedRows.length > 0) {
      dispatch(updateDemandForecast({ ids: selectedRows }));
    }
  }, [dispatch]);

  if (loading) {
    return (
      <div className="text-white text-center p-4">
        Loading demand forecast...
      </div>
    );
  }

  if (!filteredData.length) {
    return (
      <div className="text-white text-center p-4">
        Select products to see demand forecast.
      </div>
    );
  }

  return (
    <div
      style={{
        backgroundColor: "#151515",
        padding: 20,
        borderRadius: 10,
        height: "500px", // fixed height for scroll container
        overflowY: "auto", // vertical scroll if needed
      }}
    >
      <ResponsiveContainer width="100%" height={400}>
        <LineChart
          data={filteredData}
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid stroke="#333" strokeDasharray="3 3" />
          <XAxis dataKey="name" stroke="#fff" />
          <YAxis
            yAxisId="left"
            stroke="#fff"
            label={{
              value: "Price",
              angle: -90,
              position: "insideLeft",
              fill: "#fff",
            }}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            stroke="#fff"
            label={{
              value: "Demand",
              angle: -90,
              position: "insideRight",
              fill: "#fff",
            }}
          />
          <Tooltip
            contentStyle={{ backgroundColor: "#1e1e1e", border: "none", color: "#fff" }}
          />
          <Legend iconType="circle" wrapperStyle={{ color: "#fff" }} />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="selling_price"
            stroke="#00bcd4"
            strokeWidth={2}
            dot={false}
            name="Selling Price"
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="demand_forecast"
            stroke="#9c27b0"
            strokeWidth={2}
            dot={false}
            name="Demand Forecast"
          />
        </LineChart>
      </ResponsiveContainer>

      <ChartTable
        data={filteredData}
        columns={columns}
        total={filteredData.length}
      />
    </div>
  );
}
