import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { loginWithEmail, loginWithGoogle, loginWithNaver } from '../api/auth';
import { AuthLayout } from '../components/auth/AuthLayout';
import { Divider, ErrorText, Field, Form, Input, SwitchText } from '../components/auth/form';
import { SocialLoginButtons } from '../components/auth/SocialLoginButtons';
import { Button } from '../components/common';
import { SpottableButton } from '../components/spotlight';
import { useAuthAction } from '../hooks/useAuthAction';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { pending, error, run } = useAuthAction();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // 로그인이 필요해서 넘어온 경우, 원래 보려던 페이지로 돌려보내요.
  const from = (location.state as { from?: string } | null)?.from ?? '/';
  const goNext = () => navigate(from, { replace: true });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    run(() => loginWithEmail(email.trim(), password), goNext);
  };

  return (
    <AuthLayout title="깨끗해지자" description="로그인하고 오늘의 매너를 실천해 보세요.">
      <SocialLoginButtons
        disabled={pending}
        onGoogle={() => run(loginWithGoogle, goNext)}
        onNaver={() => run(() => loginWithNaver(from))}
      />

      <Divider>또는 이메일로 로그인</Divider>

      <Form onSubmit={handleSubmit}>
        <Field>
          이메일
          <Input
            type="email"
            autoComplete="email"
            placeholder="example@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </Field>
        <Field>
          비밀번호
          <Input
            type="password"
            autoComplete="current-password"
            placeholder="비밀번호"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </Field>

        {error && <ErrorText role="alert">{error}</ErrorText>}

        <Button as={SpottableButton} type="submit" disabled={pending}>
          {pending ? '로그인 중…' : '로그인'}
        </Button>
      </Form>

      <SwitchText>
        아직 회원이 아니신가요?
        <Link to="/signup">회원가입</Link>
      </SwitchText>
    </AuthLayout>
  );
}
