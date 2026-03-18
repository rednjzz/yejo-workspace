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
