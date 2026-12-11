import { Box } from "@chakra-ui/react";
import Image from "next/image";

// 옆에 공연명이 항상 함께 있으므로 대체 텍스트는 비운다
export function ConcertPoster({ url, width }: { url: string | null; width: number }) {
  const height = Math.round((width * 4) / 3);
  return (
    <Box flexShrink="0" w={`${width}px`} h={`${height}px`} rounded="md" overflow="hidden" bg="bg.muted">
      {url && (
        <Image src={url} alt="" width={width} height={height} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      )}
    </Box>
  );
}
