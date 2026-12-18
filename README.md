# SILLAGE

향수 쇼핑과 취향 테스트, 후기, 모의 결제를 갖춘 KANT 1인 프로젝트입니다. 화면과 서버 기능은 Next.js App Router, TypeScript, Tailwind CSS로 구성합니다. App Router의 서버 컴포넌트와 서버 액션에서 postgres.js로 Supabase PostgreSQL에 연결하고 SQL을 직접 실행합니다.

## Supabase 연결 및 Vercel 배포

개발 서버와 Vercel은 하나의 Supabase PostgreSQL 프로젝트를 공유합니다. 두 환경에서 사용하는 `DATABASE_URL` 값도 동일하게 설정합니다.

### 1. Supabase 연결 및 개발 서버 실행

Node.js 26.x 환경에서 `package.json`이 있는 저장소 루트로 이동해 실행합니다.

```bash
npm ci
cp -n .env.example .env.local
```

1. Supabase에서 공유할 프로젝트를 선택하고 **Connect → Session pooler**에서 포트 `5432`의 연결 문자열을 복사합니다. [Supabase 연결 안내](https://supabase.com/docs/guides/database/connecting-to-postgres#shared-pooler-session-mode)
2. 연결 문자열의 비밀번호 자리에 Supabase 프로젝트의 DB 비밀번호를 넣고 `.env.local`의 `DATABASE_URL`에 저장합니다. 이 파일은 Git에서 제외됩니다.
3. 아래 명령으로 공유 DB에 스키마와 초기 상품을 적용하고 개발 서버를 실행합니다.

```bash
npm run db:setup
npm run dev
```

[로컬 향수 컬렉션](http://localhost:3000/perfumes)에서 초기 상품이 표시되는지 확인합니다. `db:setup`은 이미 적용한 마이그레이션을 건너뛰고 초기 향수 30개 중 아직 등록되지 않은 상품만 추가합니다. 기존 상품의 가격·재고와 기존 주문은 유지됩니다. 앱 테이블의 `sillage` 스키마는 Supabase Data API 노출 목록에서 제외합니다.

### 2. Vercel 배포

1. Vercel에서 GitHub 저장소를 가져옵니다. **Production Branch**는 `main`, **Root Directory**는 `package.json`이 있는 저장소 루트(`./`), **Framework Preset**은 Next.js로 설정합니다. 프로젝트의 Node.js 버전은 `26.x`입니다. [SILLAGE 저장소](https://github.com/murur/project_perfume) · [Vercel GitHub 연결](https://vercel.com/docs/git/vercel-for-github) · [Node.js 버전 안내](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)
2. **Environment Variables**에서 Development, Preview, Production에 `DATABASE_URL`을 등록합니다. 값은 `.env.local`에 입력한 Session pooler 연결 문자열과 동일합니다. 기존 프로젝트에서는 **Settings → Environment Variables**에서 수정합니다. [Vercel 환경 변수 안내](https://vercel.com/docs/environment-variables)
3. 배포를 시작합니다. 기존 배포의 환경 변수를 바꿨다면 **Deployments**에서 다시 배포합니다. 배포가 완료되면 Production URL에서 `/perfumes`를 열어 로컬에서 확인한 상품이 표시되는지 확인합니다.

### 3. 배포 후 회원가입 및 모의 주문 검증

개발과 배포가 같은 DB를 사용하므로 시연용 계정과 배송 정보를 입력합니다. 아래 항목은 실제 배포 후 확인합니다.

- [ ] 배포 사이트의 `/signup`에서 회원가입합니다. 마이페이지와 로그아웃 메뉴가 표시되는지 확인한 뒤, 로그아웃하고 가입한 계정으로 다시 로그인합니다.
- [ ] 재고가 있는 향수 1개를 빈 장바구니에 담은 뒤 **선택 상품 주문하기**를 누릅니다. 주문서에 받는 분, 연락처, 배송 주소를 입력하고 **모의 결제하기**를 누릅니다.
- [ ] 주문 완료 화면에 주문번호와 금액이 표시되고, 장바구니가 비워지며, `/account/orders`에서 같은 주문을 열 수 있는지 확인합니다. 상품 상세의 재고도 1개 줄어야 합니다.
- [ ] 로컬 개발 서버에서 배포 사이트와 같은 계정으로 로그인합니다. `/account/orders`에서 배포 사이트와 동일한 주문번호와 결제 금액을 확인합니다.

## 화면과 검증

| 경로                                                           | 확인할 기능                                                                 |
| -------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `/`, `/about`, `/categories`                                   | 배너, 추천·신상품, 브랜드 소개, 향 계열 탐색                                |
| `/perfumes`, `/perfumes/[slug]`                                | 검색, 계열, 정렬, 페이지, 판매 상태, 수량, 최근 본 상품                     |
| `/signup`, `/login`, `/account`                                | 이메일 중복·비밀번호 확인, 로그인, 로그아웃, 프로필 수정·탈퇴               |
| `/cart`, `/checkout`, `/account/orders`                        | 비로그인 접근 제한, 장바구니 조작, 전체·선택 모의 결제, 주문 완료·상세·취소 |
| `/account/wishlist`, `/account/reviews`, `/reviews`            | 찜 목록, 내 후기, 향수 후기 작성·조회                                       |
| `/quiz`                                                        | 취향 문항과 판매 가능한 향수 TOP 3                                          |
| `/admin`, `/admin/products`, `/admin/orders`, `/admin/members` | 관리자 전용 통계, 상품·주문·회원 관리                                       |

회원가입은 일반 회원으로 시작합니다. 테스트 계정으로 가입한 후 프로젝트 터미널에서 해당 계정을 관리자로 지정합니다.

```bash
npm run db:admin -- admin@example.com
```

이메일은 실제 가입한 주소로 바꿉니다. 관리자로 로그인해 `/admin`에 접속하고, 일반 회원 계정으로 동일 경로 접근이 차단되는지 확인합니다.

전체 결제는 장바구니를 비우고, 선택 결제는 주문한 항목만 제거합니다. 결제 중 서버가 가격과 재고를 다시 확인합니다. 결제 완료된 주문을 취소하면 재고를 복원합니다. 배송이 시작된 주문은 회원 화면에서 취소할 수 없습니다. 결제 요청을 반복해도 같은 주문을 반환합니다.

상품 이미지는 등록 화면의 이미지 URL로 설정합니다. 초기 상품은 다섯 향 계열에 맞춘 시연용 이미지와 데이터를 사용합니다.

```bash
npm run format:check
npm run lint
npm run typecheck
npm run build
```

페이지는 `src/app`, 기능별 서버 로직은 `src/features`, 테이블과 초기 데이터는 `db/migrations`와 `db/seed.sql`에 있습니다.
