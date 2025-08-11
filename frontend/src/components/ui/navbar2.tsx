import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import {
  Search,
  Filter,
  Plus,
  TrendingUp,
  User,
  ChevronsLeft,
} from "lucide-react";
import { Button } from "./button";
import { Switch } from "./switch";
import { Input } from "./input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";
import { Avatar, AvatarFallback, AvatarImage } from "./avatar";

import { AddProductForm } from "../forms/AddProductForm";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTrigger,
} from "../ui/dialog";
import ProductChart from "../forcast/DemandForecast";
import { useSelector } from "react-redux";
import type { RootState } from "../../redux/store";
import UserMenu from "../profile/UserMenu";
import axiosClient from "../../lib/axiosClient";

const Navbar2 = () => {
  const [demandForecast, setDemandForecast] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [category, setCategory] = React.useState<string | undefined>(undefined);
  const [categories, setCategories] = useState<string[]>([]); // fetched categories
  const { selectedRows } = useSelector((state: RootState) => state.products);

  const location = useLocation();
  const navigate = useNavigate();

  // Fetch categories from API
  useEffect(() => {
  async function fetchCategories() {
    try {
      const res = await axiosClient.get("/products/categories/");
      if (res.data.success && Array.isArray(res.data.data)) {
        setCategories(res.data.data.map((c: string) => c.toLowerCase()));
      } else {
        setCategories([]);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
      setCategories([]);
    }
  }
  fetchCategories();
}, []);


  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const dfParam = params.get("showDemandForecast");
    const searchParam = params.get("search");
    const categoryParam = params.get("category");

    setDemandForecast(dfParam === "true");
    setSearch(searchParam || "");
    setCategory(categoryParam || undefined);
  }, [location.search]);

  useEffect(() => {
    const params = new URLSearchParams();

    if (demandForecast) {
      params.set("showDemandForecast", "true");
    }

    if (search.trim() !== "") {
      params.set("search", search.trim());
    }

    if (category && category !== "none") {
      params.set("category", category);
    }

    const newSearch = params.toString();

    // Compare with current location.search *without* the '?' prefix
    if (newSearch !== location.search.replace(/^\?/, "")) {
      navigate(
        {
          pathname: location.pathname,
          search: newSearch,
        },
        { replace: true }
      );
    }
  }, [demandForecast, search, category, location.pathname, navigate]);

  return (
    <nav className="bg-black">
      <div className="flex items-center justify-between p-4">
        <h1 className="text-teal-400 font-semibold text-lg">
          Price Optimization Tool
        </h1>
        <UserMenu />
      </div>

      <div className="flex items-center justify-between w-full bg-black px-3 py-2 border-t border-gray-800">
        <div className="flex gap-4">
          <button
            className="flex items-center text-white hover:text-teal-400 transition"
            onClick={() => {
              navigate("/services");
            }}
          >
            <ChevronsLeft className="w-4 h-4 text-teal-400" />
            <span className="ml-1">Back</span>
          </button>
          <div className="w-px h-5 bg-gray-700" />
          <span className="text-white font-medium">
            {location.pathname.includes("manage-products")
              ? "Create and Manage Product"
              : "Price OPtimization"}
          </span>
        </div>

        <div className="flex items-center space-x-3">
          <div className="flex justify-between items-center gap-10">
            <div className="flex items-center space-x-2">
              <Switch
                checked={demandForecast}
                onCheckedChange={setDemandForecast}
                className="data-[state=checked]:bg-teal-500"
              />
              <span
                className={`text-sm ${
                  demandForecast ? "text-teal-400" : "text-gray-400"
                }`}
              >
                With Demand Forecast
              </span>
            </div>
            <div className="w-px h-5 bg-gray-700" />
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search"
              className="pl-10 bg-gray-800 border-gray-700 text-white placeholder-gray-400 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 w-48"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-10">
            <span className="text-gray-400 text-sm">Category :</span>
            <Select
              value={category}
              onValueChange={(value) =>
                setCategory(value === "none" ? undefined : value)
              }
              defaultValue={undefined}
            >
              <SelectTrigger className="w-32 bg-gray-800 border-gray-700 text-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700 max-h-48 overflow-auto">
                <SelectItem
                  value="none"
                  className="text-white hover:bg-gray-700"
                >
                  None
                </SelectItem>

                {categories.length === 0 && (
                  <SelectItem value="loading" disabled className="text-gray-500">
                    Loading...
                  </SelectItem>
                )}

                {categories.map((cat) => (
                  <SelectItem
                    key={cat}
                    value={cat}
                    className="text-white hover:bg-gray-700 capitalize"
                  >
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            variant="outline"
            size="sm"
            className="border border-teal-500 text-white bg-transparent hover:bg-teal-500 hover:text-black rounded-md transition"
          >
            <Filter className="w-4 h-4 mr-1 text-white" fill="white" />
            Filter
          </Button>
          <div className="w-px h-5 bg-gray-700" />
        </div>

        {location.pathname.includes("manage-products") && (
          <div className="flex items-center space-x-3">
            <Dialog>
              <DialogTrigger asChild>
                <Button
                  size="sm"
                  className="bg-teal-500 hover:bg-teal-600 text-black"
                >
                  <Plus className="w-4 h-4 mr-1 bg-black text-white rounded-full" />
                  Add New Products
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[35vw] bg-black text-white">
                <DialogHeader>
                  <h2 className="text-lg font-semibold text-teal-400">
                    Add New Products
                  </h2>
                  <div className="w-full h-px bg-gray-700 mb-2" />
                </DialogHeader>

                <DialogClose className="absolute right-4 top-4 text-white hover:text-gray-300" />

                <AddProductForm />
              </DialogContent>
            </Dialog>

            <Dialog>
              <DialogTrigger asChild>
                <Button
                  size="sm"
                  className="bg-teal-500 hover:bg-teal-600 text-black"
                  disabled={selectedRows.length === 0}
                >
                  <TrendingUp className="w-4 h-4 mr-1" />
                  Demand Forecast
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[80vw] bg-black text-white">
                <DialogHeader>
                  <h2 className="text-lg font-semibold text-white">
                    Demand Forecast
                  </h2>
                  <div className="w-full h-px bg-gray-700 mb-2" />
                </DialogHeader>

                <DialogClose className="absolute right-4 top-4 text-white hover:text-gray-300" />

                <ProductChart />
              </DialogContent>
            </Dialog>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar2;
