"use client";

import { Text } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { formatRemaining } from "@/lib/schedule";

export function Countdown({ openAtMs }: { openAtMs: number }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(timer);
  }, []);

  return (
    <Text role="timer" textStyle="4xl" fontWeight="bold" fontVariantNumeric="tabular-nums">
      {formatRemaining(Math.max(0, openAtMs - now))}
    </Text>
  );
}
