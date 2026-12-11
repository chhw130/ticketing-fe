import { Container, Heading, Text } from "@chakra-ui/react";
import type { Metadata } from "next";
import { BackLink } from "@/components/back-link";
import { PracticeForm } from "@/components/practice-form";

export const metadata: Metadata = {
  title: "티켓팅 시뮬레이션",
  description: "봇 수천 명과 티켓팅을 연습해 보세요.",
};

export default function PracticeNewPage() {
  return (
    <Container as="main" maxW="3xl" py="12">
      <BackLink href="/concerts">공연 목록</BackLink>
      <Heading as="h1" size="2xl" mt="4">
        티켓팅 시뮬레이션
      </Heading>
      <Text mt="1" textStyle="sm" color="fg.muted">
        공연 하나가 무작위로 정해지고, 빈 좌석 2,000석을 두고 봇과 경쟁합니다.
      </Text>
      <PracticeForm />
    </Container>
  );
}
