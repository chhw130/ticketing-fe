"use client";

import { Badge, Box, Flex, Heading, Link, LinkBox, LinkOverlay, Stack, Text } from "@chakra-ui/react";
import { useQuery } from "@tanstack/react-query";
import NextLink from "next/link";
import { useEffect, useState } from "react";
import { LoadError } from "@/components/load-error";
import { upcomingPracticesQuery } from "@/lib/queries";
import { formatDateTime, formatRemaining } from "@/lib/schedule";

const DAY_MS = 24 * 60 * 60 * 1000;

export function UpcomingPractices() {
  const { data, dataUpdatedAt, isError, isFetching, refetch } = useQuery(upcomingPracticesQuery());

  if (!data && isError) {
    return <LoadError message="오픈 예정 목록을 불러오지 못했습니다." onRetry={refetch} retrying={isFetching} />;
  }
  // 공연 목록이 주인공인 페이지라, 예약한 연습이 없으면 아무것도 보여 주지 않는다
  if (!data || data.length === 0) return null;

  return (
    <Box as="section" mb="10">
      <Flex align="center" justify="space-between">
        <Heading as="h2" size="lg">
          오픈 예정
        </Heading>
        <Link asChild textStyle="sm" color="fg.muted">
          <NextLink href="/practice">내 기록 &rarr;</NextLink>
        </Link>
      </Flex>
      <Stack as="ul" mt="3" gap="0" borderWidth="1px" rounded="lg" separator={<Box borderTopWidth="1px" />}>
        {data.map((practice) => (
          <LinkBox as="li" key={practice.id} px="4" py="3" _hover={{ bg: "bg.muted" }}>
            <Flex align="center" justify="space-between" gap="4">
              <Box>
                <LinkOverlay asChild fontWeight="medium">
                  <NextLink href={`/practice/${practice.id}`}>{practice.concertTitle}</NextLink>
                </LinkOverlay>
                <Text mt="1" textStyle="sm" color="fg.muted">
                  {formatDateTime(practice.ticketOpenAt)} 오픈 · 봇 {practice.botCount.toLocaleString("ko-KR")}명
                </Text>
              </Box>
              <TimeUntilOpen openAtMs={dataUpdatedAt + practice.millisUntilOpen} />
            </Flex>
          </LinkBox>
        ))}
      </Stack>
    </Box>
  );
}

function TimeUntilOpen({ openAtMs }: { openAtMs: number }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(timer);
  }, []);

  const remaining = openAtMs - now;
  if (remaining <= 0) return <Badge colorPalette="green">예매 중</Badge>;
  return (
    <Text flexShrink="0" fontWeight="semibold" fontVariantNumeric="tabular-nums">
      {remaining >= DAY_MS ? `${Math.floor(remaining / DAY_MS)}일 뒤` : formatRemaining(remaining)}
    </Text>
  );
}
