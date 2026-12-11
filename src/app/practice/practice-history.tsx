"use client";

import { Badge, Box, Flex, HStack, LinkBox, LinkOverlay, Stack, Text } from "@chakra-ui/react";
import { useQuery } from "@tanstack/react-query";
import NextLink from "next/link";
import { formatElapsed, practiceHref, RESULT_COLOR, RESULT_LABEL } from "@/lib/practice";
import { practiceResultsQuery } from "@/lib/queries";
import { formatDateTime, formatSeat } from "@/lib/schedule";

export function PracticeHistory() {
  const { data, error } = useQuery(practiceResultsQuery());

  if (!data) {
    return (
      <Text mt="6" color={error ? "fg.error" : "fg.muted"}>
        {error ? error.message : "불러오는 중..."}
      </Text>
    );
  }
  if (data.length === 0) {
    return (
      <Text mt="6" color="fg.muted">
        아직 연습 기록이 없습니다. 공연 상세에서 연습을 시작해 보세요.
      </Text>
    );
  }

  return (
    <Stack as="ul" mt="6" gap="0" borderWidth="1px" rounded="lg" separator={<Box borderTopWidth="1px" />}>
      {data.map((result) => (
        <LinkBox as="li" key={result.id} px="4" py="3" _hover={{ bg: "bg.muted" }}>
          <Flex align="center" justify="space-between" gap="4">
            <Box>
              <HStack>
                <Badge colorPalette={RESULT_COLOR[result.status]}>{RESULT_LABEL[result.status]}</Badge>
                <LinkOverlay asChild fontWeight="medium">
                  <NextLink href={practiceHref(result)}>{result.concertTitle}</NextLink>
                </LinkOverlay>
              </HStack>
              <Text mt="1" textStyle="sm" color="fg.muted">
                {formatDateTime(result.ticketOpenAt)} · 봇 {result.botCount.toLocaleString("ko-KR")}명
              </Text>
            </Box>
            {result.reserved && (
              <Box textAlign="end">
                <Text fontWeight="semibold" fontVariantNumeric="tabular-nums">
                  {formatElapsed(result.reserved.elapsedMs)}
                </Text>
                <Text textStyle="sm" color="fg.muted">
                  {formatSeat(result.reserved)}
                </Text>
              </Box>
            )}
          </Flex>
        </LinkBox>
      ))}
    </Stack>
  );
}
