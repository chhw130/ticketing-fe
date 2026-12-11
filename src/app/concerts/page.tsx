import { Container } from "@chakra-ui/react";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import type { Metadata } from "next";
import { parseConcertSearch } from "@/lib/concert";
import { concertsQuery } from "@/lib/queries";
import { ConcertList } from "./concert-list";
import { UpcomingPractices } from "./upcoming-practices";

// 요청에 no-store를 주는 방법은 axios가 Next.js의 내부 신호를 네트워크 에러로 바꿔 빌드가 실패해서 쓰지 않는다
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "공연 목록",
  description: "예매 가능한 공연을 확인하고 티켓팅을 연습해 보세요.",
};

// 첫 화면만 서버에서 채우고(SEO), 이후 필터와 페이지 이동은 ConcertList가 브라우저에서 조회한다
export default async function ConcertsPage({ searchParams }: PageProps<"/concerts">) {
  const queryClient = new QueryClient();
  // prefetchQuery는 실패해도 던지지 않는다. 그때는 ConcertList가 다시 조회하고 오류를 표시한다
  await queryClient.prefetchQuery(concertsQuery(parseConcertSearch(await searchParams)));

  return (
    <Container as="main" maxW="3xl" py="12">
      <UpcomingPractices />
      <HydrationBoundary state={dehydrate(queryClient)}>
        <ConcertList />
      </HydrationBoundary>
    </Container>
  );
}
