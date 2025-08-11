import { Pencil, TrendingUp } from "lucide-react";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTrigger,
} from "../ui/dialog";
import { AddProductForm } from "../forms/AddProductForm";

const EditProduct = ({ rowData }) => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <div>
          <Pencil className="w-4 h-4 cursor-pointer" />
        </div>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[35vw] bg-black text-white">
        <AddProductForm data={rowData} formType="Edit"/>
        <DialogClose className="absolute right-4 top-4 text-white hover:text-gray-300" />
      </DialogContent>
    </Dialog>
  );
};

export default EditProduct;
