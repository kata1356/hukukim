"use client";

import { useEffect } from "react";
import { kaynagiYakala } from "@/lib/kayitKaynagi";

// Her sayfada çalışır; reklam etiketi (UTM) varsa saklar, görünür bir şey çizmez.
export default function KaynakYakala() {
  useEffect(() => {
    kaynagiYakala();
  }, []);
  return null;
}
