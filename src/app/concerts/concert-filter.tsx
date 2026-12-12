import { Button, HStack, Input } from "@chakra-ui/react";
import NextLink from "next/link";
import type { SubmitEvent } from "react";
import { type ConcertSearch, type ConcertStatus, concertsHref, STATUS_LABEL } from "@/lib/concert";

const STATUSES: (ConcertStatus | undefined)[] = [undefined, "ONGOING", "UPCOMING", "ENDED"];

// 조건은 모두 주소(?status=&keyword=)에 담는다. 새로고침이나 공유를 해도 같은 결과가 나온다
export function ConcertFilter({
  search: { status, keyword },
  onChange,
}: {
  search: ConcertSearch;
  onChange: (next: ConcertSearch) => void;
}) {
  const submitKeyword = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get("keyword")).trim();
    onChange({ status, keyword: value || undefined, page: 1 });
  };

  return (
    <HStack wrap="wrap" justify="space-between" gap="3">
      <HStack as="nav" aria-label="공연상태" gap="1">
        {STATUSES.map((value) => (
          <Button key={value ?? "ALL"} asChild size="sm" variant={value === status ? "solid" : "ghost"}>
            <NextLink
              href={concertsHref({ status: value, keyword, page: 1 })}
              prefetch={false}
              onNavigate={(event) => {
                event.preventDefault();
                onChange({ status: value, keyword, page: 1 });
              }}
              aria-current={value === status ? "page" : undefined}
            >
              {value ? STATUS_LABEL[value] : "전체"}
            </NextLink>
          </Button>
        ))}
      </HStack>
      <form action="/concerts" onSubmit={submitKeyword}>
        <HStack>
          {/* 주소가 바뀌면 입력값도 새로 채우도록 key를 준다 */}
          <Input
            key={keyword ?? ""}
            name="keyword"
            type="search"
            size="sm"
            w="48"
            maxLength={100}
            placeholder="공연명, 장소, 지역"
            aria-label="공연 검색"
            defaultValue={keyword}
          />
          <Button type="submit" size="sm" variant="outline">
            검색
          </Button>
        </HStack>
      </form>
    </HStack>
  );
}
