import { Container, Heading } from "@chakra-ui/react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ConcertList } from "./concert-list";
import { UpcomingPractices } from "./upcoming-practices";

export const metadata: Metadata = {
  title: "공연 목록",
  description: "예매 가능한 공연을 확인하고 티켓팅을 연습해 보세요.",
};

export default function ConcertsPage() {
  return (
    <Container as="main" maxW="3xl" py="12">
      <UpcomingPractices />
      {/* useSearchParams를 쓰는 컴포넌트는 Suspense로 감싸야 페이지를 정적으로 빌드할 수 있다 */}
      <Suspense
        fallback={
          <Heading as="h1" size="2xl">
            공연 목록
          </Heading>
        }
      >
        <ConcertList />
      </Suspense>
    </Container>
  );
}
