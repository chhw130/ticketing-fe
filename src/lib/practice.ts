import type { SeatGrade } from "./schedule";

// 백엔드 PracticeRoundResponse
export type PracticeRound = {
  id: number;
  scheduleId: number;
  ticketOpenAt: string;
  botCount: number;
};

// 백엔드 UpcomingPracticeResponse (GET /api/practice-rounds/upcoming)
export type UpcomingPractice = Omit<PracticeRound, "scheduleId"> & {
  concertTitle: string;
  millisUntilOpen: number;
};

// 백엔드 PracticeResultResponse
export type PracticeResult = PracticeRound & {
  concertId: number;
  concertTitle: string;
  status: "SCHEDULED" | "IN_PROGRESS" | "SUCCESS" | "FAILED";
  totalSeats: number;
  queue: { rank: number; elapsedMs: number } | null; // 줄을 섰을 때만 있다
  reserved: {
    grade: SeatGrade;
    sectionNo: number;
    seatNumber: number;
    price: number;
    elapsedMs: number;
    order: number;
  } | null;
};

export const BOT_COUNTS = [1000, 5000, 10000];
export const DEFAULT_BOT_COUNT = 5000;

export const RESULT_LABEL: Record<PracticeResult["status"], string> = {
  SCHEDULED: "오픈 예정",
  IN_PROGRESS: "진행 중",
  SUCCESS: "성공",
  FAILED: "실패",
};

export const RESULT_COLOR: Record<PracticeResult["status"], string> = {
  SCHEDULED: "blue",
  IN_PROGRESS: "gray",
  SUCCESS: "green",
  FAILED: "red",
};

// 결과가 나온 연습은 결과 화면으로, 아니면 티켓팅 화면으로 보낸다
export function practiceHref({ id, status }: Pick<PracticeResult, "id" | "status">): string {
  return status === "SUCCESS" || status === "FAILED" ? `/practice/${id}/result` : `/practice/${id}`;
}

// 1240 → "1.24초"
export function formatElapsed(ms: number): string {
  return `${(ms / 1000).toFixed(2)}초`;
}
