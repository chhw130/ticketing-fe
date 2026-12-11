"use client";

import { Alert, Box, Button, Flex, HStack, Link, Text } from "@chakra-ui/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError } from "@/lib/http";
import { reserveSeat, scheduleKeys, sectionSeatsQuery, sectionsQuery } from "@/lib/queries";
import { formatDateTime, formatPrice, formatSeat, GRADE_COLOR, GRADE_ORDER, type Seat } from "@/lib/schedule";
import { Countdown } from "./countdown";
import { SeatGrid } from "./seat-grid";
import { SectionPicker } from "./section-picker";

export function SeatMap({
  scheduleId,
  resultHref,
}: {
  scheduleId: string;
  resultHref?: string; // 연습이면 예매 후 이동할 결과 화면
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data, dataUpdatedAt, error } = useQuery(sectionsQuery(scheduleId));
  const [pickedSectionNo, setPickedSectionNo] = useState<number | null>(null);
  const [pickedSeatId, setPickedSeatId] = useState<number | null>(null);
  const reservation = useMutation({
    mutationFn: (seat: Seat) => reserveSeat(seat.seatId),
    // 뒤로 가기로 끝난 연습에 돌아오지 않도록 replace로 이동한다
    onSuccess: () => resultHref && router.replace(resultHref),
    // 실패해도 다른 사람이 먼저 예매한 경우일 수 있어 좌석을 다시 받는다
    onSettled: () => queryClient.invalidateQueries({ queryKey: scheduleKeys.detail(scheduleId) }),
  });

  const sectionNos = new Set(data?.sections.map((s) => s.sectionNo));
  const hasSections = sectionNos.size > 1;
  const sectionNo = hasSections ? pickedSectionNo : (data?.sections[0]?.sectionNo ?? null);

  const availableCount = data?.sections.reduce((sum, s) => sum + s.totalCount - s.soldCount, 0) ?? 0;

  const sectionSeats = useQuery({
    ...sectionSeatsQuery(scheduleId, sectionNo ?? 0),
    enabled: sectionNo !== null,
    refetchInterval: data?.open && availableCount > 0 ? 1000 : false,
  });
  const pickedSeat = sectionSeats.data?.seats.find((s) => s.seatId === pickedSeatId) ?? null;
  const selectedSeat = pickedSeat?.status === "AVAILABLE" ? pickedSeat : null;
  const lostBeforeReserving = pickedSeat?.status === "SOLD" && reservation.isIdle;

  // 자동 갱신이 한 번 실패해도 이미 받은 배치도는 유지한다
  if (!data) {
    return (
      <Text mt="6" color={error ? "fg.error" : "fg.muted"}>
        {error ? error.message : "좌석을 불러오는 중..."}
      </Text>
    );
  }

  const totalCount = data.sections.reduce((sum, s) => sum + s.totalCount, 0);

  return (
    <Box mt="6">
      <Box textStyle="sm">
        <Text fontWeight="medium">{formatDateTime(data.startAt)} 공연</Text>
        <Text color="fg.muted">
          잔여 {availableCount.toLocaleString("ko-KR")} / {totalCount.toLocaleString("ko-KR")}석
        </Text>
      </Box>

      {/* 오픈되는 순간 좌석 위치가 밀리지 않도록 상자는 항상 같은 높이로 둔다 */}
      <Box mt="4" borderWidth="1px" rounded="lg" py="4" textAlign="center">
        <Text textStyle="sm" color="fg.muted">
          {data.open ? "예매 상태" : "예매 오픈까지"}
        </Text>
        {data.open ? (
          <Text role="status" textStyle="4xl" fontWeight="bold">
            {availableCount > 0 ? "예매 중" : "매진"}
          </Text>
        ) : (
          <Countdown openAtMs={dataUpdatedAt + data.millisUntilOpen} />
        )}
        <Text textStyle="sm" color="fg.muted">
          {formatDateTime(data.ticketOpenAt)} 오픈
        </Text>
      </Box>

      <Box mt="6" borderWidth="1px" rounded="lg" p="4">
        <Box mb="4" rounded="sm" bg="gray.800" py="2" textAlign="center" textStyle="xs" letterSpacing="widest" color="white">
          STAGE
        </Box>
        {hasSections && (
          <Box mb="6">
            <SectionPicker
              sections={data.sections}
              selectedNo={sectionNo}
              onSelect={(no) => {
                setPickedSectionNo(no);
                setPickedSeatId(null);
                reservation.reset();
              }}
            />
          </Box>
        )}
        {sectionNo === null ? (
          <Text py="10" textAlign="center" textStyle="sm" color="fg.muted">
            구역을 선택하면 좌석이 나옵니다.
          </Text>
        ) : (
          <SeatGrid
            seats={sectionSeats.data?.seats}
            error={sectionSeats.error}
            disabled={!data.open || reservation.isPending}
            selectedSeatId={selectedSeat?.seatId ?? null}
            onSelect={(seat) => {
              reservation.reset();
              setPickedSeatId((prev) => (prev === seat.seatId ? null : seat.seatId));
            }}
          />
        )}
        <Legend />
      </Box>

      {reservation.isSuccess && (
        <Alert.Root status="success" mt="6" role="status">
          <Alert.Indicator />
          <Alert.Title>{formatSeat(reservation.variables)}을 예매했습니다.</Alert.Title>
        </Alert.Root>
      )}
      {resultHref && availableCount === 0 && !reservation.isSuccess && (
        <Button asChild mt="6" w="full">
          <NextLink href={resultHref}>결과 보기</NextLink>
        </Button>
      )}
      {reservation.isError && (
        <Alert.Root status="error" mt="6" role="alert">
          <Alert.Indicator />
          <Alert.Title>{reserveErrorMessage(reservation.error)}</Alert.Title>
        </Alert.Root>
      )}

      <Flex mt="6" align="center" justify="space-between" borderWidth="1px" rounded="lg" px="4" py="3">
        {selectedSeat ? (
          <Text textStyle="sm">
            <b>{formatSeat(selectedSeat)}</b> · {formatPrice(selectedSeat.price)}
          </Text>
        ) : (
          <Text textStyle="sm" color={lostBeforeReserving ? "fg.error" : "fg.muted"} role="status">
            {lostBeforeReserving ? "고른 좌석이 방금 팔렸습니다. 다시 선택하세요." : "좌석을 선택하세요."}
          </Text>
        )}
        <Button
          size="sm"
          disabled={!selectedSeat}
          loading={reservation.isPending}
          onClick={() => selectedSeat && reservation.mutate(selectedSeat)}
        >
          예매하기
        </Button>
      </Flex>

      <Link asChild mt="4" textStyle="sm" color="fg.muted">
        <NextLink href={`/concerts/${data.concertId}`}>&larr; 공연 상세로</NextLink>
      </Link>
    </Box>
  );
}

function reserveErrorMessage(error: Error) {
  if (error instanceof ApiError && error.code === "SEAT_ALREADY_RESERVED") {
    return "이미 예매된 좌석입니다. 다른 좌석을 선택해 주세요.";
  }
  if (error instanceof ApiError && error.code === "TICKET_NOT_OPEN") {
    return "아직 예매 오픈 전입니다.";
  }
  return "예매하지 못했습니다. 잠시 후 다시 시도해 주세요.";
}

function Legend() {
  return (
    <HStack as="ul" mt="6" wrap="wrap" gap="4" textStyle="xs" color="fg.muted">
      {GRADE_ORDER.map((grade) => (
        <HStack as="li" key={grade} gap="1.5">
          <Box w="3" h="3" rounded="xs" colorPalette={GRADE_COLOR[grade]} bg="colorPalette.solid" />
          {grade}
        </HStack>
      ))}
      <HStack as="li" gap="1.5">
        <Box w="3" h="3" rounded="xs" bg="gray.subtle" />
        판매 완료
      </HStack>
    </HStack>
  );
}
