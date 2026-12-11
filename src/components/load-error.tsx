"use client";

import { Button, Stack, Text } from "@chakra-ui/react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

type LoadErrorProps = { message: string; onRetry: () => void; retrying?: boolean };

export function LoadError({ message, onRetry, retrying }: LoadErrorProps) {
  return (
    <Stack role="alert" align="center" gap="3" py="8">
      <Text color="fg.error">{message}</Text>
      <Button size="sm" variant="outline" onClick={onRetry} loading={retrying}>
        다시 시도
      </Button>
    </Stack>
  );
}

// 서버 컴포넌트는 함수를 넘길 수 없어, 다시 시도를 페이지 새로 받기로 대신한다
export function ServerLoadError({ message }: { message: string }) {
  const router = useRouter();
  const [retrying, startTransition] = useTransition();
  return <LoadError message={message} retrying={retrying} onRetry={() => startTransition(() => router.refresh())} />;
}
