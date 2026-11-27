import styled from 'styled-components';
import { GoogleIcon } from '../../assets/icons/GoogleIcon';
import { SpotlightContainer, SpottableButton } from '../spotlight';

const List = styled(SpotlightContainer)`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const SocialButton = styled(SpottableButton)`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  height: 48px;
  padding: 0 16px;
  font-size: 15px;
  font-weight: 700;
  border-radius: ${({ theme }) => theme.radius.sm};
  border: 1px solid #747775;
  color: #1f1f1f;
  background: #ffffff;
  transition: filter 0.15s;

  &:hover,
  &:focus {
    filter: brightness(0.95);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

interface Props {
  disabled: boolean;
  onGoogle: () => void;
}

/** 구글 소셜 로그인 버튼 (구글 공식 로고 사용) */
export function SocialLoginButtons({ disabled, onGoogle }: Props) {
  return (
    <List spotlightId="social-login">
      <SocialButton type="button" disabled={disabled} onClick={onGoogle}>
        <GoogleIcon />
        Google로 계속하기
      </SocialButton>
    </List>
  );
}
