"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export function AppLoadingSplash() {
  const [showLoader, setShowLoader] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowLoader(false), 520);
    return () => window.clearTimeout(timer);
  }, []);

  if (!showLoader) return null;

  return (
    <div className="biryani-loader" aria-label="Loading Biryani Bites" role="status">
      <div>
        <Image src="/biryani-bites-mark.png" alt="" width={58} height={58} priority />
        <span />
      </div>
    </div>
  );
}
