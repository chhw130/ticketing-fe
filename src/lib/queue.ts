// 백엔드 QueueStatusResponse (GET·POST /api/schedules/{id}/queue)
export type QueueStatus =
  | { state: "NOT_ENTERED" }
  | { state: "WAITING"; position: number; waitingCount: number }
  | { state: "ADMITTED"; remainingMs: number };
