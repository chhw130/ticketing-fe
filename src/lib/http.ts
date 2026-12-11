import axios, { type AxiosError, type AxiosRequestConfig, type AxiosResponse } from "axios";

// 백엔드 ApiResult(record)와 같은 모양. 성공 응답은 모두 이 형태로 감싸서 온다
type ApiResult<T> = { message: string; data: T };

// 백엔드 공통 에러 응답 (ErrorResponse record)
type ErrorResponse = { code: string; message: string };

// 화면에서 다루기 쉽게 에러 모양을 하나로 통일한다.
// status가 0이면 서버에 아예 닿지 못한 경우(서버 꺼짐, 네트워크 끊김)
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// 서버(서버 컴포넌트)에서는 Spring 주소로 직접, 브라우저에서는 같은 출처의 /api/** 로 보낸다.
// 브라우저 요청은 next.config의 rewrites가 Spring으로 넘겨주므로 CORS가 필요 없다
const baseURL =
  typeof window === "undefined" ? (process.env.API_BASE_URL ?? "http://localhost:8080") : "";

export const http = axios.create({
  baseURL,
  timeout: 5000,
  // Next.js가 fetch를 기준으로 동작하는 기능(렌더 중 같은 요청 합치기 등)을 그대로 누리기 위해서다
  adapter: "fetch",
});

// 응답에서 ApiResult 껍데기를 벗겨 T만 돌려주고, 실패하면 ApiError로 바꿔 던진다
async function unwrap<T>(request: Promise<AxiosResponse<ApiResult<T>>>): Promise<T> {
  try {
    const res = await request;
    if (res.status === 204) return undefined as T;
    return res.data.data; // 앞의 data는 axios의 응답 본문, 뒤의 data는 ApiResult의 data
  } catch (e) {
    throw axios.isAxiosError<ErrorResponse>(e) ? toApiError(e) : e;
  }
}

function toApiError(error: AxiosError<ErrorResponse>): ApiError {
  if (error.response) {
    const { status, data } = error.response;
    return new ApiError(status, data?.code ?? "UNKNOWN", data?.message ?? `요청 실패 (${status})`);
  }
  return new ApiError(0, "NETWORK_ERROR", "서버에 연결할 수 없습니다.");
}

export function get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  return unwrap(http.get<ApiResult<T>>(url, config));
}

export function del(url: string): Promise<void> {
  return unwrap(http.delete<ApiResult<void>>(url));
}

export function post<T>(url: string, body?: unknown): Promise<T> {
  return unwrap(http.post<ApiResult<T>>(url, body));
}
