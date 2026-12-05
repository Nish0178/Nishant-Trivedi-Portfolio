/**
 * Health API Client
 * Probes Spring Boot /api/health status.
 */

import { getApiUrl } from "./url";

export interface HealthStatus {
  status: "UP" | "DOWN" | "UNKNOWN";
  service?: string;
  timestamp?: string;
}

export async function checkBackendHealth(): Promise<HealthStatus> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);

    const res = await fetch(getApiUrl("/api/health"), {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      return {
        status: data.status === "UP" ? "UP" : "DOWN",
        service: data.service,
        timestamp: data.timestamp,
      };
    }
    return { status: "DOWN" };
  } catch {
    return { status: "DOWN" };
  }
}
