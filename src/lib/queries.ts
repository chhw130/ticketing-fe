import { queryOptions } from "@tanstack/react-query";
import { get, post } from "./http";
import type { PracticeResult, PracticeRound } from "./practice";
import type { ScheduleSections, SectionSeats } from "./schedule";

// TanStack Query 조회 정의 모음 (클라이언트 컴포넌트용).
// queryOptions로 key와 함수를 한 곳에 묶어 두면, useQuery·invalidateQueries 등 어디서든 같은 key를 쓰게 된다.
// key는 배열이라 앞부분만 맞춰도 묶어서 무효화할 수 있다: ["schedules", id] → 그 회차의 모든 데이터

export const scheduleKeys = {
  all: ["schedules"] as const,
  detail: (scheduleId: string) => [...scheduleKeys.all, scheduleId] as const,
  sections: (scheduleId: string) => [...scheduleKeys.detail(scheduleId), "sections"] as const,
  seats: (scheduleId: string, sectionNo: number) =>
    [...scheduleKeys.detail(scheduleId), "seats", sectionNo] as const,
};

export function sectionsQuery(scheduleId: string) {
  return queryOptions({
    queryKey: scheduleKeys.sections(scheduleId),
    queryFn: ({ signal }) =>
      get<ScheduleSections>(`/api/schedules/${scheduleId}/sections`, {
        signal,
        fetchOptions: { cache: "no-store" },
      }),
    refetchInterval: ({ state }) => nextSectionsRefetch(state.data),
  });
}

// 오픈 전에는 오픈 시각에 맞춰, 오픈 후에는 매진될 때까지 1초마다 다시 받는다
function nextSectionsRefetch(data: ScheduleSections | undefined): number | false {
  if (!data) return false;
  // setTimeout은 약 24.8일을 넘으면 즉시 실행되므로 상한을 둔다. 중간에 다시 받으면서 남은 시간도 보정된다
  if (!data.open) return Math.min(Math.max(data.millisUntilOpen, 100), 60_000);
  return data.sections.some((s) => s.soldCount < s.totalCount) ? 1000 : false;
}

export function sectionSeatsQuery(scheduleId: string, sectionNo: number) {
  return queryOptions({
    queryKey: scheduleKeys.seats(scheduleId, sectionNo),
    queryFn: ({ signal }) =>
      get<SectionSeats>(`/api/schedules/${scheduleId}/sections/${sectionNo}/seats`, {
        signal,
        fetchOptions: { cache: "no-store" },
      }),
  });
}

// 예매 id를 돌려준다
export function reserveSeat(seatId: number) {
  return post<number>(`/api/seats/${seatId}/reservations`);
}

export function startPractice(params: { scheduleId: number; botCount: number; openAt: string | null }) {
  return post<PracticeRound>("/api/practice-rounds", params);
}

export const practiceKeys = {
  all: ["practice-rounds"] as const,
  detail: (id: string) => [...practiceKeys.all, id] as const,
};

export function practiceResultsQuery() {
  return queryOptions({
    queryKey: practiceKeys.all,
    queryFn: ({ signal }) => get<PracticeResult[]>("/api/practice-rounds", { signal }),
  });
}

export function practiceResultQuery(id: string) {
  return queryOptions({
    queryKey: practiceKeys.detail(id),
    queryFn: ({ signal }) => get<PracticeResult>(`/api/practice-rounds/${id}`, { signal }),
  });
}
