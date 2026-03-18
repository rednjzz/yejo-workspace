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
