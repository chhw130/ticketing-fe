import {
  Badge,
  Box,
  Container,
  DataList,
  Flex,
  Heading,
  HStack,
  Link,
  LinkBox,
  LinkOverlay,
  Stack,
  Text,
} from "@chakra-ui/react";
import type { Metadata } from "next";
import NextLink from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackLink } from "@/components/back-link";
import { ConcertPoster } from "@/components/concert-poster";
import { ServerLoadError } from "@/components/load-error";
import { PracticeForm } from "@/components/practice-form";
import { getConcert, getSchedules, toResult } from "@/lib/api";
import { GENRE_LABEL, STATUS_COLOR, STATUS_LABEL } from "@/lib/concert";
import { formatDateTime } from "@/lib/schedule";

export const dynamic = "force-dynamic";

// 공연마다 검색 결과에 노출될 title/description을 만든다 (SEO)
export async function generateMetadata({ params }: PageProps<"/concerts/[id]">): Promise<Metadata> {
  const { id } = await params;
  const { data: concert, error } = await toResult(getConcert(id));

  if (error) return { title: "공연 상세" };
  if (!concert) {
    return { title: "공연을 찾을 수 없습니다" };
  }

  const description = `${concert.venue} · ${concert.startDate} ~ ${concert.endDate}`;
  return {
    title: concert.title,
    description,
    openGraph: { title: concert.title, description },
  };
}

// params를 Suspense 안에서 꺼내면 데이터를 기다리는 동안 껍데기와 "불러오는 중"을 먼저 보낼 수 있다
export default function ConcertDetailPage({ params }: PageProps<"/concerts/[id]">) {
  return (
    <Container as="main" maxW="3xl" py="12">
      <BackLink href="/concerts">공연 목록</BackLink>
      <Suspense fallback={<Text mt="6" color="fg.muted">불러오는 중...</Text>}>
        {params.then(({ id }) => (
          <ConcertDetail id={id} />
        ))}
      </Suspense>
    </Container>
  );
}

async function ConcertDetail({ id }: { id: string }) {
  const { data: concert, error } = await toResult(getConcert(id));
  if (error) return <ServerLoadError message="공연 정보를 불러오지 못했습니다." />;
  if (!concert) {
    notFound();
  }

  return (
    <Box as="article" mt="6">
      <Flex gap="6">
        {concert.posterUrl && <ConcertPoster url={concert.posterUrl} width={144} />}
        <Box minW="0">
          <HStack gap="1">
            <Badge colorPalette={STATUS_COLOR[concert.status]}>{STATUS_LABEL[concert.status]}</Badge>
            <Badge variant="subtle">{GENRE_LABEL[concert.genre]}</Badge>
          </HStack>
          <Heading as="h1" size="3xl" mt="1">
            {concert.title}
          </Heading>
        </Box>
      </Flex>
      {/* DataList: <dl><dt><dd> 구조를 그려 주는 컴포넌트 */}
      <DataList.Root orientation="horizontal" mt="6" size="sm">
        <DataList.Item>
          <DataList.ItemLabel minW="20">장소</DataList.ItemLabel>
          <DataList.ItemValue>{[concert.area, concert.venue].filter(Boolean).join(" ")}</DataList.ItemValue>
        </DataList.Item>
        <DataList.Item>
          <DataList.ItemLabel minW="20">기간</DataList.ItemLabel>
          <DataList.ItemValue>
            {concert.startDate} ~ {concert.endDate}
          </DataList.ItemValue>
        </DataList.Item>
      </DataList.Root>
      {concert.description && (
        <Text mt="6" lineHeight="tall">
          {concert.description}
        </Text>
      )}
      <Box as="section" mt="10">
        <Flex align="center" justify="space-between">
          <Heading as="h2" size="lg">
            봇과 연습하기
          </Heading>
          <Link asChild textStyle="sm" color="fg.muted">
            <NextLink href="/practice">내 기록 &rarr;</NextLink>
          </Link>
        </Flex>
        <Text mt="1" textStyle="sm" color="fg.muted">
          빈 좌석 2,000석으로 새로 시작합니다. 예매가 열릴 시각을 정하고, 그 전에 티켓팅 페이지로 들어오세요.
        </Text>
        <PracticeForm concertId={concert.id} />
      </Box>
      <ScheduleList concertId={id} />
    </Box>
  );
}

// 회차 목록. 회차를 누르면 좌석 선택 화면(/schedules/[id])으로 간다
// 오픈 여부는 여기서 계산하지 않는다. 실시간 오픈 여부는 좌석 선택 화면이 API에서 받아 온다
async function ScheduleList({ concertId }: { concertId: string }) {
  const { data: schedules, error } = await toResult(getSchedules(concertId));
  if (error) return <ServerLoadError message="회차를 불러오지 못했습니다." />;

  return (
    <Box as="section" mt="10">
      <Heading as="h2" size="lg">
        회차
      </Heading>
      {schedules.length === 0 ? (
        <Text mt="3" textStyle="sm" color="fg.muted">
          등록된 회차가 없습니다.
        </Text>
      ) : (
        // separator: 항목 사이에 구분선을 넣는다 (Tailwind의 divide-y)
        <Stack as="ul" mt="3" gap="0" borderWidth="1px" rounded="lg" separator={<Box borderTopWidth="1px" />}>
          {schedules.map((schedule) => (
            <LinkBox as="li" key={schedule.id} px="4" py="3" _hover={{ bg: "bg.muted" }}>
              <Flex align="center" justify="space-between">
                <LinkOverlay asChild fontWeight="medium">
                  <NextLink href={`/schedules/${schedule.id}`}>{formatDateTime(schedule.startAt)}</NextLink>
                </LinkOverlay>
                <Text textStyle="sm" color="fg.muted">
                  예매 오픈 {formatDateTime(schedule.ticketOpenAt)} &rarr;
                </Text>
              </Flex>
            </LinkBox>
          ))}
        </Stack>
      )}
    </Box>
  );
}
