# Authentication Pages Design Spec

## Overview

기존 ERB 기반 로그인/비밀번호 재설정 페이지를 Inertia + React + shadcn/ui로 전환하고, 회원가입 페이지를 새로 추가한다.

## Pages

| 페이지 | 경로 | React 파일 | 컨트롤러 |
|--------|------|------------|----------|
| 로그인 | `/session/new` | `pages/authentication/login.tsx` | `SessionsController#new` |
| 회원가입 | `/registration/new` | `pages/authentication/register.tsx` | `RegistrationsController#new` |
| 비밀번호 찾기 | `/passwords/new` | `pages/authentication/forgot-password.tsx` | `PasswordsController#new` |
| 비밀번호 재설정 | `/passwords/:token/edit` | `pages/authentication/reset-password.tsx` | `PasswordsController#edit` |

## Approach

Inertia 전환 방식. 기존 백엔드 인증 로직(has_secure_password, Authentication concern, 쿠키 기반 세션)을 그대로 활용하고, 렌더링만 ERB에서 Inertia로 변경한다.

## Backend Changes

### 기존 컨트롤러 수정

**SessionsController:**
- `new` 액션: `render inertia: 'authentication/login'`
- `create` 액션: 인증 성공 시 `redirect_to root_path`, 실패 시 `redirect_to new_session_path` with flash error

**PasswordsController:**
- `new` 액션: `render inertia: 'authentication/forgot-password'`
- `edit` 액션: `render inertia: 'authentication/reset-password'`, token prop 전달
- `create`/`update`: 기존 로직 유지, redirect 대상만 조정

### 새 컨트롤러

**RegistrationsController:**
- `new`: `render inertia: 'authentication/register'`
- `create`: User 생성 → 자동 로그인 (`start_new_session_for`) → `redirect_to root_path`
- 유효성 검증 실패 시 Inertia `redirect_back` with errors
- `allow_unauthenticated_access` 적용

### Routes

```ruby
resource :session
resource :registration, only: [:new, :create]
resources :passwords, param: :token
```

### Error Handling

- 서버 에러 (인증 실패 등): flash 메시지 → Inertia shared data로 전달
- 유효성 검증 에러: Inertia 표준 errors prop으로 필드별 전달

## Frontend Structure

### 디렉토리

```
app/frontend/
├── components/
│   ├── layouts/
│   │   └── auth-layout.tsx       # 인증 페이지 공통 레이아웃
│   └── ui/
│       ├── button.tsx            # (기존)
│       ├── card.tsx              # shadcn/ui card
│       ├── input.tsx             # shadcn/ui input
│       ├── label.tsx             # shadcn/ui label
│       └── alert.tsx             # shadcn/ui alert
└── pages/
    └── authentication/
        ├── login.tsx
        ├── register.tsx
        ├── forgot-password.tsx
        └── reset-password.tsx
```

### shadcn/ui Components (추가 설치)

- `card` — 중앙 카드 레이아웃
- `input` — 폼 입력 필드
- `label` — 필드 라벨
- `alert` — 에러 배너

### AuthLayout

화면 중앙에 카드를 배치하는 공통 레이아웃 컴포넌트.

```
┌──────────────────────────────┐
│         (중앙 정렬)           │
│   ┌──────────────────────┐   │
│   │     Card Header      │   │
│   │   (제목 + 설명)       │   │
│   ├──────────────────────┤   │
│   │     Card Content     │   │
│   │   (폼 필드들)         │   │
│   ├──────────────────────┤   │
│   │     Card Footer      │   │
│   │   (링크들)            │   │
│   └──────────────────────┘   │
└──────────────────────────────┘
```

### Form Handling

- Inertia `useForm` 훅 사용
- `form.post('/session')` 등으로 제출
- `form.errors` 객체로 필드별 에러 표시
- flash 메시지는 `usePage().props.flash`로 접근하여 상단 Alert 배너 표시

### Page Details

**로그인 (login.tsx):**
- 필드: 이메일, 비밀번호
- 버튼: "로그인"
- 링크: "비밀번호를 잊으셨나요?" → `/passwords/new`, "회원가입" → `/registration/new`

**회원가입 (register.tsx):**
- 필드: 이메일, 비밀번호, 비밀번호 확인
- 버튼: "회원가입"
- 링크: "이미 계정이 있으신가요? 로그인" → `/session/new`

**비밀번호 찾기 (forgot-password.tsx):**
- 필드: 이메일
- 버튼: "재설정 링크 보내기"
- 링크: "로그인으로 돌아가기" → `/session/new`

**비밀번호 재설정 (reset-password.tsx):**
- Props: `token` (URL 파라미터)
- 필드: 새 비밀번호, 비밀번호 확인
- 버튼: "비밀번호 변경"

## Design

- 심플 중앙 카드형 디자인
- shadcn/ui Radix Mira 스타일, neutral 베이스 컬러
- 반응형 — 모바일에서는 카드가 전체 너비
- 에러: 서버 에러는 카드 상단 Alert 배너, 필드 에러는 인라인 메시지
