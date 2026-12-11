"use client";

import { Box, Button, Flex, Heading, Input, Link, NativeSelect, SegmentGroup, Text } from "@chakra-ui/react";
import { useMutation } from "@tanstack/react-query";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError } from "@/lib/http";
import { BOT_COUNTS, DEFAULT_BOT_COUNT } from "@/lib/practice";
import { startPractice } from "@/lib/queries";
import { formatDateTime, type Schedule } from "@/lib/schedule";

export function PracticeStart({ schedules }: { schedules: Schedule[] }) {
  const router = useRouter();
  const [scheduleId, setScheduleId] = useState(schedules[0].id);
  const [botCount, setBotCount] = useState(DEFAULT_BOT_COUNT);
  const [openAt, setOpenAt] = useState<string | null>(null); // null이면 30초 뒤
  const practice = useMutation({
    mutationFn: startPractice,
    onSuccess: (round) => router.push(`/practice/${round.id}`),
  });
  // 이동이 끝날 때까지 다시 눌러 연습이 두 번 만들어지지 않게 한다
  const starting = practice.isPending || practice.isSuccess;

  return (
    <Box as="section" mt="10">
      <Flex align="center" justify="space-between">
        <Heading as="h2" size="lg">
          봇과 연습하기
        </Heading>
        <Link asChild textStyle="sm" color="fg.muted">
          <NextLink href="/practice">내 기록 &rarr;</NextLink>
        </Link>
      </Flex>
      <Text mt="1" textStyle="sm" color="fg.muted">
        빈 좌석 2,000석으로 새로 시작합니다. 예매가 열릴 시각을 정하고, 그 전에 티켓팅 페이지로 들어오세요.
      </Text>
      <Flex mt="3" wrap="wrap" align="center" gap="3" borderWidth="1px" rounded="lg" p="4">
        <NativeSelect.Root size="sm" w="auto" disabled={starting}>
          <NativeSelect.Field
            aria-label="연습할 회차"
            value={scheduleId}
            onChange={(e) => setScheduleId(Number(e.currentTarget.value))}
          >
            {schedules.map((schedule) => (
              <option key={schedule.id} value={schedule.id}>
                {formatDateTime(schedule.startAt)}
              </option>
            ))}
          </NativeSelect.Field>
          <NativeSelect.Indicator />
        </NativeSelect.Root>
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
        <Button size="sm" ms="auto" disabled={openAt === ""} loading={starting} onClick={() => practice.mutate({ scheduleId, botCount, openAt })}>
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
    </Box>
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
