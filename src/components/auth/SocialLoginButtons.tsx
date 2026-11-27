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

// const GoogleIcon = styled.div`
// .gsi-material-button {
//   -moz-user-select: none;
//   -webkit-user-select: none;
//   -ms-user-select: none;
//   -webkit-appearance: none;
//   background-color: WHITE;
//   background-image: none;
//   border: 1px solid #747775;
//   -webkit-border-radius: 4px;
//   border-radius: 4px;
//   -webkit-box-sizing: border-box;
//   box-sizing: border-box;
//   color: #1f1f1f;
//   cursor: pointer;
//   font-family: 'Roboto', arial, sans-serif;
//   font-size: 14px;
//   height: 40px;
//   letter-spacing: 0.25px;
//   outline: none;
//   overflow: hidden;
//   padding: 0 12px;
//   position: relative;
//   text-align: center;
//   -webkit-transition: background-color .218s, border-color .218s, box-shadow .218s;
//   transition: background-color .218s, border-color .218s, box-shadow .218s;
//   vertical-align: middle;
//   white-space: nowrap;
//   width: auto;
//   max-width: 400px;
//   min-width: min-content;
// }

// .gsi-material-button .gsi-material-button-icon {
//   height: 20px;
//   margin-right: 10px;
//   min-width: 20px;
//   width: 20px;
// }

// .gsi-material-button .gsi-material-button-content-wrapper {
//   -webkit-align-items: center;
//   align-items: center;
//   display: flex;
//   -webkit-flex-direction: row;
//   flex-direction: row;
//   -webkit-flex-wrap: nowrap;
//   flex-wrap: nowrap;
//   height: 100%;
//   justify-content: space-between;
//   position: relative;
//   width: 100%;
// }

// .gsi-material-button .gsi-material-button-contents {
//   -webkit-flex-grow: 1;
//   flex-grow: 1;
//   font-family: 'Roboto', arial, sans-serif;
//   font-weight: 500;
//   overflow: hidden;
//   text-overflow: ellipsis;
//   vertical-align: top;
// }

// .gsi-material-button .gsi-material-button-state {
//   -webkit-transition: opacity .218s;
//   transition: opacity .218s;
//   bottom: 0;
//   left: 0;
//   opacity: 0;
//   position: absolute;
//   right: 0;
//   top: 0;
// }

// .gsi-material-button:disabled {
//   cursor: default;
//   background-color: #ffffff61;
//   border-color: #1f1f1f1f;
// }

// .gsi-material-button:disabled .gsi-material-button-contents {
//   opacity: 38%;
// }

// .gsi-material-button:disabled .gsi-material-button-icon {
//   opacity: 38%;
// }

// .gsi-material-button:not(:disabled):active .gsi-material-button-state, 
// .gsi-material-button:not(:disabled):focus .gsi-material-button-state {
//   background-color: #303030;
//   opacity: 12%;
// }

// .gsi-material-button:not(:disabled):hover {
//   -webkit-box-shadow: 0 1px 2px 0 rgba(60, 64, 67, .30), 0 1px 3px 1px rgba(60, 64, 67, .15);
//   box-shadow: 0 1px 2px 0 rgba(60, 64, 67, .30), 0 1px 3px 1px rgba(60, 64, 67, .15);
// }

// .gsi-material-button:not(:disabled):hover .gsi-material-button-state {
//   background-color: #303030;
//   opacity: 8%;
// }
// `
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