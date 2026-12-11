import { Container, Heading } from "@chakra-ui/react";
import type { Metadata } from "next";
import { BackLink } from "@/components/back-link";
import { PracticeHistory } from "./practice-history";

export const metadata: Metadata = {
  title: "내 기록",
  robots: { index: false },
};

export default function PracticeHistoryPage() {
  return (
    <Container as="main" maxW="3xl" py="12">
      <BackLink href="/concerts">공연 목록</BackLink>
      <Heading as="h1" size="2xl" mt="4">
        내 기록
      </Heading>
      <PracticeHistory />
    </Container>
  );
}
