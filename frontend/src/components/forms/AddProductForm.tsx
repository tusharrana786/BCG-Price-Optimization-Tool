import { useForm } from "react-hook-form";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { toast } from "sonner";
import { Textarea } from "../ui/textarea";
import { createProduct, updateProduct } from "../../redux/slices/productSlice";
import { useDispatch } from "react-redux";
import { useEffect } from "react";
import { CheckCircle } from "lucide-react";

type ProductFormData = {
  name: string;
  category: string;
  cost_price: number;
  selling_price: number;
  description?: string;
  stock_available: number;
  units_sold: number;
};

type AddProductFormProps = {
  data?: ProductFormData & { product_id: string };
  formType?: "Add" | "Edit" | "View";
  onSuccess?: () => void;
};

export function AddProductForm({ data, formType = "Edit", onSuccess }: AddProductFormProps) {
  const dispatch = useDispatch();
  console.log("form type", formType)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
  } = useForm<ProductFormData>({ mode: "onChange" });

  useEffect(() => {
    if (data) {
      setValue("name", data.name);
      setValue("category", data.category);
      setValue("cost_price", data.cost_price);
      setValue("selling_price", data.selling_price);
      setValue("description", data.description || "");
      setValue("stock_available", data.stock_available);
      setValue("units_sold", data.units_sold);
    } else {
      reset();
    }
  }, [data, reset, setValue]);

  const onSubmit = async (formData: ProductFormData) => {
    if (formType === "View") return; // Do nothing if view mode

    try {
      if (data && data.product_id) {
        await dispatch(updateProduct({ id: data.id, data: formData })).unwrap();
        toast.success("Product updated successfully!", {
          icon: <CheckCircle className="w-5 h-5 text-white" />,
          style: {
            backgroundColor: "#16a34a",
            color: "white",
            fontWeight: "600",
          },
        });
      } else {
        await dispatch(createProduct(formData)).unwrap();
        toast.success("Product added successfully!", {
          icon: <CheckCircle className="w-5 h-5 text-white" />,
          style: {
            backgroundColor: "#16a34a",
            color: "white",
            fontWeight: "600",
          },
        });
        reset();
      }
      if (onSuccess) onSuccess();
    } catch {
      toast("Failed to save product", {
        style: { backgroundColor: "#DC2626", color: "white" },
      });
    }
  };

  const disabled = formType === "View";

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6 text-white rounded-lg"
    >
      <div className="space-y-2">
        <Label htmlFor="name">Product Name :</Label>
        <Input
          id="name"
          placeholder="Enter Product Name"
          className="bg-black text-white border-slate-600"
          disabled={disabled}
          {...register("name", { required: "Product Name is required" })}
        />
        {errors.name && (
          <p className="text-sm text-red-500">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="category">Product Category :</Label>
        <Input
          id="category"
          placeholder="Enter Product Category"
          className="bg-black text-white border-slate-600"
          disabled={disabled}
          {...register("category", { required: "Product Category is required" })}
        />
        {errors.category && (
          <p className="text-sm text-red-500">{errors.category.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="cost_price">Cost Price :</Label>
          <Input
            id="cost_price"
            type="number"
            step="0.01"
            placeholder="xx,xxx,xxx"
            className="bg-black text-white border-slate-600"
            disabled={disabled}
            {...register("cost_price", { required: "Cost Price is required", valueAsNumber: true })}
          />
          {errors.cost_price && (
            <p className="text-sm text-red-500">{errors.cost_price.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="selling_price">Selling Price :</Label>
          <Input
            id="selling_price"
            type="number"
            step="0.01"
            placeholder="xx,xxx,xxx"
            className="bg-black text-white border-slate-600"
            disabled={disabled}
            {...register("selling_price", { required: "Selling Price is required", valueAsNumber: true })}
          />
          {errors.selling_price && (
            <p className="text-sm text-red-500">{errors.selling_price.message}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description :</Label>
        <Textarea
          id="description"
          placeholder="Enter Description"
          className="bg-black text-white border-slate-600"
          disabled={disabled}
          {...register("description")}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="stock_available">Available Stock :</Label>
          <Input
            id="stock_available"
            type="number"
            placeholder="xx,xxx,xxx"
            className="bg-black text-white border-slate-600"
            disabled={disabled}
            {...register("stock_available", { required: "Available Stock is required", valueAsNumber: true })}
          />
          {errors.stock_available && (
            <p className="text-sm text-red-500">{errors.stock_available.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="units_sold">Units Sold :</Label>
          <Input
            id="units_sold"
            type="number"
            placeholder="xx,xxx,xxx"
            className="bg-black text-white border-slate-600"
            disabled={disabled}
            {...register("units_sold", { required: "Units Sold is required", valueAsNumber: true })}
          />
          {errors.units_sold && (
            <p className="text-sm text-red-500">{errors.units_sold.message}</p>
          )}
        </div>
      </div>

      <div className="w-full h-px bg-gray-700 mt-2" />
      <div className="flex justify-end space-x-3">
        {!data && formType !== "View" && (
          <Button
            variant="outline"
            className="text-black"
            type="button"
            onClick={() => reset()}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        )}
        {formType !== "View" && (
          <Button type="submit" disabled={isSubmitting}>
            {data ? "Update" : "Add"}
          </Button>
        )}
      </div>
    </form>
  );
}
