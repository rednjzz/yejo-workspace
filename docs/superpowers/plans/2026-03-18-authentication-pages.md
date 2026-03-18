# Authentication Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** ERB 기반 인증 페이지를 Inertia + React + shadcn/ui로 전환하고 회원가입 기능을 추가한다.

**Architecture:** 기존 Rails 인증 백엔드(has_secure_password, Authentication concern)를 유지하면서, 컨트롤러의 렌더링만 ERB에서 Inertia로 변경한다. 프론트엔드는 React + shadcn/ui 컴포넌트로 구성하며, Inertia `useForm` 훅으로 폼 상태를 관리한다.

**Tech Stack:** Rails 8.1, Inertia Rails, React 19, shadcn/ui (radix-mira), Tailwind CSS 4, TypeScript

**Spec:** `docs/superpowers/specs/2026-03-18-authentication-pages-design.md`

---

## File Structure

### 신규 생성
- `app/frontend/pages/authentication/login.tsx` — 로그인 페이지
- `app/frontend/pages/authentication/register.tsx` — 회원가입 페이지
- `app/frontend/pages/authentication/forgot-password.tsx` — 비밀번호 찾기 페이지
- `app/frontend/pages/authentication/reset-password.tsx` — 비밀번호 재설정 페이지
- `app/frontend/components/layouts/auth-layout.tsx` — 인증 페이지 공통 레이아웃
- `app/frontend/components/ui/card.tsx` — shadcn/ui card (CLI 설치)
- `app/frontend/components/ui/input.tsx` — shadcn/ui input (CLI 설치)
- `app/frontend/components/ui/label.tsx` — shadcn/ui label (CLI 설치)
- `app/frontend/components/ui/alert.tsx` — shadcn/ui alert (CLI 설치)
- `app/controllers/registrations_controller.rb` — 회원가입 컨트롤러
- `test/controllers/registrations_controller_test.rb` — 회원가입 테스트

### 수정
- `app/controllers/inertia_controller.rb` — flash shared data 설정
- `app/controllers/sessions_controller.rb` — Inertia 렌더링, 한국어 메시지
- `app/controllers/passwords_controller.rb` — Inertia 렌더링, 한국어 메시지
- `app/models/user.rb` — email uniqueness validation 추가
- `config/routes.rb` — registration 라우트 추가
- `test/controllers/sessions_controller_test.rb` — flash 메시지 한국어 반영
- `test/controllers/passwords_controller_test.rb` — Inertia 호환 테스트로 전환

### 삭제
- `app/views/sessions/new.html.erb` — ERB 로그인 페이지
- `app/views/passwords/new.html.erb` — ERB 비밀번호 찾기 페이지
- `app/views/passwords/edit.html.erb` — ERB 비밀번호 재설정 페이지

---

## Task 1: Inertia Shared Data 설정

**Files:**
- Modify: `app/controllers/inertia_controller.rb`

- [ ] **Step 1: InertiaController에 flash shared data 추가**

`app/controllers/inertia_controller.rb`를 다음과 같이 수정:

```ruby
# frozen_string_literal: true

class InertiaController < ApplicationController
  # Share data with all Inertia responses
  # see https://inertia-rails.dev/guide/shared-data
  inertia_share flash: -> { flash.to_hash }
end
```

- [ ] **Step 2: 서버 부팅 확인**

Run: `bin/rails runner "puts 'OK'"`
Expected: `OK` (서버 설정 에러 없음)

- [ ] **Step 3: Commit**

```bash
git add app/controllers/inertia_controller.rb
git commit -m "feat: Inertia shared data에 flash 메시지 전달 설정"
```

---

## Task 2: shadcn/ui 컴포넌트 설치

**Files:**
- Create: `app/frontend/components/ui/card.tsx` (CLI 설치)
- Create: `app/frontend/components/ui/input.tsx` (CLI 설치)
- Create: `app/frontend/components/ui/label.tsx` (CLI 설치)
- Create: `app/frontend/components/ui/alert.tsx` (CLI 설치)

- [ ] **Step 1: shadcn/ui 컴포넌트 설치**

Run: `npx shadcn@latest add card input label alert --yes`

- [ ] **Step 2: 설치 확인**

Run: `ls app/frontend/components/ui/`
Expected: `alert.tsx  button.tsx  card.tsx  input.tsx  label.tsx` (5개 파일)

- [ ] **Step 3: Commit**

```bash
git add app/frontend/components/ui/
git commit -m "feat: shadcn/ui card, input, label, alert 컴포넌트 설치"
```

---

## Task 3: AuthLayout 공통 컴포넌트

**Files:**
- Create: `app/frontend/components/layouts/auth-layout.tsx`

- [ ] **Step 1: AuthLayout 컴포넌트 작성**

`app/frontend/components/layouts/auth-layout.tsx`:

```tsx
import type { ReactNode } from 'react'
import { usePage } from '@inertiajs/react'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface AuthLayoutProps {
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
}

export function AuthLayout({ title, description, children, footer }: AuthLayoutProps) {
  const { flash } = usePage().props

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardContent>
          {flash?.alert && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{flash.alert}</AlertDescription>
            </Alert>
          )}
          {flash?.notice && (
            <Alert className="mb-4">
              <AlertDescription>{flash.notice}</AlertDescription>
            </Alert>
          )}
          {children}
        </CardContent>
        {footer && <CardFooter className="justify-center">{footer}</CardFooter>}
      </Card>
    </div>
  )
}
```

- [ ] **Step 2: TypeScript 컴파일 확인**

Run: `npx tsc --noEmit`
Expected: 에러 없음

- [ ] **Step 3: Commit**

```bash
git add app/frontend/components/layouts/auth-layout.tsx
git commit -m "feat: AuthLayout 공통 레이아웃 컴포넌트 추가"
```

---

## Task 4: 로그인 페이지 (프론트엔드)

**Files:**
- Create: `app/frontend/pages/authentication/login.tsx`

- [ ] **Step 1: 로그인 페이지 컴포넌트 작성**

`app/frontend/pages/authentication/login.tsx`:

```tsx
import { useForm, Link } from '@inertiajs/react'
import type { FormEvent } from 'react'
import { AuthLayout } from '@/components/layouts/auth-layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function Login() {
  const form = useForm({
    email_address: '',
    password: '',
  })

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    form.post('/session')
  }

  return (
    <AuthLayout
      title="로그인"
      description="이메일과 비밀번호를 입력해주세요"
      footer={
        <div className="flex flex-col items-center gap-2 text-sm">
          <Link href="/passwords/new" className="text-muted-foreground hover:text-foreground">
            비밀번호를 잊으셨나요?
          </Link>
          <Link href="/registration/new" className="text-muted-foreground hover:text-foreground">
            회원가입
          </Link>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email_address">이메일</Label>
          <Input
            id="email_address"
            type="email"
            value={form.data.email_address}
            onChange={(e) => form.setData('email_address', e.target.value)}
            autoComplete="email"
            autoFocus
          />
          {form.errors.email_address && (
            <p className="text-sm text-destructive">{form.errors.email_address}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">비밀번호</Label>
          <Input
            id="password"
            type="password"
            value={form.data.password}
            onChange={(e) => form.setData('password', e.target.value)}
            autoComplete="current-password"
          />
          {form.errors.password && (
            <p className="text-sm text-destructive">{form.errors.password}</p>
          )}
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={form.processing}>
          로그인
        </Button>
      </form>
    </AuthLayout>
  )
}
```

- [ ] **Step 2: TypeScript 컴파일 확인**

Run: `npx tsc --noEmit`
Expected: 에러 없음

- [ ] **Step 3: Commit**

```bash
git add app/frontend/pages/authentication/login.tsx
git commit -m "feat: 로그인 페이지 React 컴포넌트 추가"
```

---

## Task 5: SessionsController Inertia 전환

**Files:**
- Modify: `app/controllers/sessions_controller.rb`
- Delete: `app/views/sessions/new.html.erb`
- Modify: `test/controllers/sessions_controller_test.rb`

- [ ] **Step 1: 기존 테스트 실행하여 현재 상태 확인**

Run: `bin/rails test test/controllers/sessions_controller_test.rb`
Expected: 모든 테스트 PASS

- [ ] **Step 2: SessionsController 수정**

`app/controllers/sessions_controller.rb`:

```ruby
class SessionsController < ApplicationController
  allow_unauthenticated_access only: %i[ new create ]
  rate_limit to: 10, within: 3.minutes, only: :create, with: -> { redirect_to new_session_path, alert: "잠시 후 다시 시도해주세요." }

  def new
    render inertia: 'authentication/login'
  end

  def create
    if user = User.authenticate_by(params.permit(:email_address, :password))
      start_new_session_for user
      redirect_to after_authentication_url
    else
      redirect_to new_session_path, alert: "이메일 또는 비밀번호를 확인해주세요."
    end
  end

  def destroy
    terminate_session
    redirect_to new_session_path, status: :see_other
  end
end
```

- [ ] **Step 3: ERB 파일 삭제**

Run: `rm app/views/sessions/new.html.erb`

- [ ] **Step 4: 테스트 업데이트 — flash 메시지 한국어 반영**

`test/controllers/sessions_controller_test.rb`:

```ruby
require "test_helper"

class SessionsControllerTest < ActionDispatch::IntegrationTest
  setup { @user = User.take }

  test "new" do
    get new_session_path
    assert_response :success
  end

  test "create with valid credentials" do
    post session_path, params: { email_address: @user.email_address, password: "password" }

    assert_redirected_to root_path
    assert cookies[:session_id]
  end

  test "create with invalid credentials" do
    post session_path, params: { email_address: @user.email_address, password: "wrong" }

    assert_redirected_to new_session_path
    assert_equal "이메일 또는 비밀번호를 확인해주세요.", flash[:alert]
    assert_nil cookies[:session_id]
  end

  test "destroy" do
    sign_in_as(User.take)

    delete session_path

    assert_redirected_to new_session_path
    assert_empty cookies[:session_id]
  end
end
```

- [ ] **Step 5: 테스트 실행**

Run: `bin/rails test test/controllers/sessions_controller_test.rb`
Expected: 모든 테스트 PASS

- [ ] **Step 6: Commit**

```bash
git add app/controllers/sessions_controller.rb test/controllers/sessions_controller_test.rb
git rm app/views/sessions/new.html.erb
git commit -m "feat: SessionsController Inertia 전환 및 한국어 메시지"
```

---

## Task 6: 회원가입 페이지 (프론트엔드)

**Files:**
- Create: `app/frontend/pages/authentication/register.tsx`

- [ ] **Step 1: 회원가입 페이지 컴포넌트 작성**

`app/frontend/pages/authentication/register.tsx`:

```tsx
import { useForm, Link } from '@inertiajs/react'
import type { FormEvent } from 'react'
import { AuthLayout } from '@/components/layouts/auth-layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function Register() {
  const form = useForm({
    email_address: '',
    password: '',
    password_confirmation: '',
  })

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    form.post('/registration')
  }

  return (
    <AuthLayout
      title="회원가입"
      description="새 계정을 만들어주세요"
      footer={
        <Link href="/session/new" className="text-sm text-muted-foreground hover:text-foreground">
          이미 계정이 있으신가요? 로그인
        </Link>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email_address">이메일</Label>
          <Input
            id="email_address"
            type="email"
            value={form.data.email_address}
            onChange={(e) => form.setData('email_address', e.target.value)}
            autoComplete="email"
            autoFocus
          />
          {form.errors.email_address && (
            <p className="text-sm text-destructive">{form.errors.email_address}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">비밀번호</Label>
          <Input
            id="password"
            type="password"
            value={form.data.password}
            onChange={(e) => form.setData('password', e.target.value)}
            autoComplete="new-password"
          />
          {form.errors.password && (
            <p className="text-sm text-destructive">{form.errors.password}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password_confirmation">비밀번호 확인</Label>
          <Input
            id="password_confirmation"
            type="password"
            value={form.data.password_confirmation}
            onChange={(e) => form.setData('password_confirmation', e.target.value)}
            autoComplete="new-password"
          />
          {form.errors.password_confirmation && (
            <p className="text-sm text-destructive">{form.errors.password_confirmation}</p>
          )}
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={form.processing}>
          회원가입
        </Button>
      </form>
    </AuthLayout>
  )
}
```

- [ ] **Step 2: TypeScript 컴파일 확인**

Run: `npx tsc --noEmit`
Expected: 에러 없음

- [ ] **Step 3: Commit**

```bash
git add app/frontend/pages/authentication/register.tsx
git commit -m "feat: 회원가입 페이지 React 컴포넌트 추가"
```

---

## Task 7: User 모델 validation 추가 + RegistrationsController + 라우트

**Files:**
- Modify: `app/models/user.rb`
- Create: `app/controllers/registrations_controller.rb`
- Modify: `config/routes.rb`
- Create: `test/controllers/registrations_controller_test.rb`

- [ ] **Step 0: User 모델에 email uniqueness validation 추가**

`app/models/user.rb`:

```ruby
class User < ApplicationRecord
  has_secure_password
  has_many :sessions, dependent: :destroy

  normalizes :email_address, with: ->(e) { e.strip.downcase }
  validates :email_address, presence: true, uniqueness: true
end
```

이렇게 하면 중복 이메일로 `user.save` 호출 시 DB 예외 대신 `false`를 반환하여 에러 메시지를 정상 전달할 수 있다.

- [ ] **Step 1: 테스트 작성**

`test/controllers/registrations_controller_test.rb`:

```ruby
require "test_helper"

class RegistrationsControllerTest < ActionDispatch::IntegrationTest
  test "new" do
    get new_registration_path
    assert_response :success
  end

  test "create with valid params" do
    assert_difference("User.count", 1) do
      post registration_path, params: {
        user: {
          email_address: "new@example.com",
          password: "password123",
          password_confirmation: "password123"
        }
      }
    end

    assert_redirected_to root_path
    assert cookies[:session_id]
  end

  test "create with invalid params - mismatched passwords" do
    assert_no_difference("User.count") do
      post registration_path, params: {
        user: {
          email_address: "new@example.com",
          password: "password123",
          password_confirmation: "different"
        }
      }
    end

    assert_response :redirect
  end

  test "create with duplicate email" do
    existing_user = User.take

    assert_no_difference("User.count") do
      post registration_path, params: {
        user: {
          email_address: existing_user.email_address,
          password: "password123",
          password_confirmation: "password123"
        }
      }
    end

    assert_response :redirect
  end
end
```

- [ ] **Step 2: 테스트 실행 확인 (실패해야 함)**

Run: `bin/rails test test/controllers/registrations_controller_test.rb`
Expected: FAIL (라우트 및 컨트롤러 없음)

- [ ] **Step 3: 라우트 추가**

`config/routes.rb`에 `resource :session` 다음 줄에 추가:

```ruby
resource :registration, only: [:new, :create]
```

- [ ] **Step 4: RegistrationsController 작성**

`app/controllers/registrations_controller.rb`:

```ruby
class RegistrationsController < ApplicationController
  allow_unauthenticated_access
  rate_limit to: 10, within: 3.minutes, only: :create, with: -> { redirect_to new_registration_path, alert: "잠시 후 다시 시도해주세요." }

  def new
    render inertia: 'authentication/register'
  end

  def create
    user = User.new(registration_params)

    if user.save
      start_new_session_for user
      redirect_to root_path
    else
      redirect_back_or_to new_registration_path, inertia: { errors: user.errors.messages }
    end
  end

  private

  def registration_params
    params.require(:user).permit(:email_address, :password, :password_confirmation)
  end
end
```

- [ ] **Step 5: 테스트 실행**

Run: `bin/rails test test/controllers/registrations_controller_test.rb`
Expected: 모든 테스트 PASS

- [ ] **Step 6: Commit**

```bash
git add app/models/user.rb app/controllers/registrations_controller.rb config/routes.rb test/controllers/registrations_controller_test.rb
git commit -m "feat: RegistrationsController, User validation, 회원가입 라우트 추가"
```

---

## Task 8: 비밀번호 찾기 페이지 (프론트엔드)

**Files:**
- Create: `app/frontend/pages/authentication/forgot-password.tsx`

- [ ] **Step 1: 비밀번호 찾기 페이지 컴포넌트 작성**

`app/frontend/pages/authentication/forgot-password.tsx`:

```tsx
import { useForm, Link } from '@inertiajs/react'
import type { FormEvent } from 'react'
import { AuthLayout } from '@/components/layouts/auth-layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function ForgotPassword() {
  const form = useForm({
    email_address: '',
  })

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    form.post('/passwords')
  }

  return (
    <AuthLayout
      title="비밀번호 찾기"
      description="이메일을 입력하시면 비밀번호 재설정 링크를 보내드립니다"
      footer={
        <Link href="/session/new" className="text-sm text-muted-foreground hover:text-foreground">
          로그인으로 돌아가기
        </Link>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email_address">이메일</Label>
          <Input
            id="email_address"
            type="email"
            value={form.data.email_address}
            onChange={(e) => form.setData('email_address', e.target.value)}
            autoComplete="email"
            autoFocus
          />
          {form.errors.email_address && (
            <p className="text-sm text-destructive">{form.errors.email_address}</p>
          )}
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={form.processing}>
          재설정 링크 보내기
        </Button>
      </form>
    </AuthLayout>
  )
}
```

- [ ] **Step 2: TypeScript 컴파일 확인**

Run: `npx tsc --noEmit`
Expected: 에러 없음

- [ ] **Step 3: Commit**

```bash
git add app/frontend/pages/authentication/forgot-password.tsx
git commit -m "feat: 비밀번호 찾기 페이지 React 컴포넌트 추가"
```

---

## Task 9: 비밀번호 재설정 페이지 (프론트엔드)

**Files:**
- Create: `app/frontend/pages/authentication/reset-password.tsx`

- [ ] **Step 1: 비밀번호 재설정 페이지 컴포넌트 작성**

`app/frontend/pages/authentication/reset-password.tsx`:

```tsx
import { useForm } from '@inertiajs/react'
import type { FormEvent } from 'react'
import { AuthLayout } from '@/components/layouts/auth-layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface ResetPasswordProps {
  token: string
}

export default function ResetPassword({ token }: ResetPasswordProps) {
  const form = useForm({
    password: '',
    password_confirmation: '',
  })

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    form.patch(`/passwords/${token}`)
  }

  return (
    <AuthLayout
      title="비밀번호 재설정"
      description="새 비밀번호를 입력해주세요"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="password">새 비밀번호</Label>
          <Input
            id="password"
            type="password"
            value={form.data.password}
            onChange={(e) => form.setData('password', e.target.value)}
            autoComplete="new-password"
            autoFocus
          />
          {form.errors.password && (
            <p className="text-sm text-destructive">{form.errors.password}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password_confirmation">비밀번호 확인</Label>
          <Input
            id="password_confirmation"
            type="password"
            value={form.data.password_confirmation}
            onChange={(e) => form.setData('password_confirmation', e.target.value)}
            autoComplete="new-password"
          />
          {form.errors.password_confirmation && (
            <p className="text-sm text-destructive">{form.errors.password_confirmation}</p>
          )}
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={form.processing}>
          비밀번호 변경
        </Button>
      </form>
    </AuthLayout>
  )
}
```

- [ ] **Step 2: TypeScript 컴파일 확인**

Run: `npx tsc --noEmit`
Expected: 에러 없음

- [ ] **Step 3: Commit**

```bash
git add app/frontend/pages/authentication/reset-password.tsx
git commit -m "feat: 비밀번호 재설정 페이지 React 컴포넌트 추가"
```

---

## Task 10: PasswordsController Inertia 전환

**Files:**
- Modify: `app/controllers/passwords_controller.rb`
- Delete: `app/views/passwords/new.html.erb`
- Delete: `app/views/passwords/edit.html.erb`
- Modify: `test/controllers/passwords_controller_test.rb`

- [ ] **Step 1: 기존 테스트 실행**

Run: `bin/rails test test/controllers/passwords_controller_test.rb`
Expected: 모든 테스트 PASS

- [ ] **Step 2: PasswordsController 수정**

`app/controllers/passwords_controller.rb`:

```ruby
class PasswordsController < ApplicationController
  allow_unauthenticated_access
  before_action :set_user_by_token, only: %i[ edit update ]
  rate_limit to: 10, within: 3.minutes, only: :create, with: -> { redirect_to new_password_path, alert: "잠시 후 다시 시도해주세요." }

  def new
    render inertia: 'authentication/forgot-password'
  end

  def create
    if user = User.find_by(email_address: params[:email_address])
      PasswordsMailer.reset(user).deliver_later
    end

    redirect_to new_session_path, notice: "비밀번호 재설정 안내 이메일을 발송했습니다 (해당 이메일 계정이 존재하는 경우)."
  end

  def edit
    render inertia: 'authentication/reset-password', props: { token: params[:token] }
  end

  def update
    if @user.update(params.permit(:password, :password_confirmation))
      @user.sessions.destroy_all
      redirect_to new_session_path, notice: "비밀번호가 변경되었습니다."
    else
      redirect_to edit_password_path(params[:token]), alert: "비밀번호가 일치하지 않습니다."
    end
  end

  private
    def set_user_by_token
      @user = User.find_by_password_reset_token!(params[:token])
    rescue ActiveSupport::MessageVerifier::InvalidSignature
      redirect_to new_password_path, alert: "비밀번호 재설정 링크가 유효하지 않거나 만료되었습니다."
    end
end
```

- [ ] **Step 3: ERB 파일 삭제**

Run: `rm app/views/passwords/new.html.erb app/views/passwords/edit.html.erb`

- [ ] **Step 4: 테스트 전면 재작성 — Inertia 호환 + 한국어 메시지**

기존 테스트는 `follow_redirect!` + `assert_select` 패턴을 사용하는데, Inertia 응답에서는 ERB HTML이 아니므로 동작하지 않는다. flash 직접 검증 방식으로 변경한다.

`test/controllers/passwords_controller_test.rb`:

```ruby
require "test_helper"

class PasswordsControllerTest < ActionDispatch::IntegrationTest
  setup { @user = User.take }

  test "new" do
    get new_password_path
    assert_response :success
  end

  test "create" do
    post passwords_path, params: { email_address: @user.email_address }
    assert_enqueued_email_with PasswordsMailer, :reset, args: [ @user ]
    assert_redirected_to new_session_path
    assert_match "비밀번호 재설정 안내", flash[:notice]
  end

  test "create for an unknown user redirects but sends no mail" do
    post passwords_path, params: { email_address: "missing-user@example.com" }
    assert_enqueued_emails 0
    assert_redirected_to new_session_path
    assert_match "비밀번호 재설정 안내", flash[:notice]
  end

  test "edit" do
    get edit_password_path(@user.password_reset_token)
    assert_response :success
  end

  test "edit with invalid password reset token" do
    get edit_password_path("invalid token")
    assert_redirected_to new_password_path
    assert_match "유효하지 않거나 만료", flash[:alert]
  end

  test "update" do
    assert_changes -> { @user.reload.password_digest } do
      put password_path(@user.password_reset_token), params: { password: "newpassword", password_confirmation: "newpassword" }
      assert_redirected_to new_session_path
    end
    assert_match "비밀번호가 변경", flash[:notice]
  end

  test "update with non matching passwords" do
    token = @user.password_reset_token
    assert_no_changes -> { @user.reload.password_digest } do
      put password_path(token), params: { password: "no", password_confirmation: "match" }
      assert_redirected_to edit_password_path(token)
    end
    assert_match "일치하지 않습니다", flash[:alert]
  end
end
```

- [ ] **Step 5: 테스트 실행**

Run: `bin/rails test test/controllers/passwords_controller_test.rb`
Expected: 모든 테스트 PASS

- [ ] **Step 6: Commit**

```bash
git add app/controllers/passwords_controller.rb
git rm app/views/passwords/new.html.erb app/views/passwords/edit.html.erb
git add test/controllers/passwords_controller_test.rb
git commit -m "feat: PasswordsController Inertia 전환 및 한국어 메시지"
```

---

## Task 11: 전체 테스트 및 동작 확인

**Files:** (수정 없음 — 검증만)

- [ ] **Step 1: 전체 테스트 실행**

Run: `bin/rails test`
Expected: 모든 테스트 PASS

- [ ] **Step 2: TypeScript 컴파일 확인**

Run: `npx tsc --noEmit`
Expected: 에러 없음

- [ ] **Step 3: Vite 빌드 확인**

Run: `npx vite build`
Expected: 빌드 성공

- [ ] **Step 4: 수동 확인 (개발 서버)**

개발 서버 실행 후 다음 경로 확인:
- `http://localhost:3000/session/new` — 로그인 페이지
- `http://localhost:3000/registration/new` — 회원가입 페이지
- `http://localhost:3000/passwords/new` — 비밀번호 찾기 페이지
