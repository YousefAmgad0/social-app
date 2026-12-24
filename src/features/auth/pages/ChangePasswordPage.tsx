import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'

import { useChangePassword } from '@/features/auth/hooks/useChangePassword'
import {
  changePasswordSchema,
  type ChangePasswordFormValues,
} from '@/features/auth/schemas/changePasswordSchema'
import useDocumentTitle from '@/shared/hooks/useDocumentTitle'
import { isNetworkError } from '@/shared/lib/networkError'

function ChangePasswordPage() {
  useDocumentTitle('Change Password')

  const navigate = useNavigate()
  const changePasswordMutation = useChangePassword()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      password: '',
      newPassword: '',
      confirmNewPassword: '',
    },
  })

  function onSubmit(values: ChangePasswordFormValues) {
    changePasswordMutation.mutate(
      {
        password: values.password,
        newPassword: values.newPassword,
      },
      {
        onSuccess: () => {
          toast.success('Password changed successfully')
          navigate('/settings', { replace: true })
        },
        onError: (error) => {
          if (isNetworkError(error)) {
            return
          }

          toast.error('Failed to change password. Please try again.')
        },
      },
    )
  }

  return (
    <section className="mx-auto max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Change Password
        </h1>

        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Update your password to keep your account secure.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-950 sm:p-8">
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-5"
        >
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Current Password
            </label>

            <input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your current password"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'password-error' : undefined}
              {...register('password')}
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:ring-indigo-500/20"
            />

            {errors.password && (
              <p
                id="password-error"
                role="alert"
                className="mt-1 text-sm text-red-600"
              >
                {errors.password.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="newPassword"
              className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              New Password
            </label>

            <input
              id="newPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Enter your new password"
              aria-invalid={Boolean(errors.newPassword)}
              aria-describedby={
                errors.newPassword ? 'newPassword-error' : undefined
              }
              {...register('newPassword')}
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:ring-indigo-500/20"
            />

            {errors.newPassword && (
              <p
                id="newPassword-error"
                role="alert"
                className="mt-1 text-sm text-red-600"
              >
                {errors.newPassword.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="confirmNewPassword"
              className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Confirm New Password
            </label>

            <input
              id="confirmNewPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Confirm your new password"
              aria-invalid={Boolean(errors.confirmNewPassword)}
              aria-describedby={
                errors.confirmNewPassword
                  ? 'confirmNewPassword-error'
                  : undefined
              }
              {...register('confirmNewPassword')}
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:ring-indigo-500/20"
            />

            {errors.confirmNewPassword && (
              <p
                id="confirmNewPassword-error"
                role="alert"
                className="mt-1 text-sm text-red-600"
              >
                {errors.confirmNewPassword.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={changePasswordMutation.isPending}
            className="w-full rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {changePasswordMutation.isPending
              ? 'Changing Password...'
              : 'Change Password'}
          </button>
        </form>

        <div className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-700">
          <Link
            to="/settings"
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
          >
            Back to Settings
          </Link>
        </div>
      </div>
    </section>
  )
}

export default ChangePasswordPage
