"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { queueKey } from "@/lib/queries";
import type { QueueStatus } from "@/lib/queue";

const RECONNECT_DELAY_MS = 2000;

/** 대기 순번을 SSE로 받아 queueStatusQuery 캐시에 넣는다. 대기 중인 화면에서만 쓴다. */
export function useQueueStream(scheduleId: string) {
  const queryClient = useQueryClient();
  const [soldOut, setSoldOut] = useState(false);
  const [disconnected, setDisconnected] = useState(false);

  useEffect(() => {
    let source: EventSource;
    let reconnectTimer: ReturnType<typeof setTimeout>;

    function connect() {
      source = new EventSource(`/api/schedules/${scheduleId}/queue/stream`);
      source.addEventListener("status", (event) => {
        setDisconnected(false);
        const status = JSON.parse(event.data) as QueueStatus;
        // 서버가 연결을 닫으면 EventSource가 다시 연결하므로 먼저 닫는다
        if (status.state !== "WAITING") source.close();
        queryClient.setQueryData(queueKey(scheduleId), status);
      });
      source.addEventListener("sold-out", () => {
        source.close();
        setSoldOut(true);
      });
      source.onerror = () => {
        setDisconnected(true);
        // 네트워크가 끊기면 알아서 다시 연결하지만, 서버가 오류로 응답하면 포기하므로 직접 다시 연결한다
        if (source.readyState === EventSource.CLOSED) {
          reconnectTimer = setTimeout(connect, RECONNECT_DELAY_MS);
        }
      };
    }

    connect();
    return () => {
      clearTimeout(reconnectTimer);
      source.close();
    };
  }, [queryClient, scheduleId]);

  return { soldOut, disconnected };
}
