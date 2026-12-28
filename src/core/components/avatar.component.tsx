"use client";

import { useState } from "react";
import Image from "next/image";
import { UserRound } from "lucide-react";
import { cn } from "@/core/utils/cn.util";

interface AvatarProps {
  src?: string | null;
  alt?: string;
  className: string;
}

export function Avatar({ src, alt = "", className }: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  return (
    <span className={cn("relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface text-muted-foreground", className)}>
      {src && src !== failedSrc ? (
        <Image src={src} alt={alt} width={96} height={96} unoptimized className="size-full object-cover" onError={() => setFailedSrc(src)} />
      ) : (
        <UserRound className="size-1/2" aria-hidden="true" />
      )}
    </span>
  );
}
