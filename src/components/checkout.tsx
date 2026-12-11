"use client";

import { Box, Button, HStack, Text } from "@chakra-ui/react";
import { formatPrice, formatSeat, type SeatHold } from "@/lib/schedule";
import { Countdown } from "./countdown";

export function Checkout({
  hold,
  expiresAtMs,
  showCountdown,
  confirming,
  releasing,
  errorMessage,
  onConfirm,
  onRelease,
}: {
  hold: SeatHold;
  expiresAtMs: number;
  showCountdown: boolean;
  confirming: boolean;
  releasing: boolean;
  errorMessage: string | null;
  onConfirm: () => void;
  onRelease: () => void;
}) {
  return (
    <Box mt="6" borderWidth="1px" rounded="lg" px="4" py="8" textAlign="center">
      <Text textStyle="sm" color="fg.muted">
        좌석을 잡았습니다. 시간 안에 예매를 확정하세요.
      </Text>
      {showCountdown && <Countdown openAtMs={expiresAtMs} />}
      <Text mt="4" textStyle="2xl" fontWeight="bold">
        {formatSeat(hold)}
      </Text>
      <Text mt="1">{formatPrice(hold.price)}</Text>
      <HStack mt="6" justify="center" gap="3">
        <Button variant="outline" disabled={confirming} loading={releasing} onClick={onRelease}>
          다시 고르기
        </Button>
        <Button disabled={releasing} loading={confirming} onClick={onConfirm}>
          예매 확정
        </Button>
      </HStack>
      {errorMessage && (
        <Text mt="3" textStyle="sm" color="fg.error" role="alert">
          {errorMessage}
        </Text>
      )}
    </Box>
  );
}
