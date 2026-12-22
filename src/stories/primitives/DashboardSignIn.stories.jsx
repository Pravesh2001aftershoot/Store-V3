import { Route, Routes } from 'react-router-dom'
import { AuthScreen } from '../../photographer-dashboard/auth/AuthPage'
import { HIDE_THEME } from '../../../.storybook/theme'

// The photographer dashboard's pretend sign-in (photographer-dashboard/auth): sign in, create an account and
// reset the password. Built from Field (xl), Button (2xl; outline for Google, link for the switches) and Alert.
// The links between the three screens work here. Signing in for real only happens in the app (/sign-in).

export default {
  title: 'Primitives/Dashboard sign-in',
  component: AuthScreen,
  parameters: { layout: 'fullscreen' },
  args: { mode: 'sign-in' },
  argTypes: { ...HIDE_THEME, mode: { control: 'inline-radio', options: ['sign-in', 'sign-up', 'forgot'] } },
  render: ({ mode }) => (
    <Routes>
      <Route path="/sign-in" element={<AuthScreen mode="sign-in" />} />
      <Route path="/sign-up" element={<AuthScreen mode="sign-up" />} />
      <Route path="/forgot-password" element={<AuthScreen mode="forgot" />} />
      <Route path="*" element={<AuthScreen mode={mode} />} />
    </Routes>
  ),
}

export const SignIn = { name: 'Sign in' }
export const SignUp = { name: 'Create account', args: { mode: 'sign-up' } }
export const Forgot = { name: 'Reset password', args: { mode: 'forgot' } }
