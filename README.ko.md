<h1 align="center">
  <a href="https://chartdb.io#gh-light-mode-only">
    <img src="https://github.com/chartdb/chartdb/blob/main/src/assets/logo-light.png" width="400" height="70" alt="ChartDB">
  </a>
  <a href="https://chartdb.io##gh-dark-mode-only">
    <img src="https://github.com/chartdb/chartdb/blob/main/src/assets/logo-dark.png" width="400" height="70" alt="ChartDB">
  </a>
</h1>

<p align="center">
  <a href="./README.md">English</a> · <b>한국어</b>
</p>

<p align="center">
  <b>계정 기반의 비공개 데이터베이스 다이어그램 편집기</b>
</p>

<p align="center">
  <img width="700" src="./public/chartdb.png" alt="ChartDB 편집기">
</p>

## ChartDB

ChartDB는 웹 기반 데이터베이스 다이어그램 편집기입니다. Smart Query로 스키마를 가져오고, 다이어그램을 편집하거나 SQL을 내보낼 수 있습니다. 이 배포판은 로그인한 계정에 다이어그램을 안전하게 귀속하는 폐쇄형 서비스입니다.

### 주요 기능

- **스키마 가져오기**: 한 번의 Smart Query로 데이터베이스 스키마를 JSON으로 가져와 시각화합니다.
- **대화형 편집**: 테이블, 필드, 관계, 영역, 메모와 사용자 정의 타입을 편집합니다.
- **SQL 내보내기**: 대상 데이터베이스 방언에 맞는 DDL을 생성합니다.
- **AI 지원 내보내기**: OpenAI 또는 사용자 지정 추론 서버를 이용해 SQL 변환을 지원합니다.

### 계정 및 백엔드 연동

이 서비스의 모든 앱 경로는 ChartDB 계정 세션이 있어야 접근할 수 있습니다.

- **로그인과 패스키**: 이메일/비밀번호 또는 WebAuthn 패스키로 로그인합니다. 계정 메뉴에서 비밀번호 변경, 패스키 등록, 별칭 설정과 삭제를 할 수 있습니다.
- **계정별 저장소**: 다이어그램 메타데이터, 테이블, 관계, 의존성, 영역, 사용자 정의 타입, 메모, 필터와 설정은 `synol-backend-rust` API를 통해 로그인 계정별로 저장됩니다.
- **정규화된 저장**: 테이블이나 관계 하나를 편집해도 다이어그램 전체 문서를 다시 저장하지 않고 해당 엔터티만 저장합니다.
- **개발 프록시**: `CHARTDB_BACKEND_URL`로 Vite의 `/api` 프록시 대상 백엔드를 지정합니다. 이 값은 개발 서버용 설정이므로 `VITE_` 접두사를 사용하지 않습니다.
- **Gauthory OAuth2**: 런타임 환경 변수 `GAUTHORY_ENABLED=true`일 때만 `/config.js`를 통해 Gauthory 로그인 버튼과 callback의 handoff API 호출을 사용합니다. 미설정 또는 `false`이면 둘 다 비활성화되며, 실제 provider/service 활성화 여부는 Synol DB 설정이 결정합니다.

시작 전에 백엔드에 `chartdb` 서비스가 설정되어 있어야 하며, ChartDB origin을 CORS와 WebAuthn 허용 origin에 추가하고 `synol-backend-rust/sql/chartdb.sql`을 운영 데이터베이스에 적용해야 합니다.

### 지원 데이터베이스

- PostgreSQL, Supabase, Timescale
- MySQL, SQL Server, MariaDB
- SQLite, Cloudflare D1
- CockroachDB, ClickHouse

## 시작하기

### 로컬 개발

```bash
npm install
CHARTDB_BACKEND_URL=http://localhost:8080 \
npm run dev
```

### 프로덕션 빌드

```bash
npm install
npm run build
```

### Docker 실행

`BACKEND_URL`은 컨테이너에서 접근 가능한 `synol-backend-rust` 주소여야 합니다.

```bash
docker build -t chartdb .
docker run \
  -e BACKEND_URL=http://host.docker.internal:8080 \
  -e OPENAI_API_KEY=<YOUR_OPEN_AI_KEY> \
  -p 8080:80 chartdb
```

### 사용자 지정 추론 서버

```bash
docker run \
  -e BACKEND_URL=http://host.docker.internal:8080 \
  -e OPENAI_API_ENDPOINT=<YOUR_ENDPOINT> \
  -e LLM_MODEL_NAME=<YOUR_MODEL_NAME> \
  -p 8080:80 chartdb
```

분석 기능은 실행 시 `-e DISABLE_ANALYTICS=true`로 비활성화할 수 있습니다.

## 참고

- API 프록시 대상은 개발 환경에서 `CHARTDB_BACKEND_URL`로 설정합니다.
- Docker/Nginx 프록시 대상은 실행 환경에서 `BACKEND_URL`로 설정합니다.
- 패스키를 사용하려면 백엔드의 RP ID와 허용 origin이 실제 접속 도메인과 일치해야 합니다.

## 라이선스

ChartDB는 [GNU Affero General Public License v3.0](./LICENSE)로 배포됩니다.
