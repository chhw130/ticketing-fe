import { Button, HStack } from "@chakra-ui/react";
import NextLink from "next/link";
import type { ReactNode } from "react";
import { type ConcertSearch, concertsHref } from "@/lib/concert";

const VISIBLE_PAGES = 5;

export function ConcertPagination({
  search,
  totalPages,
  onChange,
}: {
  search: ConcertSearch;
  totalPages: number;
  onChange: (next: ConcertSearch) => void;
}) {
  if (totalPages <= 1) return null;

  const { page } = search;
  const first = Math.max(1, Math.min(page - Math.floor(VISIBLE_PAGES / 2), totalPages - VISIBLE_PAGES + 1));
  const pages = Array.from({ length: Math.min(VISIBLE_PAGES, totalPages) }, (_, i) => first + i);

  return (
    <HStack as="nav" aria-label="페이지" mt="8" justify="center" gap="1">
      <PageLink search={search} onChange={onChange} page={page - 1} disabled={page <= 1} label="이전 페이지">
        &larr;
      </PageLink>
      {pages.map((number) => (
        <PageLink
          key={number}
          search={search}
          onChange={onChange}
          page={number}
          current={number === page}
          label={`${number}페이지`}
        >
          {number}
        </PageLink>
      ))}
      <PageLink search={search} onChange={onChange} page={page + 1} disabled={page >= totalPages} label="다음 페이지">
        &rarr;
      </PageLink>
    </HStack>
  );
}

function PageLink({
  search,
  page,
  onChange,
  label,
  current = false,
  disabled = false,
  children,
}: {
  search: ConcertSearch;
  page: number;
  onChange: (next: ConcertSearch) => void;
  label: string;
  current?: boolean;
  disabled?: boolean;
  children: ReactNode;
}) {
  if (disabled) {
    return (
      <Button size="sm" variant="ghost" disabled aria-label={label}>
        {children}
      </Button>
    );
  }
  return (
    <Button asChild size="sm" variant={current ? "solid" : "ghost"}>
      <NextLink
        href={concertsHref({ ...search, page })}
        prefetch={false}
        onNavigate={(event) => {
          event.preventDefault();
          onChange({ ...search, page });
        }}
        aria-label={label}
        aria-current={current ? "page" : undefined}
      >
        {children}
      </NextLink>
    </Button>
  );
}
