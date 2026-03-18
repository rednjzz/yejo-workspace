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
