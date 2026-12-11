"use client";

import { Button, Flex, Input, SegmentGroup, Text } from "@chakra-ui/react";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError } from "@/lib/http";
import { BOT_COUNTS, DEFAULT_BOT_COUNT } from "@/lib/practice";
import { startPractice } from "@/lib/queries";

// concertId가 없으면 서버가 공연을 무작위로 정한다
export function PracticeForm({ concertId }: { concertId?: number }) {
  const router = useRouter();
  const [botCount, setBotCount] = useState(DEFAULT_BOT_COUNT);
  const [openAt, setOpenAt] = useState<string | null>(null); // null이면 30초 뒤
  const practice = useMutation({
    mutationFn: startPractice,
    onSuccess: (round) => router.push(`/practice/${round.id}`),
  });
  // 이동이 끝날 때까지 다시 눌러 연습이 두 번 만들어지지 않게 한다
  const starting = practice.isPending || practice.isSuccess;

  return (
    <>
      <Flex mt="3" wrap="wrap" align="center" gap="3" borderWidth="1px" rounded="lg" p="4">
        <SegmentGroup.Root
          size="sm"
          aria-label="봇 수"
          value={String(botCount)}
          onValueChange={({ value }) => setBotCount(Number(value))}
          disabled={starting}
        >
          <SegmentGroup.Indicator />
          <SegmentGroup.Items items={BOT_COUNTS.map((n) => ({ value: String(n), label: `봇 ${n.toLocaleString("ko-KR")}명` }))} />
        </SegmentGroup.Root>
        <SegmentGroup.Root
          size="sm"
          aria-label="오픈 시각"
          value={openAt === null ? "soon" : "custom"}
          onValueChange={({ value }) => setOpenAt(value === "custom" ? toDateTimeInput(Date.now() + 5 * 60_000) : null)}
          disabled={starting}
        >
          <SegmentGroup.Indicator />
          <SegmentGroup.Items
            items={[
              { value: "soon", label: "30초 뒤" },
              { value: "custom", label: "시각 지정" },
            ]}
          />
        </SegmentGroup.Root>
        {openAt !== null && (
          <Input
            type="datetime-local"
            size="sm"
            w="auto"
            aria-label="예매 오픈 시각"
            value={openAt}
            onChange={(e) => setOpenAt(e.target.value)}
            disabled={starting}
          />
        )}
        <Button
          size="sm"
          ms="auto"
          disabled={openAt === ""}
          loading={starting}
          onClick={() => practice.mutate({ concertId, botCount, openAt })}
        >
          {openAt === null ? "연습 시작" : "예약하기"}
        </Button>
      </Flex>
      {practice.isError && (
        <Text mt="2" textStyle="sm" color="fg.error" role="alert">
          {practice.error instanceof ApiError && practice.error.code === "INVALID_INPUT"
            ? "지금보다 뒤의 시각을 골라 주세요."
            : practice.error.message}
        </Text>
      )}
    </>
  );
}

// datetime-local 입력값 형식 "2026-12-20T19:00" (브라우저 현지 시각)
function toDateTimeInput(ms: number): string {
  const date = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
}
