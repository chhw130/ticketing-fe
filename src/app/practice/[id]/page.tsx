import { Container, Heading, Text } from "@chakra-ui/react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { BackLink } from "@/components/back-link";
import { PracticeRoom } from "./practice-room";

export const metadata: Metadata = {
  title: "티켓팅 연습",
  robots: { index: false },
};

export default function PracticePage({ params }: PageProps<"/practice/[id]">) {
  return (
    <Container as="main" maxW="3xl" py="12">
      <BackLink href="/concerts">공연 목록</BackLink>
      <Heading as="h1" size="2xl" mt="4">
        티켓팅 연습
      </Heading>
      <Suspense fallback={<Text mt="6" color="fg.muted">불러오는 중...</Text>}>
        {params.then(({ id }) => (
          <PracticeRoom id={id} />
        ))}
      </Suspense>
    </Container>
  );
}
