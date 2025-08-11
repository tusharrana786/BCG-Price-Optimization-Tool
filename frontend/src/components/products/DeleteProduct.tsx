import { useDispatch } from "react-redux";
import { deleteProduct } from "../../redux/slices/productSlice";
import { toast } from "sonner";
import { CheckCircle, Trash } from "lucide-react";

const DeleteProduct = ({ rowData }) => {
  const dispatch = useDispatch();

  const handleDelete = async () => {
    try {
    console.log("id is ", rowData.id)
      await dispatch(deleteProduct({ id: rowData.id })).unwrap();
      toast.success("Product deleted successfully!", {
        icon: <CheckCircle className="w-5 h-5 text-white" />,
        style: {
          backgroundColor: "#16a34a",
          color: "white",
          fontWeight: "600",
        },
      });
    } catch {
      toast.error("Failed to delete product", {
        style: { backgroundColor: "#DC2626", color: "white" },
      });
    }
  };

  return (
    <div onClick={handleDelete}>
      <Trash className="w-4 h-4 cursor-pointer text-red-500" />
    </div>
  );
};

export default DeleteProduct;
