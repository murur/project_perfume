# SILLAGE

향수 쇼핑과 취향 테스트, 후기, 모의 결제를 갖춘 KANT 1인 프로젝트입니다. 화면과 서버 기능은 Next.js App Router, TypeScript, Tailwind CSS로 구성합니다. App Router의 서버 컴포넌트와 서버 액션에서 postgres.js로 Supabase PostgreSQL에 연결하고 SQL을 직접 실행합니다.

## Supabase 준비 및 개발 서버 실행

Node.js 26.x를 사용합니다. 프로젝트 폴더에서 실행합니다.

```bash
npm ci
cp -n .env.example .env.local
```

1. Supabase 프로젝트의 **Connect → Session pooler**에서 PostgreSQL 연결 문자열을 가져옵니다.
2. `.env.local`의 `DATABASE_URL`에 입력합니다. 기존 파일에 로컬 주소가 있으면 공유 Supabase 프로젝트 주소로 교체합니다. 비밀번호가 들어 있는 파일은 개인 환경에 보관합니다.
3. 아래 명령으로 스키마와 초기 상품을 적용하고 개발 서버를 실행합니다.

```bash
npm run db:setup
npm run dev
```

[SILLAGE 홈](http://localhost:3000)을 엽니다. `db:setup`은 이미 적용한 마이그레이션을 건너뛰고 초기 향수 30개 중 아직 등록되지 않은 상품만 추가합니다. 기존 상품의 가격·재고와 기존 주문은 유지됩니다. 앱 테이블의 `sillage` 스키마는 Supabase Data API 노출 목록에서 제외합니다.

### Vercel

GitHub 저장소를 Vercel에 연결하고 **Root Directory**를 이 앱의 `package.json`이 있는 폴더로 맞춥니다. Node.js는 26.x를 선택합니다. **Settings → Environment Variables**의 Development, Preview, Production에 개발 서버에서 사용한 것과 같은 프로젝트의 Session pooler 연결 문자열을 `DATABASE_URL`로 등록합니다. 환경 변수를 저장한 뒤 다시 배포합니다.

개발에서 만든 회원·상품·주문은 배포 화면에서도 조회됩니다. 관리자 작업이나 모의 주문 실습은 시연용 계정과 상품으로 진행합니다.

[Supabase 데이터베이스 연결 안내](https://supabase.com/docs/guides/database/connecting-to-postgres) · [Vercel 환경 변수](https://vercel.com/docs/environment-variables)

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
