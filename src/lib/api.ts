import type { Concert, ConcertSearch, Page } from "./concert";
import { ApiError, get } from "./http";
import type { Schedule } from "./schedule";

// 서버 컴포넌트 전용 조회 함수 (SEO가 필요한 공연 목록/상세).

export async function getConcerts(search: ConcertSearch): Promise<Page<Concert>> {
  return get<Page<Concert>>("/api/concerts", { params: search });
}

export async function getConcert(id: string): Promise<Concert | null> {
  return notFoundAs(get<Concert>(`/api/concerts/${id}`), null);
}

// 공연의 회차 목록 (공연 상세 페이지에서 서버 컴포넌트가 부른다)
export async function getSchedules(concertId: string): Promise<Schedule[]> {
  return notFoundAs(get<Schedule[]>(`/api/concerts/${concertId}/schedules`), []);
}

// axios는 404도 에러로 던진다. 404일 때만 기본값으로 바꾸고, 나머지 에러는 그대로 던진다
async function notFoundAs<T, F>(request: Promise<T>, fallback: F): Promise<T | F> {
  try {
    return await request;
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return fallback;
    throw e;
  }
}
