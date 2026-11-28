# Frontend 개발 지침

프론트엔드 코드 작성 시 아래 규칙을 따른다.

- 코드 컨벤션 및 철학 : @.claude/rules/code-style.md
- 테스팅 전략 : @.claude/rules/testing.md
- 보안 요소 : @.claude/rules/security.md

## 프로젝트

- **프레임워크**: {Next.js / Vite+React / 기타}
- **패키지 매니저**: {npm / yarn / pnpm}
- **언어**: TypeScript
- **스타일링**: {Tailwind CSS / CSS Modules / styled-components / 기타}
- **상태 관리**: {Zustand / Jotai / Redux / 없음}
- **데이터 패칭**: {TanStack Query / SWR / 없음}
- **테스트**: {Vitest / Jest} + React Testing Library

## 스킬

개발 워크플로우에서 아래 스킬을 사용한다.

| 스킬 | 사용 시점 |
|------|---------|
| `/planning-issue {이슈번호}` | 이슈 시작 — 작업 계획 수립 |
| `/writing-code` | Feature 하나 구현 |
| `/code-review` | push 전 코드 품질 점검 |
| `/shipping-pr` | PR 생성 |
| `/resuming-work` | 중단된 작업 재개 |

> 전체 워크플로우: `.claude/skills/README.md`






