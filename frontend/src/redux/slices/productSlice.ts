import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import axiosClient from "../../lib/axiosClient";
import type { Product } from "../../types/ManageProducts";

interface ProductsState {
  data: Product[];
  total: number;
  page: number;
  limit: number;
  search: string;
  category?: string;
  demandForecast: boolean;
  selectedRows: number[];
  loading: boolean;
  error?: string;
}

export const fetchProducts = createAsyncThunk<
  { products: Product[]; total: number },
  void,
  { state: { products: ProductsState } }
>("products/fetchProducts", async (_, thunkAPI) => {
  const state = thunkAPI.getState().products;

  const params = new URLSearchParams();
  params.append("page", state.page.toString());
  params.append("limit", state.limit.toString());
  if (state.category) params.append("category", state.category);
  if (state.search) params.append("search", state.search);

  const response = await axiosClient.get("/products/product-list/", {
    params,
  });

  if (!response.data.success) {
    throw new Error(response.data.message || "Failed to fetch products");
  }

  return {
    products: response.data.data.products,
    total: response.data.data.total,
  };
});

// Create a new product
export const createProduct = createAsyncThunk<Product, Partial<Product>>(
  "products/createProduct",
  async (productData, thunkAPI) => {
    const response = await axiosClient.post("/products/product/", productData);
    if (!response.data.success) {
      throw new Error(response.data.message || "Failed to create product");
    }
    return response.data.data;
  }
);

// Update an existing product (partial update)
export const updateProduct = createAsyncThunk<
  Product,
  { id: string; data: Partial<Product> }
>("products/updateProduct", async ({ id, data }, thunkAPI) => {
  const response = await axiosClient.patch(`/products/product/${id}/`, data);
  if (!response.data.success) {
    throw new Error(response.data.message || "Failed to update product");
  }
  return response.data.data;
});

// Delete a product
export const deleteProduct = createAsyncThunk<string, string>(
  "products/deleteProduct",
  async ({ id }, thunkAPI) => {
    const response = await axiosClient.delete(`/products/product/${id}/`);
    if (!response.data.success) {
      throw new Error(response.data.message || "Failed to delete product");
    }
    return id; // return deleted product id
  }
);

export const updateDemandForecast = createAsyncThunk(
  "products/updateDemandForecast",
  async ({ ids }: string[], { rejectWithValue }) => {
    try {
      const response = await axiosClient.post("/products/demand-forecast/", {
        ids: ids,
      });
      return response.data; // [{ product_id, name, demand_forecast }]
    } catch (err) {
      return rejectWithValue(err.response?.data || "Network Error");
    }
  }
);

const initialState: ProductsState = {
  data: [],
  total: 0,
  page: 1,
  limit: 30,
  search: "",
  category: undefined,
  demandForecast: true,
  selectedRows: [],
  loading: false,
  error: undefined,
};

const productSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    setPage(state, action: PayloadAction<number>) {
      state.page = action.payload;
    },
    setSearch(state, action: PayloadAction<string>) {
      state.search = action.payload;
    },
    setCategory(state, action: PayloadAction<string | undefined>) {
      state.category = action.payload;
    },
    setDemandForecast(state, action: PayloadAction<boolean>) {
      state.demandForecast = action.payload;
    },
    setSelectedRows(state, action: PayloadAction<number[]>) {
      state.selectedRows = action.payload;
    },
    resetSelectedRows(state) {
      state.selectedRows = [];
    },
    setLimit(state, action: PayloadAction<number>) {
      state.limit = action.payload;
    },
  },
  extraReducers(builder) {
    builder

      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = undefined;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;

        if (state.page === 1) {
          state.data = action.payload.products;
        } else {
          state.data = [...state.data, ...action.payload.products];
        }

        state.total = action.payload.total;
        state.selectedRows = [];
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })

      .addCase(createProduct.pending, (state) => {
        state.loading = true;
        state.error = undefined;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.loading = false;

        const product = {
          ...action.payload,
          cost_price: Number(action.payload.cost_price),
          selling_price: Number(action.payload.selling_price),
        };

        state.data = [product, ...state.data];
        state.total += 1;
        state.selectedRows = [];
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })

      .addCase(updateProduct.pending, (state) => {
        state.loading = true;
        state.error = undefined;
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.data.findIndex((p) => p.id === action.payload.id);
        const product = {
          ...action.payload,
          demand_forecast: Number(action.payload.demand_forecast),
        };
        if (index !== -1) {
          state.data[index] = product;
        }
        state.selectedRows = [];
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })

      .addCase(deleteProduct.pending, (state) => {
        state.loading = true;
        state.error = undefined;
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.loading = false;
        console.log("in delete", action.payload);
        state.data = state.data.filter((p) => p.id !== action.payload);
        state.total -= 1;
        state.selectedRows = [];
      })
      .addCase(deleteProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(updateDemandForecast.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateDemandForecast.fulfilled, (state, action) => {
        state.loading = false;
        const updatedProducts = action.payload?.data?.updated_products;

        updatedProducts.forEach((updatedProduct) => {
          const index = state.data.findIndex((p) => p.id === updatedProduct.id);
          if (index !== -1) {
            state.data[index] = {
              ...state.data[index],
              ...updatedProduct,
              demand_forecast: Number(updatedProduct.demand_forecast),
            };
          }
        });

        state.selectedRows = [];
      })
      .addCase(updateDemandForecast.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {
  setPage,
  setSearch,
  setCategory,
  setDemandForecast,
  setSelectedRows,
  resetSelectedRows,
  setLimit,
} = productSlice.actions;

export default productSlice.reducer;
