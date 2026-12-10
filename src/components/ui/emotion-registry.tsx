"use client";

import createCache from "@emotion/cache";
import { CacheProvider } from "@emotion/react";
import { useServerInsertedHTML } from "next/navigation";
import { useState, type ReactNode } from "react";

// Chakra가 쓰는 스타일 엔진(Emotion)은 서버 렌더링 때 <style>을 컴포넌트 바로 앞에 끼워 넣는다.
// 그런데 브라우저에서는 Emotion이 그 <style>들을 <head>로 옮겨서, React가 기대한 HTML과 어긋나 hydration이 실패한다.
// 그래서 서버에서 생긴 스타일을 모아 두었다가 useServerInsertedHTML로 React 트리 바깥에 넣는다.
// https://chakra-ui.com/docs/get-started/frameworks/next-app (Stream through Suspense)
function createRegistry() {
  const cache = createCache({ key: "css" });
  cache.compat = true; // <style>을 컴포넌트 옆에 그리지 않고 cache.inserted에 모으게 한다

  let inserted: { name: string; isGlobal: boolean }[] = [];
  const originalInsert = cache.insert;
  cache.insert = (...args) => {
    const [selector, serialized] = args;
    if (cache.inserted[serialized.name] === undefined) {
      inserted.push({ name: serialized.name, isGlobal: selector === "" });
    }
    return originalInsert(...args);
  };

  // 지난번 이후 새로 생긴 스타일만 꺼낸다 (스트리밍 중 여러 번 불린다)
  const flush = () => {
    const styles = inserted;
    inserted = [];
    return styles;
  };

  return { cache, flush };
}

export function EmotionRegistry({ children }: { children: ReactNode }) {
  const [{ cache, flush }] = useState(createRegistry);

  useServerInsertedHTML(() =>
    flush().map(({ name, isGlobal }) => {
      const css = cache.inserted[name];
      if (typeof css !== "string") return null;
      return (
        <style
          key={name}
          data-emotion={`${cache.key}${isGlobal ? "-global" : ""} ${name}`}
          dangerouslySetInnerHTML={{ __html: css }}
        />
      );
    }),
  );

  return <CacheProvider value={cache}>{children}</CacheProvider>;
}
