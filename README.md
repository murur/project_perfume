# SILLAGE

Next.js App Router, TypeScript, Tailwind CSS로 만드는 1인 향수 편집숍 프로젝트입니다.

## 로컬 실행

Node.js 26.x가 준비된 터미널에서 실행합니다.

```bash
npm ci
npm run dev
```

브라우저에서 [SILLAGE 홈](http://localhost:3000)을 엽니다. STEP 1의 홈과 공통 레이아웃은 환경 변수 없이 실행할 수 있습니다.

## 변경 확인

```bash
npm run format:check
npm run lint
npm run typecheck
npm run build
```

STEP 2에서는 Supabase 프로젝트를 연결하고 SQL 스키마를 적용합니다.
