import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { loginWithGoogle, loginWithNaver, signUpWithEmail } from '../api/auth';
import { AuthLayout } from '../components/auth/AuthLayout';
import { Divider, ErrorText, Field, Form, Input, SwitchText } from '../components/auth/form';
import { SocialLoginButtons } from '../components/auth/SocialLoginButtons';
import { Button } from '../components/common';
import { SpottableButton } from '../components/spotlight';
import { useAuthAction } from '../hooks/useAuthAction';

export function SignupPage() {
  const navigate = useNavigate();
  const { pending, error, setError, run } = useAuthAction();
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordCheck, setPasswordCheck] = useState('');

  // 가입이 끝나면 수준 진단(1회 필수)으로 이동해요.
  const goOnboarding = () => navigate('/onboarding', { replace: true });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (password !== passwordCheck) {
      setError('비밀번호가 서로 달라요.');
      return;
    }
    run(() => signUpWithEmail(nickname.trim(), email.trim(), password), goOnboarding);
  };

  return (
    <AuthLayout title="회원가입" description="가입 후 간단한 매너 수준 진단을 진행해요.">
      <SocialLoginButtons
        disabled={pending}
        onGoogle={() => run(loginWithGoogle, () => navigate('/', { replace: true }))}
        onNaver={() => run(loginWithNaver)}
      />

      <Divider>또는 이메일로 가입</Divider>

      <Form onSubmit={handleSubmit}>
        <Field>
          닉네임
          <Input
            type="text"
            autoComplete="nickname"
            placeholder="2~12자"
            minLength={2}
            maxLength={12}
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            required
          />
        </Field>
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
            autoComplete="new-password"
            placeholder="6자 이상"
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </Field>
        <Field>
          비밀번호 확인
          <Input
            type="password"
            autoComplete="new-password"
            placeholder="비밀번호를 한 번 더 입력"
            value={passwordCheck}
            onChange={(e) => setPasswordCheck(e.target.value)}
            required
          />
        </Field>

        {error && <ErrorText role="alert">{error}</ErrorText>}

        <Button as={SpottableButton} type="submit" disabled={pending}>
          {pending ? '가입 중…' : '가입하기'}
        </Button>
      </Form>

      <SwitchText>
        이미 계정이 있으신가요?
        <Link to="/login">로그인</Link>
      </SwitchText>
    </AuthLayout>
  );
}
