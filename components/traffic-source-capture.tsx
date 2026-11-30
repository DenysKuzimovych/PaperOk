"use client";

import { useEffect } from "react";
import { captureTrafficSource } from "lib/traffic-source";

/**
 * Records where the visitor came from (gclid / utm_*) on first load.
 * Renders nothing; the value is attached to the order at checkout.
 */
export function TrafficSourceCapture() {
  useEffect(() => {
    captureTrafficSource();
  }, []);

  return null;
}
