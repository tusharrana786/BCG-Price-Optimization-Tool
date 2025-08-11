import { Boxes, ChartCandlestick } from "lucide-react";
import ProductCard from "../components/ui/ProductCard";
import { useNavigate } from "react-router";

const ServiceSelection = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center w-full">
      <div className="text-white flex flex-col items-center justify-center w-full my-20 font-bold max-w-[60vw]">
        <p className="text-4xl mb-10">
          BCG <span className="text-teal-400">X</span>
        </p>
        <div className="space-y-6 text-center">
          <p className="text-5xl">Price Optimization Tool</p>
          <p className="text-lg font-normal">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
            eiusmod tempor incididunt ut labore et dolore magna aliqua
          </p>
        </div>
        <div className="flex gap-10 mt-16">
          <ProductCard
            title="Create and Manage Product"
            description=" Lorem ipsum dolor sit amet, consectetur adipiscing 
            elit, sed do eiusmod tempor incididunt ut labore et 
            dolore magna aliqua."
            icon={Boxes}
            onClick={()=>{navigate("/manage-products")}}
          />
          <ProductCard
            title="Create and Manage Product"
            description=" Lorem ipsum dolor sit amet, consectetur adipiscing 
            elit, sed do eiusmod tempor incididunt ut labore et 
            dolore magna aliqua."
            icon={ChartCandlestick}
            onClick={()=>{navigate("/price-optimization")}}
          />
        </div>
      </div>
    </div>
  );
};

export default ServiceSelection;
