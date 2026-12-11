import { Container, Heading, Text } from "@chakra-ui/react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { BackLink } from "@/components/back-link";
import { PracticeResultView } from "./practice-result";

export const metadata: Metadata = {
  title: "연습 결과",
  robots: { index: false },
};

export default function PracticeResultPage({ params }: PageProps<"/practice/[id]/result">) {
  return (
    <Container as="main" maxW="3xl" py="12">
      <BackLink href="/practice">내 기록</BackLink>
      <Heading as="h1" size="2xl" mt="4">
        연습 결과
      </Heading>
      <Suspense fallback={<Text mt="6" color="fg.muted">불러오는 중...</Text>}>
        {params.then(({ id }) => (
          <PracticeResultView id={id} />
        ))}
      </Suspense>
    </Container>
  );
}
