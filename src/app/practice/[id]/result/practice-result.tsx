"use client";

import { Box, Button, DataList, HStack, Text } from "@chakra-ui/react";
import { useQuery } from "@tanstack/react-query";
import NextLink from "next/link";
import { formatElapsed, type PracticeResult } from "@/lib/practice";
import { practiceResultQuery } from "@/lib/queries";
import { formatDateTime, formatPrice, formatSeat } from "@/lib/schedule";

const HEADLINE: Record<PracticeResult["status"], string> = {
  SUCCESS: "예매에 성공했습니다",
  FAILED: "예매하지 못했습니다",
  SCHEDULED: "아직 오픈 전입니다",
  IN_PROGRESS: "아직 진행 중입니다",
};

export function PracticeResultView({ id }: { id: string }) {
  // 직전에 받아 둔 "진행 중" 상태가 잠깐 보이지 않도록, 새로 받은 결과만 그린다
  const { data, error, isFetchedAfterMount } = useQuery({ ...practiceResultQuery(id), refetchOnMount: "always" });

  if (!data || !isFetchedAfterMount) {
    return (
      <Text mt="6" color={error ? "fg.error" : "fg.muted"}>
        {error ? error.message : "불러오는 중..."}
      </Text>
    );
  }

  const { reserved } = data;
  const items = [
    ["공연", data.concertTitle],
    ...(reserved
      ? [
          ["좌석", formatSeat(reserved)],
          ["가격", formatPrice(reserved.price)],
          ["예매 순서", `${data.totalSeats.toLocaleString("ko-KR")}석 중 ${reserved.order}번째`],
        ]
      : []),
    ...(data.queue
      ? [["대기 순번", `${data.queue.rank.toLocaleString("ko-KR")}번째 (오픈 ${formatElapsed(data.queue.elapsedMs)} 뒤 줄 섬)`]]
      : []),
    ["경쟁한 봇", `${data.botCount.toLocaleString("ko-KR")}명`],
    ["오픈 시각", formatDateTime(data.ticketOpenAt)],
  ];

  return (
    <Box mt="6">
      <Box borderWidth="1px" rounded="lg" py="8" textAlign="center">
        <Text textStyle="lg" fontWeight="semibold" color={data.status === "SUCCESS" ? "fg.success" : undefined}>
          {HEADLINE[data.status]}
        </Text>
        {reserved && (
          <>
            <Text mt="2" textStyle="5xl" fontWeight="bold" fontVariantNumeric="tabular-nums">
              {formatElapsed(reserved.elapsedMs)}
            </Text>
            <Text textStyle="sm" color="fg.muted">
              오픈부터 예매까지 걸린 시간
            </Text>
          </>
        )}
        {data.status === "FAILED" && (
          <Text mt="2" textStyle="sm" color="fg.muted">
            {data.totalSeats.toLocaleString("ko-KR")}석이 모두 매진되었습니다.
          </Text>
        )}
      </Box>

      <DataList.Root orientation="horizontal" mt="6" size="sm">
        {items.map(([label, value]) => (
          <DataList.Item key={label}>
            <DataList.ItemLabel minW="20">{label}</DataList.ItemLabel>
            <DataList.ItemValue>{value}</DataList.ItemValue>
          </DataList.Item>
        ))}
      </DataList.Root>

      <HStack mt="8" gap="3">
        {data.status === "IN_PROGRESS" || data.status === "SCHEDULED" ? (
          <Button asChild>
            <NextLink href={`/practice/${id}`}>연습으로 돌아가기</NextLink>
          </Button>
        ) : (
          <Button asChild>
            <NextLink href={`/concerts/${data.concertId}`}>다시 연습하기</NextLink>
          </Button>
        )}
        <Button asChild variant="outline">
          <NextLink href="/practice">내 기록</NextLink>
        </Button>
      </HStack>
    </Box>
  );
}
