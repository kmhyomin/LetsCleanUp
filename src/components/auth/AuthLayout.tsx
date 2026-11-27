import type { ReactNode } from 'react';
import styled from 'styled-components';
import { Card } from '../common';

const Page = styled.main`
  min-height: 100svh;
  display: grid;
  place-items: center;
  padding: 40px 20px;
`;

const Box = styled(Card)`
  width: 100%;
  max-width: 420px;
  padding: 36px 32px;
  display: flex;
  flex-direction: column;
  gap: 24px;

  ${({ theme }) => theme.media.mobile} {
    padding: 28px 20px;
  }
`;

const Brand = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  text-align: center;

  h1 {
    font-size: 24px;
    font-weight: 800;
    color: ${({ theme }) => theme.color.primaryDark};
  }

  p {
    font-size: 14px;
    color: ${({ theme }) => theme.color.textSub};
  }
`;

const Logo = styled.span`
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  font-size: 30px;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.color.primarySoft};
`;

interface Props {
  title: string;
  description: string;
  children: ReactNode;
}

/** 로그인 · 회원가입 화면 공통 틀 */
export function AuthLayout({ title, description, children }: Props) {
  return (
    <Page>
      <Box>
        <Brand>
          <Logo aria-hidden>🧼</Logo>
          <h1>{title}</h1>
          <p>{description}</p>
        </Brand>
        {children}
      </Box>
    </Page>
  );
}
