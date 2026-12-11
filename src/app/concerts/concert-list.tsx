"use client";

import { Badge, Box, Button, Flex, Heading, HStack, LinkBox, LinkOverlay, Stack, Text } from "@chakra-ui/react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import NextLink from "next/link";
import { useSearchParams } from "next/navigation";
import { useRef } from "react";
import { ConcertPoster } from "@/components/concert-poster";
import { LoadError } from "@/components/load-error";
import {
  type Concert,
  type ConcertSearch,
  concertsHref,
  GENRE_LABEL,
  parseConcertSearch,
  STATUS_COLOR,
  STATUS_LABEL,
} from "@/lib/concert";
import { concertsQuery } from "@/lib/queries";
import { ConcertFilter } from "./concert-filter";
import { ConcertPagination } from "./concert-pagination";

export function ConcertList() {
  const search = parseConcertSearch(Object.fromEntries(useSearchParams()));
  const { data, isError, isFetching, isPlaceholderData, refetch } = useQuery({
    ...concertsQuery(search),
    // 새 조건의 결과가 올 때까지 이전 목록을 남겨 화면이 비지 않게 한다
    placeholderData: keepPreviousData,
  });
  const topRef = useRef<HTMLDivElement>(null);

  // router.push와 달리 서버에서 페이지를 다시 받지 않고 주소만 바꾼다
  const changeSearch = (next: ConcertSearch) => window.history.pushState(null, "", concertsHref(next));

  const changePage = (next: ConcertSearch) => {
    changeSearch(next);
    topRef.current?.scrollIntoView();
  };

  return (
    <Box ref={topRef}>
      <Flex align="baseline" justify="space-between" mb="4">
        <Heading as="h1" size="2xl">
          공연 목록
        </Heading>
        {data && (
          <Text textStyle="sm" color="fg.muted">
            {data.totalElements.toLocaleString("ko-KR")}건
          </Text>
        )}
      </Flex>
      <ConcertFilter search={search} onChange={changeSearch} />
      <Button asChild w="full" mt="4" colorPalette="blue">
        <NextLink href="/practice/new">티켓팅 시뮬레이션하기 &rarr;</NextLink>
      </Button>

      {data ? (
        // 응답이 빠르면 흐려지기 전에 바뀌도록 조금 늦게 흐리게 한다
        <Box
          aria-busy={isPlaceholderData}
          opacity={isPlaceholderData ? 0.5 : 1}
          transition={isPlaceholderData ? "opacity 0.2s 0.2s" : "none"}
        >
          <ConcertCards concerts={data.content} />
          <ConcertPagination search={search} totalPages={data.totalPages} onChange={changePage} />
        </Box>
      ) : isError ? (
        <LoadError message="공연 목록을 불러오지 못했습니다." onRetry={refetch} retrying={isFetching} />
      ) : (
        <Text py="16" textAlign="center" color="fg.muted">
          불러오는 중...
        </Text>
      )}
    </Box>
  );
}

function ConcertCards({ concerts }: { concerts: Concert[] }) {
  if (concerts.length === 0) {
    return (
      <Text py="16" textAlign="center" color="fg.muted">
        조건에 맞는 공연이 없습니다.
      </Text>
    );
  }

  return (
    <Stack as="ul" mt="6" gap="3">
      {concerts.map((concert) => (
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
  );
}
