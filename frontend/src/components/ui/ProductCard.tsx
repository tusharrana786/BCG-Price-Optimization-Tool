import React from 'react';
import { ArrowRight, type LucideIcon } from 'lucide-react';
import { Card, CardContent } from './card';
import { cn } from '../../lib/utils';

interface ProductCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  onClick?: () => void;
  className?: string;
  iconClassName?: string;
}

const ProductCard: React.FC<ProductCardProps> = ({
  icon: Icon,
  title,
  description,
  onClick,
  className,
  iconClassName
}) => {
  return (
    <Card
      className={cn(
        "group cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1 bg-white border border-gray-200 rounded-2xl overflow-hidden min-h-[520px]",
        className
      )}
      onClick={onClick}
    >
      <CardContent className="p-8 h-full flex flex-col">
        {/* Top-left icon (small top area) */}
        <div className={cn("flex items-start", iconClassName)}>
          <Icon className="w-12 h-12 text-black" strokeWidth={1.5} />
        </div>

        <div className="flex-1" />

        <div className="mb-16">
          <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2 leading-tight">
            {title}
          </h3>

          <p className="text-gray-600 text-base leading-relaxed">
            {description}
          </p>
        </div>

        <div className="mt-3">
          <ArrowRight
            className="w-9 h-9 text-black group-hover:translate-x-1 transition-transform"
            strokeWidth={2}
          />
        </div>
      </CardContent>
    </Card>
  );
};

export default ProductCard;
