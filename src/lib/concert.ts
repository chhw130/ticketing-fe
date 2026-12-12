export type Genre =
  | "CONCERT"
  | "MUSICAL"
  | "THEATER"
  | "SPORTS"
  | "CLASSIC"
  | "KOREAN_MUSIC"
  | "DANCE"
  | "CIRCUS"
  | "MIXED";

export type ConcertStatus = "UPCOMING" | "ONGOING" | "ENDED";

// 백엔드 ConcertResponse(record)와 필드가 같아야 한다
export type Concert = {
  id: number;
  title: string;
  venue: string;
  genre: Genre;
  description: string | null;
  startDate: string; // "2026-12-20"
  endDate: string;
  status: ConcertStatus;
  area: string | null;
  posterUrl: string | null;
};

// 백엔드 PageResponse. page는 1부터 시작한다
export type Page<T> = {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

export const GENRE_LABEL: Record<Genre, string> = {
  CONCERT: "콘서트",
  MUSICAL: "뮤지컬",
  THEATER: "연극",
  SPORTS: "스포츠",
  CLASSIC: "클래식",
  KOREAN_MUSIC: "국악",
  DANCE: "무용",
  CIRCUS: "서커스/마술",
  MIXED: "복합",
};

export const STATUS_LABEL: Record<ConcertStatus, string> = {
  UPCOMING: "공연예정",
  ONGOING: "공연중",
  ENDED: "공연완료",
};

export const STATUS_COLOR: Record<ConcertStatus, string> = {
  UPCOMING: "blue",
  ONGOING: "green",
  ENDED: "gray",
};

export type ConcertSearch = {
  status?: ConcertStatus;
  keyword?: string;
  page: number;
};

// 주소창의 값은 사용자가 마음대로 바꿀 수 있으므로, 잘못된 값은 무시한다
export function parseConcertSearch(params: Record<string, string | string[] | undefined>): ConcertSearch {
  const { status, keyword, page } = params;
  const pageNumber = Number(page);
  return {
    status: typeof status === "string" && Object.hasOwn(STATUS_LABEL, status) ? (status as ConcertStatus) : undefined,
    keyword: typeof keyword === "string" && keyword.trim() ? keyword.trim().slice(0, 100) : undefined,
    page: Number.isInteger(pageNumber) && pageNumber >= 1 && pageNumber <= 100_000 ? pageNumber : 1,
  };
}

export function concertsHref({ status, keyword, page }: ConcertSearch): string {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (keyword) params.set("keyword", keyword);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/concerts?${query}` : "/concerts";
}
