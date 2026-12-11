"use client";

import { Box, Button, Text } from "@chakra-ui/react";
import { useQuery } from "@tanstack/react-query";
import NextLink from "next/link";
import { SeatMap } from "@/components/seat-map";
import { practiceResultQuery } from "@/lib/queries";
import { QueueGate } from "./queue-gate";

export function PracticeRoom({ id }: { id: string }) {
  const { data, error } = useQuery(practiceResultQuery(id));

  if (!data) {
    return (
      <Text mt="6" color={error ? "fg.error" : "fg.muted"}>
        {error ? error.message : "불러오는 중..."}
      </Text>
    );
  }

  const resultHref = `/practice/${id}/result`;
  if (data.status === "SUCCESS" || data.status === "FAILED") {
    return (
      <Box mt="6" borderWidth="1px" rounded="lg" py="10" textAlign="center">
        <Text>이미 끝난 연습입니다.</Text>
        <Button asChild mt="4">
          <NextLink href={resultHref}>결과 보기</NextLink>
        </Button>
      </Box>
    );
  }

  const scheduleId = String(data.scheduleId);
  return (
    <QueueGate scheduleId={scheduleId} resultHref={resultHref}>
      <SeatMap scheduleId={scheduleId} resultHref={resultHref} />
    </QueueGate>
  );
}
