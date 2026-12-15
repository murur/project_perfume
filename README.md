# SILLAGE

향수 카탈로그, 향수 후기, 취향 테스트, 모의 주문을 갖춘 KANT 1인 프로젝트입니다. Next.js App Router와 TypeScript, Tailwind CSS를 사용합니다. 상품·후기·회원·장바구니·주문은 postgres.js를 통해 PostgreSQL에 저장합니다.

## 내 컴퓨터에서 실행

Node.js 26.x와 PostgreSQL 16 이상이 필요합니다. 프로젝트 루트에서 실행합니다.

```bash
npm ci
cp -n .env.example .env.local
```

`.env.local`의 `DATABASE_URL`에 Supabase 또는 내 컴퓨터의 PostgreSQL 연결 문자열을 입력한 뒤 실행합니다.

```bash
npm run db:setup
npm run dev
```

[SILLAGE 홈](http://127.0.0.1:3000)을 엽니다. `db:setup`은 순서대로 마이그레이션을 적용하고 향수 30개를 추가합니다. 이미 등록한 상품을 수정하지 않으므로 초기화 명령을 다시 실행해도 변경한 가격과 재고가 유지됩니다.

로컬 PostgreSQL이 없다면 Docker가 실행 중인 터미널에서 아래와 같이 시작할 수 있습니다. 이 예시는 비어 있는 새 데이터베이스를 만듭니다. 이미 작성한 `.env.local`이 있다면 그 연결 정보를 먼저 확인하세요.

```bash
sillage_password="$(openssl rand -hex 24)"
docker run --detach --name sillage-postgres \
  --publish 127.0.0.1:55432:5432 \
  --env POSTGRES_USER=sillage --env POSTGRES_DB=sillage \
  --env POSTGRES_PASSWORD="$sillage_password" \
  --volume sillage-postgres-data:/var/lib/postgresql/data postgres:17
(umask 077; printf 'DATABASE_URL=postgresql://sillage:%s@127.0.0.1:55432/sillage\n' "$sillage_password" > .env.local)
unset sillage_password
docker exec sillage-postgres pg_isready -U sillage -d sillage
npm run db:setup
npm run dev
```

## 시작할 화면

| 주소                                         | 할 수 있는 일                                                |
| -------------------------------------------- | ------------------------------------------------------------ |
| `/`, `/about`, `/categories`                 | 홈, 브랜드와 향 노트 소개, 다섯 향 계열을 기준으로 상품 탐색 |
| `/perfumes`, `/perfumes/[slug]`              | 상품 검색·향 계열 필터·가격 정렬, 노트와 용량, 장바구니 담기 |
| `/signup`, `/login`, `/account`              | 가입·로그인·로그아웃                                         |
| `/cart`, `/checkout`, `/account/orders`      | 수량 변경·삭제, 모의 결제, 주문 내역과 상세                  |
| `/reviews`                                   | 상품별 후기 읽기, 로그인 후 평점과 후기 작성·수정            |
| `/quiz`                                      | 다섯 문항, 계열별 선호 점수, 구매 가능한 향수 TOP 3          |
| `/admin`, `/admin/products`, `/admin/orders` | 상품 등록·수정·비공개, 재고와 주문 상태 관리                 |

후기는 공개 중인 향수에 회원당 한 건을 작성할 수 있습니다. 기존 프로젝트를 업데이트할 때는 `npm run db:setup`으로 후기 테이블을 추가합니다.

가입은 일반 회원으로 시작합니다. 테스트 계정으로 회원가입한 다음 DB에 연결된 터미널에서 계정을 관리자 역할로 변경합니다.

```bash
npm run db:admin -- admin@example.com
```

이메일은 실제로 가입한 계정의 주소로 바꿉니다. 역할 변경은 다음 요청부터 반영됩니다. 관리자 사이트와 변경 작업은 서버에서 역할을 확인합니다. 결제 성공·실패 버튼은 모의 주문에 사용합니다. 주문에 사용한 가격은 기록으로 보존됩니다.

## Supabase와 Vercel 연결

1. Supabase에서 PostgreSQL 프로젝트를 준비합니다. **Connect**에서 애플리케이션용 **Session pooler** URI를 가져와 `DATABASE_URL`에 설정합니다. Postgres.js의 쿼리 파이프라이닝과 주문 트랜잭션을 지원하는 연결입니다. 별도의 권한으로 마이그레이션을 실행할 경우 해당 연결의 URI를 선택 변수 `DATABASE_MIGRATION_URL`에 설정합니다.
2. 해당 DB를 대상으로 `npm run db:setup`을 실행합니다. 자체 회원가입과 로그인 세션은 이 앱의 PostgreSQL 테이블에서 관리합니다. 앱 데이터가 있는 `sillage` 스키마는 Supabase Data API의 노출 목록에서 제외합니다.
3. GitHub 저장소를 Vercel 프로젝트와 연결합니다. Vercel의 프로젝트 루트는 이 앱의 저장소 루트이고 Node.js는 26.x입니다. Preview 및 Production 환경 변수에 각 환경의 `DATABASE_URL`을 등록한 뒤 배포합니다.
4. 배포 주소에서 회원가입, 로그인, 모의 주문과 주문 내역을 확인합니다. 선택한 계정을 승격한 뒤 관리자 화면과 주문 상태 변경을 확인합니다.

[Supabase의 Postgres.js 연결 안내](https://supabase.com/docs/guides/database/postgres-js) · [Vercel 환경 변수](https://vercel.com/docs/environment-variables)

## 코드와 검증

- `src/app`에는 페이지, `src/features`에는 기능별 코드와 SQL 조회가 있습니다.
- `db/migrations`와 `db/seed.sql`에서 테이블과 초기 데이터를 확인할 수 있습니다.
- 주문은 현재 가격과 재고를 확인한 뒤 주문과 재고를 한 트랜잭션에서 저장합니다. 같은 결제 요청의 재시도는 완료된 주문을 돌려줍니다.
- 가입과 세션은 PostgreSQL에서 관리합니다. scrypt로 비밀번호를 해시하고, 세션 토큰은 해시만 저장합니다. 쿠키는 HTTPS 배포에서 Secure, HttpOnly 속성을 사용합니다.

```bash
npm run format:check
npm run lint
npm run typecheck
npm run build
```

<details>
<summary>상품 데이터와 이미지 제작</summary>

향수 카탈로그는 시연용 가상 상품 30개입니다. 사진은 제품별 실물 사진 대신 향 계열별 연출 이미지로 표시됩니다. 내장 ImageGen으로 만들었습니다. 프롬프트 요약은 아래와 같습니다.

| 파일                                 | 생성 프롬프트                                                                                                                                                                                      |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `public/images/sillage-amber.webp`   | Premium niche perfume editorial cover. A single SILLAGE-labelled honey-amber glass bottle on weathered limestone, with warm window rays, brown shadows, a dried branch, and analog film texture.   |
| `public/images/sillage-bottles.webp` | Six-panel 3×2 contact sheet of centered SILLAGE perfume bottles with blush floral, cedarwood, bergamot, amber, washed linen and ivory-stone scenes, each with the same natural editorial lighting. |

</details>
