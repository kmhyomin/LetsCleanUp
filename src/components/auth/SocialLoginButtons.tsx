import styled from 'styled-components';
import { GoogleIcon } from '../../assets/icons/GoogleIcon';
import naverIcon from '../../assets/icons/naverIcon.svg';
import { SpotlightContainer, SpottableButton } from '../spotlight';

const List = styled(SpotlightContainer)`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const SocialButton = styled(SpottableButton)<{ $bg: string; $color: string; $border: string }>`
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
  border: 1px solid ${({ $border }) => $border};
  color: ${({ $color }) => $color};
  background: ${({ $bg }) => $bg};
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

const Icon = styled.img`
  width: 20px;
  height: 20px;
  flex-shrink: 0;
`;

interface Props {
  disabled: boolean;
  onGoogle: () => void;
  onNaver: () => void;
}

/** 구글 · 네이버 소셜 로그인 버튼 (각 사 공식 로고 사용) */
export function SocialLoginButtons({ disabled, onGoogle, onNaver }: Props) {
  return (
    <List spotlightId="social-login">
      <SocialButton
        type="button"
        $bg="#ffffff"
        $color="#1f1f1f"
        $border="#747775"
        disabled={disabled}
        onClick={onGoogle}
      >
        <GoogleIcon />
        Google로 계속하기
      </SocialButton>
      <SocialButton
        type="button"
        $bg="#03c75a"
        $color="#ffffff"
        $border="#03c75a"
        disabled={disabled}
        onClick={onNaver}
      >
        <Icon src={naverIcon} alt="" aria-hidden />
        네이버로 계속하기
      </SocialButton>
    </List>
  );
}