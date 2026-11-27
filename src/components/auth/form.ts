import styled from 'styled-components';

/** 로그인 · 회원가입 폼에서 같이 쓰는 스타일 */
export const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

export const Field = styled.label`
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  color: ${({ theme }) => theme.color.text};
`;

export const Input = styled.input`
  width: 100%;
  padding: 12px 14px;
  font: inherit;
  font-size: 15px;
  font-weight: 400;
  border-radius: ${({ theme }) => theme.radius.sm};
  border: 2px solid ${({ theme }) => theme.color.border};
  background: ${({ theme }) => theme.color.surface};

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.color.primary};
  }
`;

export const ErrorText = styled.p`
  padding: 10px 12px;
  font-size: 13px;
  border-radius: ${({ theme }) => theme.radius.sm};
  color: ${({ theme }) => theme.color.danger};
  background: #fef2f2;
`;

export const Divider = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 12px;
  color: ${({ theme }) => theme.color.textSub};

  &::before,
  &::after {
    content: '';
    flex: 1;
    height: 1px;
    background: ${({ theme }) => theme.color.border};
  }
`;

export const SwitchText = styled.p`
  text-align: center;
  font-size: 14px;
  color: ${({ theme }) => theme.color.textSub};

  a {
    margin-left: 6px;
    font-weight: 700;
    color: ${({ theme }) => theme.color.primaryDark};
  }
`;
