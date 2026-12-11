import { Button, HStack, Input } from "@chakra-ui/react";
import Form from "next/form";
import NextLink from "next/link";
import { type ConcertSearch, type ConcertStatus, concertsHref, STATUS_LABEL } from "@/lib/concert";

const STATUSES: (ConcertStatus | undefined)[] = [undefined, "ONGOING", "UPCOMING", "ENDED"];

// 조건은 모두 주소(?status=&title=)에 담는다. 새로고침이나 공유를 해도 같은 결과가 나온다
export function ConcertFilter({ status, title }: ConcertSearch) {
  return (
    <HStack wrap="wrap" justify="space-between" gap="3">
      <HStack as="nav" aria-label="공연상태" gap="1">
        {STATUSES.map((value) => (
          <Button key={value ?? "ALL"} asChild size="sm" variant={value === status ? "solid" : "ghost"}>
            <NextLink
              href={concertsHref({ status: value, title, page: 1 })}
              aria-current={value === status ? "page" : undefined}
            >
              {value ? STATUS_LABEL[value] : "전체"}
            </NextLink>
          </Button>
        ))}
      </HStack>
      <Form action="/concerts">
        <HStack>
          {status && <input type="hidden" name="status" value={status} />}
          {/* 주소가 바뀌면 입력값도 새로 채우도록 key를 준다 */}
          <Input
            key={title ?? ""}
            name="title"
            type="search"
            size="sm"
            w="48"
            maxLength={100}
            placeholder="공연명"
            aria-label="공연명"
            defaultValue={title}
          />
          <Button type="submit" size="sm" variant="outline">
            검색
          </Button>
        </HStack>
      </Form>
    </HStack>
  );
}
