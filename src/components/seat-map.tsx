"use client";

import { Alert, Box, Button, Flex, HStack, Link, Text } from "@chakra-ui/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError } from "@/lib/http";
import {
  holdKey,
  holdQuery,
  holdSeat,
  queueKey,
  releaseSeat,
  reserveSeat,
  scheduleKeys,
  sectionSeatsQuery,
  sectionsQuery,
} from "@/lib/queries";
import { formatDateTime, formatPrice, formatSeat, GRADE_COLOR, GRADE_ORDER, type Seat, type SeatHold } from "@/lib/schedule";
import { Checkout } from "./checkout";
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
  const { data: held, dataUpdatedAt: heldAt, error: heldError } = useQuery(holdQuery(scheduleId));
  const [checkingOut, setCheckingOut] = useState(false);

  const refreshSeats = () => queryClient.invalidateQueries({ queryKey: scheduleKeys.detail(scheduleId) });
  // 선점하거나 놓으면 입장 시간도 바뀐다
  const refreshAdmission = () => queryClient.invalidateQueries({ queryKey: queueKey(scheduleId) });

  const hold = useMutation({
    mutationFn: (seat: Seat) => holdSeat(seat.seatId),
    onSuccess: (seatHold) => {
      setCheckingOut(true);
      reservation.reset();
      queryClient.setQueryData(holdKey(scheduleId), seatHold);
      refreshAdmission();
    },
    // 실패하면 다른 사람이 먼저 잡은 경우일 수 있어 좌석을 다시 받는다
    onSettled: refreshSeats,
  });
  const release = useMutation({
    mutationFn: (seat: SeatHold) => releaseSeat(seat.seatId),
    onSuccess: () => {
      setCheckingOut(false);
      setPickedSeatId(null);
      queryClient.setQueryData(holdKey(scheduleId), null);
      refreshAdmission();
      refreshSeats();
    },
  });
  const reservation = useMutation({
    mutationFn: (seat: SeatHold) => reserveSeat(seat.seatId),
    onSuccess: () => {
      // 뒤로 가기로 끝난 연습에 돌아오지 않도록 replace로 이동한다
      if (resultHref) return router.replace(resultHref);
      setCheckingOut(false);
      setPickedSeatId(null);
      queryClient.setQueryData(holdKey(scheduleId), null);
      refreshSeats();
    },
    onError: () => queryClient.invalidateQueries({ queryKey: holdKey(scheduleId) }),
  });

  function resetMessages() {
    setCheckingOut(false);
    hold.reset();
    reservation.reset();
  }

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
  const lostBeforeHolding = pickedSeat !== null && selectedSeat === null && hold.isIdle;
  const holdExpired = checkingOut && held === null;

  // 자동 갱신이 한 번 실패해도 이미 받은 배치도는 유지한다
  if (!data || held === undefined) {
    const loadError = error ?? heldError;
    return (
      <Text mt="6" color={loadError ? "fg.error" : "fg.muted"}>
        {loadError ? loadError.message : "좌석을 불러오는 중..."}
      </Text>
    );
  }

  if (held) {
    return (
      <Checkout
        hold={held}
        expiresAtMs={heldAt + held.remainingMs}
        showCountdown={!resultHref} // 연습은 대기열 화면이 같은 시간을 보여 준다
        confirming={reservation.isPending || (reservation.isSuccess && resultHref !== undefined)}
        releasing={release.isPending}
        errorMessage={actionErrorMessage(reservation.error ?? release.error)}
        onConfirm={() => reservation.mutate(held)}
        onRelease={() => release.mutate(held)}
      />
    );
  }

  const errorMessage = holdExpired
    ? "좌석을 잡아 둔 시간이 끝났습니다. 다시 선택해 주세요."
    : actionErrorMessage(hold.error);

  const totalCount = data.sections.reduce((sum, s) => sum + s.totalCount, 0);

  return (
    <Box mt="6">
      <Box textStyle="sm">
        <Text fontWeight="medium">{formatDateTime(data.startAt)} 공연</Text>
        <Text color="fg.muted">
          잔여 {availableCount.toLocaleString("ko-KR")} / {totalCount.toLocaleString("ko-KR")}석
        </Text>
      </Box>

      {/* 오픈되는 순간 좌석 위치가 밀리지 않도록 상자는 항상 같은 높이로 둔다.
          연습은 대기열 화면이 남은 시간을 보여 주므로 매진됐을 때만 필요하다 */}
      {(!resultHref || availableCount === 0) && (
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
      )}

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
                resetMessages();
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
            disabled={!data.open || hold.isPending}
            selectedSeatId={selectedSeat?.seatId ?? null}
            onSelect={(seat) => {
              resetMessages();
              setPickedSeatId((prev) => (prev === seat.seatId ? null : seat.seatId));
            }}
          />
        )}
        <Legend />
      </Box>

      {/* 좌석이 많아도 스크롤 없이 바로 예매할 수 있도록 화면 아래에 고정한다 */}
      <Box position="sticky" bottom="0" zIndex="docked" mt="4" py="2" bg="bg">
        {reservation.isSuccess && (
          <Alert.Root status="success" mb="2" role="status">
            <Alert.Indicator />
            <Alert.Title>{formatSeat(reservation.variables)}을 예매했습니다.</Alert.Title>
          </Alert.Root>
        )}
        {resultHref && availableCount === 0 && !reservation.isSuccess && (
          <Button asChild mb="2" w="full">
            <NextLink href={resultHref}>결과 보기</NextLink>
          </Button>
        )}
        {errorMessage && (
          <Alert.Root status="error" mb="2" role="alert">
            <Alert.Indicator />
            <Alert.Title>{errorMessage}</Alert.Title>
          </Alert.Root>
        )}

        <Flex align="center" justify="space-between" borderWidth="1px" rounded="lg" px="4" py="3">
          {selectedSeat ? (
            <Text textStyle="sm">
              <b>{formatSeat(selectedSeat)}</b> · {formatPrice(selectedSeat.price)}
            </Text>
          ) : (
            <Text textStyle="sm" color={lostBeforeHolding ? "fg.error" : "fg.muted"} role="status">
              {lostBeforeHolding ? "방금 다른 사람이 선택한 좌석입니다. 다시 선택하세요." : "좌석을 선택하세요."}
            </Text>
          )}
          <Button
            size="sm"
            disabled={!selectedSeat}
            loading={hold.isPending}
            onClick={() => selectedSeat && hold.mutate(selectedSeat)}
          >
            좌석 선택 완료
          </Button>
        </Flex>
      </Box>

      <Link asChild mt="4" textStyle="sm" color="fg.muted">
        <NextLink href={`/concerts/${data.concertId}`}>&larr; 공연 상세로</NextLink>
      </Link>
    </Box>
  );
}

function actionErrorMessage(error: Error | null): string | null {
  if (!error) return null;
  if (error instanceof ApiError && error.code === "SEAT_ALREADY_HELD") {
    return "다른 사람이 먼저 선택한 좌석입니다. 다른 좌석을 선택해 주세요.";
  }
  if (error instanceof ApiError && error.code === "SEAT_HOLD_EXPIRED") {
    return "좌석을 잡아 둔 시간이 끝났습니다. 다시 선택해 주세요.";
  }
  if (error instanceof ApiError && error.code === "SEAT_ALREADY_RESERVED") {
    return "이미 예매된 좌석입니다. 다른 좌석을 선택해 주세요.";
  }
  if (error instanceof ApiError && error.code === "NOT_ADMITTED") {
    return "입장 시간이 끝났습니다. 다시 줄을 서 주세요.";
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
      <HStack as="li" gap="1.5">
        <Box w="3" h="3" rounded="xs" bg="gray.emphasized" />
        다른 사람이 선택 중
      </HStack>
    </HStack>
  );
}
