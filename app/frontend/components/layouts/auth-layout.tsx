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
