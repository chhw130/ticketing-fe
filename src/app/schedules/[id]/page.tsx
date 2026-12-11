import { Container, Heading, Text } from "@chakra-ui/react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { BackLink } from "@/components/back-link";
import { SeatMap } from "@/components/seat-map";

// 티켓팅 화면은 SEO가 필요 없다 (CLAUDE.md: 티켓팅 화면은 CSR)
export const metadata: Metadata = {
  title: "좌석 선택",
  robots: { index: false },
};

// 좌석 상태는 몇 초 만에 바뀌는 실시간 데이터라 화면에서 바로 다시 조회할 수 있어야 하기 때문이다
export default function SchedulePage({ params }: PageProps<"/schedules/[id]">) {
  return (
    <Container as="main" maxW="3xl" py="12">
      <BackLink href="/concerts">공연 목록</BackLink>
      <Heading as="h1" size="2xl" mt="4">
        좌석 선택
      </Heading>
      <Suspense fallback={<Text mt="6" color="fg.muted">불러오는 중...</Text>}>
        {params.then(({ id }) => (
          <SeatMap scheduleId={id} />
        ))}
      </Suspense>
    </Container>
  );
}
