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
