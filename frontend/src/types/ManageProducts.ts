import {
  type ColumnDef,
} from "@tanstack/react-table";

export type Product = {
  name: string;
  category: string;
  cost_price: number;
  selling_price: number;
  description: string;
  stock_available: string;
  units_sold: number;
  demand_forecast: number;
};

export interface CustomColumnDef<T> extends ColumnDef<T> {
  borderLeft?: boolean;
  borderRight?: boolean;
  bgPrimary?: string;
  bgSecondary?: string;
}