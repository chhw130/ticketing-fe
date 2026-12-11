import { Badge, Box, Container, Flex, Heading, HStack, LinkBox, LinkOverlay, Stack, Text } from "@chakra-ui/react";
import type { Metadata } from "next";
import NextLink from "next/link";
import { ConcertPoster } from "@/components/concert-poster";
import { getConcerts } from "@/lib/api";
import { GENRE_LABEL, parseConcertSearch, STATUS_COLOR, STATUS_LABEL } from "@/lib/concert";
import { ConcertFilter } from "./concert-filter";
import { ConcertPagination } from "./concert-pagination";
import { UpcomingPractices } from "./upcoming-practices";

// 요청에 no-store를 주는 방법은 axios가 Next.js의 내부 신호를 네트워크 에러로 바꿔 빌드가 실패해서 쓰지 않는다
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "공연 목록",
  description: "예매 가능한 공연을 확인하고 티켓팅을 연습해 보세요.",
};

export default async function ConcertsPage({ searchParams }: PageProps<"/concerts">) {
  const search = parseConcertSearch(await searchParams);
  const concerts = await getConcerts(search);


  return (
    <Container as="main" maxW="3xl" py="12">
      <UpcomingPractices />
      <Flex align="baseline" justify="space-between" mb="4">
        <Heading as="h1" size="2xl">
          공연 목록
        </Heading>
        <Text textStyle="sm" color="fg.muted">
          {concerts.totalElements.toLocaleString("ko-KR")}건
        </Text>
      </Flex>
      <ConcertFilter {...search} />

      {concerts.content.length === 0 ? (
        <Text py="16" textAlign="center" color="fg.muted">
          조건에 맞는 공연이 없습니다.
        </Text>
      ) : (
        <Stack as="ul" mt="6" gap="3">
          {concerts.content.map((concert) => (
            // LinkBox + LinkOverlay: 카드 전체를 클릭 가능하게 하면서 <a>는 제목 하나만 둔다
            <LinkBox
              as="li"
              key={concert.id}
              display="flex"
              gap="4"
              borderWidth="1px"
              rounded="lg"
              p="4"
              transition="background"
              _hover={{ bg: "bg.muted" }}
            >
              <ConcertPoster url={concert.posterUrl} width={72} />
              <Box minW="0">
                <HStack gap="1">
                  <Badge colorPalette={STATUS_COLOR[concert.status]}>{STATUS_LABEL[concert.status]}</Badge>
                  <Badge variant="subtle">{GENRE_LABEL[concert.genre]}</Badge>
                </HStack>
                <Heading as="h2" size="md" mt="1" lineClamp="2">
                  <LinkOverlay asChild>
                    <NextLink href={`/concerts/${concert.id}`}>{concert.title}</NextLink>
                  </LinkOverlay>
                </Heading>
                <Text textStyle="sm" color="fg.muted">
                  {[concert.area, concert.venue].filter(Boolean).join(" ")}
                </Text>
                <Text textStyle="sm" color="fg.muted">
                  {concert.startDate} ~ {concert.endDate}
                </Text>
              </Box>
            </LinkBox>
          ))}
        </Stack>
      )}
      <ConcertPagination search={search} totalPages={concerts.totalPages} />
    </Container>
  );
}
