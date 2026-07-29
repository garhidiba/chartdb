# ChartDB 폐쇄형 서비스 전환 계획

## 1. 목표와 확정 전제

ChartDB를 익명·브라우저 로컬 저장 앱에서 로그인 필수 서비스로 전환한다. 인증은 새로 만들지 않고 `synol-backend-rust`의 공통 이메일/비밀번호·WebAuthn(패스키) 기능을 사용하며, 클라이언트 흐름과 쿠키 경계는 `nyaa-web-server`를 기준 구현으로 삼는다.

- 기준 용어: [project-glossary.md](./project-glossary.md)
- PRD: 없음
- 대상 저장소:
  - 프론트: `/Users/yuseungcheol/Desktop/project/synol-server/chartdb`
  - 인증·ChartDB API: `/Users/yuseungcheol/Desktop/project/synol-server/synol-backend-rust`
  - 인증 프론트 참고: `/Users/yuseungcheol/Desktop/project/synol-server/nyaa-web-server`
- 현재 기준 브랜치: 세 저장소 모두 `main` (계획 작성 시점)
- 선행 SQL: `/Users/yuseungcheol/Desktop/project/synol-server/synol-backend-rust/sql/chartdb.sql`

### 성공 기준

1. 로그인하지 않은 사용자는 `/login` 외 ChartDB 화면과 ChartDB 데이터 API를 볼 수 없다.
2. 이메일/비밀번호 및 기존 패스키로 `chartdb` 서비스 JWT를 발급·사용할 수 있다.
3. 어떤 API도 JWT의 사용자와 다른 사용자의 다이어그램을 읽거나 수정하거나 삭제할 수 없다.
4. 새 다이어그램과 편집 저장은 서버 정본에 반영되고, 새 브라우저나 재로그인에서도 복원된다.
5. 기존 Dexie 데이터는 사용자의 명시적 선택으로만, 한 계정에 한 번 가져올 수 있다.

### 비목표

- 새 사용자 계정 체계, 새 패스키 프로토콜, 실시간 협업·공유 링크·다중 사용자 권한.
- 서버와 Dexie 간 양방향 동기화 또는 오프라인 편집 큐.
- 공개 템플릿 원본을 계정별 데이터로 복제하는 작업.

### 구현 전 확인 게이트

다음은 현재 코드만으로 결정할 수 없으므로 S01을 시작하기 전에 운영자가 확정한다.

- 배포 도메인, `WEBAUTHN_RP_ID`, `WEBAUTHN_ALLOWED_ORIGINS`, TLS 종단 위치.
- ChartDB의 프론트 배포 방식: 별도 Vite origin에서 API를 직접 호출할지, 같은 origin 리버스 프록시로 `/api`를 제공할지.
- PostgreSQL 스키마 생성·배포 절차. Rust 저장소에는 일반 마이그레이션 디렉터리가 없고 `sql/` 기준 운영 SQL이 존재한다.

권장 기본값은 **HTTPS 같은 origin 리버스 프록시 + HttpOnly `auth_token` 쿠키 + `/api` 프록시**다. 이 방식은 브라우저 JavaScript가 JWT를 보지 않고, CORS와 WebAuthn origin 문제를 최소화한다.

`sql/chartdb.sql`은 API 구현보다 먼저 운영 DB에 적용한다. 프론트와 Rust의 API 연결은 동시에 진행하되, 프론트는 우선 이 문서의 계약과 mock/계약 테스트만 구현하고 실제 요청 연결은 S02의 OpenAPI·인증 경계가 확정된 뒤 함께 검수한다.

## 2. 현재 구조와 설계 결정

### 확인된 구조

- ChartDB 라우팅: `src/router.tsx`의 모든 경로가 현재 익명 접근 가능하다.
- ChartDB 저장소: `src/context/storage-context/storage-provider.tsx`가 Dexie `ChartDB`의 `diagrams`, `db_tables`, `db_relationships`, `db_dependencies`, `areas`, `db_custom_types`, `notes`, `diagram_filters`, `config`를 직접 제공한다.
- ChartDB 편집 진입점: `src/pages/editor-page/editor-page.tsx`가 `StorageProvider`를 감싼다.
- 공통 인증: Rust는 `POST /api/v1/common/auth/login`, WebAuthn 인증 옵션/완료 API, JWT 미들웨어를 이미 제공한다. `AuthResponse`에는 `token`, `user_id`, `service`가 있다.
- 참고 프론트: nyaa는 `auth_token`을 HttpOnly·SameSite=Strict 쿠키로 저장하고, `proxy.ts`에서 로그인 전 경로를 `/login`으로 보낸다. 패스키 option/finish는 클라이언트에서 호출한다.
- 주의: Rust `src/config/cors.rs`는 현재 Origin을 항상 허용하지 않는다. 별도 origin 호출을 선택하면 반드시 먼저 수정해야 한다.

### 최소 데이터 모델

Dexie의 9개 테이블을 API마다 그대로 노출하지 않는다. 한 다이어그램을 JSON 문서로 저장하여 현행 도메인 모델과 ID를 유지한다.

```text
chartdb.diagrams
  id                text not null          # 기존 ChartDB diagram id 보존
  user_id           uuid not null          # common.users의 사용자 ID
  name              text not null
  document          jsonb not null         # Diagram 전체와 하위 엔터티
  created_at        timestamptz not null
  updated_at        timestamptz not null
  primary key       (id, user_id)          # 계정 간 동일 id를 독립적으로 허용

chartdb.user_settings
  user_id           uuid primary key
  default_diagram_id text null
  settings          jsonb not null         # 계정 귀속이 필요한 config만
  updated_at        timestamptz not null
```

`user_id`는 요청 본문이나 URL에서 받지 않고, 검증된 JWT claim에서만 얻는다. 모든 CRUD 쿼리는 `id AND user_id`로 제한한다. `common.users.id`가 UUID이므로 스키마도 `uuid`로 확정했다.

### API 계약 초안

모든 엔드포인트는 `Authorization: Bearer <JWT>` 또는 같은 origin 프록시가 읽은 HttpOnly 쿠키의 JWT를 사용한다. 서비스 claim은 반드시 `chartdb`여야 한다.

| 메서드 | 경로 | 목적 | 응답 |
| --- | --- | --- | --- |
| `GET` | `/api/v1/chartdb/private/diagrams` | 현재 사용자 목록 | 목록 메타데이터 |
| `POST` | `/api/v1/chartdb/private/diagrams` | 새 다이어그램 생성 | 저장된 문서 |
| `GET` | `/api/v1/chartdb/private/diagrams/{id}` | 한 문서 조회 | 문서 |
| `PUT` | `/api/v1/chartdb/private/diagrams/{id}` | 한 문서 전체 저장 | 저장된 문서와 `updated_at` |
| `DELETE` | `/api/v1/chartdb/private/diagrams/{id}` | 한 문서 삭제 | `204` |
| `GET` | `/api/v1/chartdb/private/settings` | 계정 설정 조회 | 설정 |
| `PUT` | `/api/v1/chartdb/private/settings` | 계정 설정 저장 | 설정 |
| `POST` | `/api/v1/chartdb/private/imports/local` | 명시적으로 선택한 기존 Dexie 문서 일괄 가져오기 | 생성·건너뜀·실패 수 |

`PUT`은 최소한 `updated_at` 낙관적 동시성 값을 받는다. 불일치 시 `409`과 최신 문서 메타데이터를 반환한다. 첫 버전은 충돌 자동 병합을 하지 않는다.

## 3. 실행 순서

큰 실행 순서는 두 단계다. 1단계 로그인 서비스가 검증·배포된 뒤에만 2단계 ChartDB 서비스 API를 시작한다. 각 단계 안의 슬라이스는 현재 인증·데이터 경계를 한 번만 바꾸도록 작게 유지한다.

| 단계 | 목표 | 포함 슬라이스 | 종료 조건 |
| --- | --- | --- | --- |
| 1단계 | 로그인 서비스 | S01, S03, S06 | 이메일/비밀번호·패스키 로그인과 로그아웃, 모든 앱 경로 보호가 운영 origin에서 통과 |
| 2단계 | ChartDB 서비스 API | SQL 적용, S02, S04, S05 | 계정별 서버 저장·복원·로컬 데이터 명시적 가져오기가 통합 검증 통과 |

### 1단계 — 로그인 서비스

### S01 — 운영 계약과 기반 설정

- 범위: `chartdb` 서비스 토큰 등록, 배포 origin·TLS·프록시 방식 확정, Rust CORS 보정.
- 소유 경로: Rust의 `src/entity/common/token.rs`, 인증 설정, `src/config/cors.rs`, 운영 문서.
- 비범위: ChartDB CRUD와 프론트 화면.
- 구현 절차:
  1. `TokenService`에 `Chartdb`를 추가하고 공통 로그인·패스키가 `service=chartdb` JWT를 발급하는지 확인한다.
  2. 실제 HTTPS origin을 WebAuthn 설정에 넣고, `rp_id`가 effective domain과 일치하는지 확인한다.
  3. 같은 origin 프록시가 아니면 ChartDB production/development origin만 CORS allowlist에 넣고 Bearer 헤더를 허용한다.
- 검증: `cargo check`; 로그인과 패스키 로그인으로 `service=chartdb` JWT 확인; 다른 origin은 CORS 거부.
- 커밋 조건: 서비스 claim, CORS 정책, 운영 환경 변수 문서가 함께 검토 가능할 것.

### S03 — ChartDB 인증 셸

- 범위: Vite 환경 변수, API 프록시 또는 API client, `/login`, 패스키 로그인, 로그아웃, 보호 라우트와 부트스트랩 로딩 화면.
- 선행 조건: S01. 1단계에서는 로그인 API만 연결하며, ChartDB 데이터 API client 타입·요청 형식·mock 계약 테스트는 2단계 S02 시작 후 진행한다.
- 소유 경로: ChartDB `src/router.tsx`, 새 `src/features/auth/` 또는 기존 `src/lib/`의 작은 인증 모듈, `src/app.tsx`, 배포 프록시 설정·`.env.example`·README.
- 비범위: 패스키 등록/자격증명 관리 화면. 이는 첫 로그인 뒤 계정 설정에서 nyaa 구현을 재사용하는 후속 슬라이스다.
- 구현 절차:
  1. nyaa의 `auth_token` 쿠키 옵션과 `/api/webauthn/auth/*` 예외를 배포 방식에 맞게 재사용한다.
  2. React Router의 root loader 또는 보호 래퍼 한 곳에서 인증 상태를 확인해, 모든 기존 경로를 로그인 전 차단한다.
  3. 이메일/비밀번호와 패스키 option/finish를 `service=chartdb`로 호출한다.
  4. 만료·401은 쿠키 삭제 후 `/login?returnTo=...`로 이동한다. JWT를 `localStorage`에 저장하지 않는다.
- 검증: 비로그인 상태에서 `/`, `/diagrams/:id`, `/examples`, `/templates/*` 직접 접근이 로그인으로 이동; 로그인·패스키 성공 후 원래 주소 복귀; 로그아웃 후 뒤로가기로 데이터 재노출되지 않음.
- 커밋 조건: 인증 전 데이터 요청이 발생하지 않고, 공통 로그인 API로 로그인할 수 있을 것.

### S04 (2단계) — 서버 저장소 어댑터 전환

- 범위: `StorageProvider`를 유지 가능한 인터페이스로 분리하고, 로그인 후에는 원격 API 구현을 주입한다.
- 선행 조건: S02, S03.
- 비범위: 오프라인 큐, 변경 사항 실시간 동기화, 다이어그램 공동 편집.
- 구현 절차:
  1. 현 `StorageContext` 호출자를 전수 확인하고, `listDiagrams`, `loadDiagram`, 생성·저장·삭제, config/filter 관련 실제 호출만 계약으로 고정한다.
  2. 이 계약을 구현하는 API storage adapter를 추가한다. 편집 중 하위 엔터티 변경은 현행 debounce/저장 흐름을 이용해 다이어그램 전체 `PUT` 한 번으로 합친다.
  3. Dexie provider는 import 읽기 전용으로 격리하거나 제거한다. 일반 편집 경로에서는 Dexie를 정본으로 사용하지 않는다.
  4. 기본 다이어그램·삭제·복제·템플릿 clone·import/export가 원격 문서에서도 동일하게 동작하도록 확인한다.
- 검증: 기존 단위 테스트와 새 adapter 계약 테스트; 새 브라우저에서 저장 문서 복원; 새로고침 후 변경 보존; 다른 계정에서 목록이 비어 있음; 409 충돌 메시지 확인.
- 커밋 조건: 모든 편집 저장 경로가 서버 API만 호출하고 사용자 경계를 보존할 것.

### S05 (2단계) — 기존 로컬 데이터 명시적 가져오기

- 범위: 로그인 후 한 번만 보이는 가져오기 안내, Dexie 읽기, 서버 import API, 결과·실패 표시.
- 선행 조건: S04.
- 비범위: 자동 업로드, 백그라운드 재시도, 로컬과 서버의 자동 병합.
- 구현 절차:
  1. 서버에 다이어그램이 없는 경우에만 “이 브라우저의 기존 다이어그램 가져오기”를 제안한다.
  2. 사용자가 승인한 경우에만 Dexie를 읽어 id 중복은 건너뛰고, 전송 전 데이터 개수와 대상 계정을 표시한다.
  3. 서버는 트랜잭션 단위 결과를 반환하고, 실패한 항목은 이름·원인만 보여 준다.
  4. 성공 뒤 사용자가 선택할 때만 로컬 Dexie를 삭제한다. 기본값은 보존이다.
- 검증: 취소 시 네트워크 요청 없음; 가져온 문서가 같은 계정에서만 보임; 재실행은 중복 생성하지 않음; 부분 실패가 성공 항목을 롤백하지 않음.
- 커밋 조건: 명시적 동의와 계정 표시 없이 로컬 데이터를 전송하는 경로가 없을 것.

### S06 (1단계) — 패스키 관리·운영 마무리

- 범위: 로그인한 사용자의 패스키 등록·별칭·삭제 UI, 환경 예시, 배포 runbook, 보안·회귀 검증.
- 선행 조건: S03. S05와 병렬 가능.
- 비범위: 패스키를 필수 로그인 수단으로 강제하거나 계정 복구 정책을 새로 도입하는 일.
- 구현 절차:
  1. nyaa의 등록/관리 컴포넌트와 API 프록시의 검증된 변환 코드를 최소 이식한다.
  2. `WEBAUTHN_*`, API base URL, CORS·프록시·TLS를 `.env.example`과 운영 문서에 실제 값 자리표시자로 남긴다.
  3. 로그아웃·토큰 만료·패스키 취소·origin mismatch의 사용자 메시지를 정리한다.
- 검증: 패스키 등록→로그아웃→패스키 로그인; credential 삭제 후 로그인 불가; `localhost`/`127.0.0.1` mismatch 실패가 원인 메시지로 보임; `npm run build`, `cargo check`, 문서의 신규 환경 설정으로 배포 smoke test.
- 커밋 조건: 인증·권한·데이터 격리·복구 경로의 운영자가 문서만으로 검증 가능할 것.

### 2단계 — ChartDB 서비스 API

2단계를 시작하기 전에 `/Users/yuseungcheol/Desktop/project/synol-server/synol-backend-rust/sql/chartdb.sql`을 운영 DB에 적용하고 재실행한다. 이 SQL은 `chartdb.diagrams`, `chartdb.user_settings`, 소유자 조회 인덱스와 `updated_at` 트리거를 만든다.

### S02 (2단계) — Rust ChartDB 개인 API

- 범위: `src/router/api/v1/chartdb/`, controller/service/repository/entity/request/response DTO, OpenAPI 등록.
- 선행 조건: 1단계 완료 및 `sql/chartdb.sql` 적용.
- 비범위: 프론트 저장소 교체와 로컬 데이터 가져오기 UI.
- 구현 절차:
  1. Sardi의 private route 패턴처럼 `jwt_auth + Extension(TokenService::Chartdb)` 경계를 만든다.
  2. 저장·조회·삭제마다 JWT claim의 `user_id`만 repository에 넘긴다.
  3. 요청 JSON 크기 제한, schema validation, 소유자 없는 `404`, 동시 수정 `409`을 명시한다.
  4. controller에 `utoipa` 메타데이터를 붙이고 `src/config/openapi.rs`에 등록한다.
- 검증: `cargo test`의 새 repository/service/controller 경계 테스트, OpenAPI JSON에 경로 존재, 사용자 A 토큰으로 B의 id를 `404` 처리하는 통합 테스트.
- 커밋 조건: 인증 우회 없이 목록·생성·조회·저장·삭제·설정 API가 검증될 것.

## 4. 통합 검증과 릴리스 게이트

릴리스 전 별도의 검증자가 다음을 수행한다.

1. 사용자 A/B, 패스키 등록 브라우저, 기존 Dexie 데이터가 있는 브라우저를 준비한다.
2. 모든 ChartDB 경로가 비로그인 상태에서 로그인으로 이동하는지 확인한다.
3. A가 생성·저장한 다이어그램의 id를 B 토큰으로 `GET`·`PUT`·`DELETE`하여 모두 `404` 또는 권한 오류인지 확인한다.
4. JWT의 `service`가 `chartdb`가 아닌 경우 ChartDB private API가 거부되는지 확인한다.
5. 이메일/비밀번호 및 패스키 로그인, 로그아웃, 만료 JWT, WebAuthn origin 불일치를 각각 확인한다.
6. 기존 Dexie import의 승인·취소·중복·부분 실패를 확인한다.
7. Rust OpenAPI, `cargo check`/관련 테스트, ChartDB `npm run lint`와 `npm run build`를 실행한다.
8. 운영 환경에서 실제 HTTPS domain으로 WebAuthn 등록·로그인을 다시 수행한다.

## 5. 위험과 대응

| 위험 | 대응 |
| --- | --- |
| JWT를 Vite 클라이언트 저장소에 저장 | HttpOnly cookie + same-origin proxy를 기본으로 하고 `localStorage` 저장을 금지한다. |
| 다른 사용자 데이터 노출 | repository의 모든 조회·갱신·삭제에 claim 기반 owner 조건을 강제하고 교차 계정 통합 테스트를 둔다. |
| WebAuthn 배포 후 origin 불일치 | 도메인 확정 전 등록을 배포하지 않고, RP ID·allowed origins·TLS를 S01에서 검증한다. |
| Dexie 하위 테이블을 API로 분해하며 변경이 누락 | `Diagram` 전체 JSON 문서를 저장해 현행 도메인 구조와 ID를 보존한다. |
| CORS 설정 누락 | 같은 origin 프록시를 우선하며, 별도 origin일 때는 allowlist 검증을 릴리스 게이트에 포함한다. |
| 저장 충돌로 최근 변경 소실 | `updated_at` 기반 409을 먼저 제공하고 자동 병합은 후속 요구가 생길 때만 추가한다. |

## 6. 실행 상태

- 상태: `sql_ready_for_application`
- 완료: 현행 프론트 저장 경계, nyaa 인증 패턴, Rust 공통 인증·WebAuthn·라우팅·CORS 제약 확인, API 계약 초안·계획 작성, 선행 DB 스키마 SQL 작성.
- 다음 작업: 1단계 S01의 운영 도메인·프록시 방식을 확정하고 S03·S06까지 로그인 서비스를 완료한다. 이후 `sql/chartdb.sql`을 적용한 뒤 2단계 S02를 시작한다.
