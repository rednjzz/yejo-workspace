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

### Inertia Shared Data 설정

`InertiaController`에서 flash 메시지를 shared data로 전달:

```ruby
inertia_share flash: -> { flash.to_hash }
```

이를 통해 프론트엔드에서 `usePage().props.flash`로 flash 메시지에 접근 가능.

### 기존 컨트롤러 수정

**SessionsController:**
- `new` 액션: `render inertia: 'authentication/login'`
- `create` 액션: 인증 성공 시 `redirect_to root_path`, 실패 시 `redirect_to new_session_path` with flash alert
- 기존 rate_limit 유지, 메시지를 한국어로 변경

**PasswordsController:**
- `new` 액션: `render inertia: 'authentication/forgot-password'`
- `edit` 액션: `render inertia: 'authentication/reset-password'`, token prop 전달
- `create`: 이메일 발송 후 `redirect_to new_session_path` with flash notice
- `update`: 기존 로직 유지
- 메시지를 한국어로 변경

### 새 컨트롤러

**RegistrationsController:**
- `allow_unauthenticated_access` 적용
- `rate_limit to: 10, within: 3.minutes, only: :create`
- `new`: `render inertia: 'authentication/register'`
- `create`:
  - Strong params: `params.require(:user).permit(:email_address, :password, :password_confirmation)`
  - User 생성 → `start_new_session_for(user)` → `redirect_to root_path`
  - 유효성 검증 실패 시: `redirect_back_or_to new_registration_path, inertia: { errors: user.errors.messages }` (Inertia 표준 방식)

### Routes (추가)

```ruby
resource :registration, only: [:new, :create]
```

기존 `resource :session`, `resources :passwords, param: :token`은 유지.

### Validation Errors 전달 방식

Inertia Rails 표준 패턴 사용:
- `redirect_back_or_to` 호출 시 `inertia: { errors: ... }` 옵션으로 에러 전달
- 프론트엔드에서 `usePage().props.errors`로 필드별 에러 접근
- 서버 에러(인증 실패 등)는 flash → shared data → `usePage().props.flash.alert`로 표시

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

### TypeScript Types

```typescript
// Flash data
interface FlashData {
  alert?: string
  notice?: string
}

// 각 페이지 props
interface LoginPageProps {
  flash: FlashData
  errors: { email_address?: string[]; password?: string[] }
}

interface RegisterPageProps {
  flash: FlashData
  errors: { email_address?: string[]; password?: string[]; password_confirmation?: string[] }
}

interface ForgotPasswordPageProps {
  flash: FlashData
  errors: { email_address?: string[] }
}

interface ResetPasswordPageProps {
  token: string
  flash: FlashData
  errors: { password?: string[]; password_confirmation?: string[] }
}
```

### AuthLayout

화면 중앙에 카드를 배치하는 공통 레이아웃 컴포넌트.

Props:
- `title: string` — 카드 헤더 제목
- `description?: string` — 카드 헤더 설명
- `children: ReactNode` — 카드 콘텐츠 (폼)
- `footer?: ReactNode` — 카드 푸터 (링크들)

```
┌──────────────────────────────┐
│         (중앙 정렬)           │
│   ┌──────────────────────┐   │
│   │     Card Header      │   │
│   │   (title + desc)     │   │
│   ├──────────────────────┤   │
│   │     Card Content     │   │
│   │   (children)         │   │
│   ├──────────────────────┤   │
│   │     Card Footer      │   │
│   │   (footer)           │   │
│   └──────────────────────┘   │
└──────────────────────────────┘
```

반응형: `max-w-md` 기본, 모바일에서는 `w-full`.

### Form Handling

- Inertia `useForm` 훅 사용
- `form.post('/session')` 등으로 제출
- `form.processing` 상태로 버튼 비활성화 (중복 제출 방지)
- `form.errors` 객체로 필드별 인라인 에러 표시
- flash 메시지는 `usePage().props.flash`로 접근하여 상단 Alert 배너 표시

### Page Details

**로그인 (login.tsx):**
- 필드: 이메일, 비밀번호
- 버튼: "로그인" (processing 시 비활성화)
- 링크: "비밀번호를 잊으셨나요?" → `/passwords/new`, "회원가입" → `/registration/new`

**회원가입 (register.tsx):**
- 필드: 이메일, 비밀번호, 비밀번호 확인
- 버튼: "회원가입" (processing 시 비활성화)
- 링크: "이미 계정이 있으신가요? 로그인" → `/session/new`

**비밀번호 찾기 (forgot-password.tsx):**
- 필드: 이메일
- 버튼: "재설정 링크 보내기" (processing 시 비활성화)
- 링크: "로그인으로 돌아가기" → `/session/new`
- 이메일 발송 성공 시 로그인 페이지로 이동, flash notice로 안내 메시지 표시

**비밀번호 재설정 (reset-password.tsx):**
- Props: `token` (URL 파라미터)
- 필드: 새 비밀번호, 비밀번호 확인
- 버튼: "비밀번호 변경" (processing 시 비활성화)

## Design

- 심플 중앙 카드형 디자인
- shadcn/ui Radix Mira 스타일, neutral 베이스 컬러
- 반응형 — 모바일에서는 카드가 전체 너비
- 에러: 서버 에러는 카드 상단 Alert (destructive variant) 배너, 필드 에러는 인라인 메시지
- 로딩: 폼 제출 중 버튼 비활성화 + 로딩 상태 표시
- UI 텍스트는 한국어로 표시
