"use client";

import { chakra, Flex, Grid, Stack, Text } from "@chakra-ui/react";
import { formatPrice, formatSeat, GRADE_COLOR, GRADE_ORDER, type Seat } from "@/lib/schedule";

export function SeatGrid({
  seats,
  error,
  disabled,
  selectedSeatId,
  onSelect,
}: {
  seats: Seat[] | undefined;
  error: Error | null;
  disabled: boolean;
  selectedSeatId: number | null;
  onSelect: (seat: Seat) => void;
}) {
  if (!seats) {
    return (
      <Text py="10" textAlign="center" textStyle="sm" color={error ? "fg.error" : "fg.muted"}>
        {error ? error.message : "좌석을 불러오는 중..."}
      </Text>
    );
  }

  return (
    <Stack gap="3">
      {GRADE_ORDER.map((grade) => {
        const row = seats.filter((s) => s.grade === grade);
        if (row.length === 0) return null;
        return (
          <Flex key={grade} align="center" gap="3">
            <Text w="8" flexShrink="0" textStyle="xs" fontWeight="semibold" color="fg.muted">
              {grade}
            </Text>
            <Grid flex="1" templateColumns="repeat(10, 1fr)" gap="1.5">
              {row.map((seat) => (
                <SeatButton
                  key={seat.seatId}
                  seat={seat}
                  disabled={disabled || seat.status !== "AVAILABLE"}
                  selected={seat.seatId === selectedSeatId && seat.status === "AVAILABLE"}
                  onSelect={() => onSelect(seat)}
                />
              ))}
            </Grid>
          </Flex>
        );
      })}
    </Stack>
  );
}

function SeatButton({
  seat,
  disabled,
  selected,
  onSelect,
}: {
  seat: Seat;
  disabled: boolean;
  selected: boolean;
  onSelect: () => void;
}) {
  const sold = seat.status === "SOLD";
  const held = seat.status === "HELD";

  return (
    <chakra.button
      type="button"
      disabled={disabled}
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={`${formatSeat(seat)} ${sold ? "판매 완료" : held ? "다른 사람이 선택 중" : formatPrice(seat.price)}`}
      colorPalette={GRADE_COLOR[seat.grade]}
      h="8"
      rounded="sm"
      fontSize="10px"
      fontWeight="medium"
      transition="backgrounds"
      bg="colorPalette.solid"
      color="colorPalette.contrast"
      _hover={{ bg: "colorPalette.emphasized" }}
      _disabled={{
        cursor: "not-allowed",
        bg: held ? "gray.emphasized" : sold ? "gray.subtle" : "bg.muted",
        color: held ? "fg.muted" : "fg.subtle",
        textDecoration: sold ? "line-through" : undefined,
      }}
      _pressed={{ outline: "2px solid", outlineColor: "fg", outlineOffset: "2px", _hover: { bg: "colorPalette.solid" } }}
    >
      {seat.seatNumber}
    </chakra.button>
  );
}
