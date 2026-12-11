"use client";

import { Box, Button, Text } from "@chakra-ui/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import NextLink from "next/link";
import { type ReactNode, useState } from "react";
import { Countdown } from "@/components/countdown";
import { enterQueue, queueKey, queueStatusQuery, sectionsQuery } from "@/lib/queries";
import { formatDateTime } from "@/lib/schedule";
import { useQueueStream } from "./use-queue-stream";

/** 대기열을 통과한 동안에만 children을 보여 준다. */
export function QueueGate({
  scheduleId,
  resultHref,
  children,
}: {
  scheduleId: string;
  resultHref: string;
  children: ReactNode;
}) {
  const queryClient = useQueryClient();
  const { data: queue, dataUpdatedAt, error } = useQuery(queueStatusQuery(scheduleId));
  const [entered, setEntered] = useState(false);
  const enter = useMutation({
    mutationFn: () => enterQueue(scheduleId),
    onSuccess: (status) => {
      setEntered(true);
      queryClient.setQueryData(queueKey(scheduleId), status);
    },
  });

  if (!queue) {
    return (
      <Text mt="6" color={error ? "fg.error" : "fg.muted"}>
        {error ? error.message : "불러오는 중..."}
      </Text>
    );
  }

  if (queue.state === "ADMITTED") {
    return (
      <>
        <Box mt="6" rounded="lg" bg="bg.muted" py="3" textAlign="center">
          <Text textStyle="sm" color="fg.muted">
            입장했습니다. 남은 예매 시간
          </Text>
          <Countdown openAtMs={dataUpdatedAt + queue.remainingMs} />
        </Box>
        {children}
      </>
    );
  }

  if (queue.state === "WAITING") {
    return (
      <WaitingCard
        scheduleId={scheduleId}
        position={queue.position}
        waitingCount={queue.waitingCount}
        resultHref={resultHref}
      />
    );
  }

  return (
    <EntryCard
      scheduleId={scheduleId}
      expired={entered}
      entering={enter.isPending}
      error={enter.error}
      onEnter={() => enter.mutate()}
    />
  );
}

function WaitingCard({
  scheduleId,
  position,
  waitingCount,
  resultHref,
}: {
  scheduleId: string;
  position: number;
  waitingCount: number;
  resultHref: string;
}) {
  const { soldOut, disconnected } = useQueueStream(scheduleId);

  if (soldOut) {
    return (
      <Box mt="6" borderWidth="1px" rounded="lg" px="4" py="10" textAlign="center">
        <Text role="status" textStyle="4xl" fontWeight="bold">
          매진
        </Text>
        <Text mt="2" textStyle="sm" color="fg.muted">
          {position.toLocaleString("ko-KR")}번째로 기다리는 동안 모든 좌석이 팔렸습니다.
        </Text>
        <Button asChild mt="6" size="lg" w="full" maxW="xs">
          <NextLink href={resultHref}>결과 보기</NextLink>
        </Button>
      </Box>
    );
  }

  return (
    <Box mt="6" borderWidth="1px" rounded="lg" py="10" textAlign="center">
      <Text textStyle="sm" color="fg.muted">
        나의 대기 순번
      </Text>
      <Text mt="1" textStyle="6xl" fontWeight="bold" fontVariantNumeric="tabular-nums">
        {position.toLocaleString("ko-KR")}
      </Text>
      <Text mt="1" fontVariantNumeric="tabular-nums">
        {waitingCount.toLocaleString("ko-KR")}명 중 {position.toLocaleString("ko-KR")}번째
      </Text>
      <Text mt="6" textStyle="sm" color={disconnected ? "fg.error" : "fg.muted"} role="status">
        {disconnected
          ? "연결이 끊겨 다시 연결하고 있습니다. 순번은 유지됩니다."
          : "차례가 되면 좌석 선택으로 자동으로 넘어갑니다."}
      </Text>
    </Box>
  );
}

function EntryCard({
  scheduleId,
  expired,
  entering,
  error,
  onEnter,
}: {
  scheduleId: string;
  expired: boolean;
  entering: boolean;
  error: Error | null;
  onEnter: () => void;
}) {
  const { data, dataUpdatedAt, error: loadError } = useQuery(sectionsQuery(scheduleId));

  if (!data) {
    return (
      <Text mt="6" color={loadError ? "fg.error" : "fg.muted"}>
        {loadError ? loadError.message : "불러오는 중..."}
      </Text>
    );
  }

  return (
    <Box mt="6" borderWidth="1px" rounded="lg" px="4" py="10" textAlign="center">
      <Text textStyle="sm" color="fg.muted">
        {data.open ? "예매 상태" : "예매 오픈까지"}
      </Text>
      {data.open ? (
        <Text role="status" textStyle="4xl" fontWeight="bold">
          예매 중
        </Text>
      ) : (
        <Countdown openAtMs={dataUpdatedAt + data.millisUntilOpen} />
      )}
      <Text textStyle="sm" color="fg.muted">
        {formatDateTime(data.ticketOpenAt)} 오픈
      </Text>
      <Button mt="6" size="lg" w="full" maxW="xs" disabled={!data.open} loading={entering} onClick={onEnter}>
        예매하기
      </Button>
      <Text mt="3" textStyle="sm" color={error || expired ? "fg.error" : "fg.muted"} role="status">
        {error
          ? error.message
          : expired
            ? "입장 시간이 끝났습니다. 다시 줄을 서 주세요."
            : "오픈하면 버튼이 켜집니다. 누른 순서대로 줄을 섭니다."}
      </Text>
    </Box>
  );
}
