"use client";

import { Text } from "@chakra-ui/react";
import { useQuery } from "@tanstack/react-query";
import { SeatMap } from "@/components/seat-map";
import { practiceResultQuery } from "@/lib/queries";

export function PracticeRoom({ id }: { id: string }) {
  const { data, error } = useQuery(practiceResultQuery(id));

  if (!data) {
    return (
      <Text mt="6" color={error ? "fg.error" : "fg.muted"}>
        {error ? error.message : "불러오는 중..."}
      </Text>
    );
  }
  return <SeatMap scheduleId={String(data.scheduleId)} resultHref={`/practice/${id}/result`} />;
}
