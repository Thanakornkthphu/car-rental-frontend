import Image from "next/image";
import { cn } from "@/core/utils/cn.util";
import type { CardBrand } from "./card-brand.util";

interface CardBrandIconProps {
  brand: CardBrand;
  className?: string;
}

export function CardBrandIcon({ brand, className }: CardBrandIconProps) {
  return (
    <span className={cn("inline-flex h-5 w-8 shrink-0 items-center justify-center", className)}>
      <Image src={brand.image} alt={brand.name} width={brand.width} height={brand.height} className="block shrink-0" />
    </span>
  );
}
