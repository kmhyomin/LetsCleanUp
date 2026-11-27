import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import styled from 'styled-components';
import { Button, Card } from './common';

const Wrapper = styled.main`
  min-height: 100svh;
  display: grid;
  place-items: center;
  padding: 24px 16px;
`;

const Box = styled(Card)`
  width: 100%;
  max-width: 440px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  text-align: center;

  h1 {
    font-size: 20px;
  }

  p {
    font-size: 14px;
    color: ${({ theme }) => theme.color.textSub};
  }
`;

const Detail = styled.pre`
  max-height: 120px;
  overflow: auto;
  padding: 10px 12px;
  font-size: 12px;
  text-align: left;
  white-space: pre-wrap;
  word-break: break-all;
  border-radius: ${({ theme }) => theme.radius.sm};
  color: ${({ theme }) => theme.color.textSub};
  background: ${({ theme }) => theme.color.bg};
`;

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

/**
 * 화면을 그리다 에러가 나도 앱 전체가 흰 화면으로 사라지지 않게 막는 안전망
 * - 안내 문구와 '다시 불러오기' 버튼을 보여줘요.
 * - 개발 중에는 에러 내용도 함께 보여주고, 코드를 고쳐 저장하면(HMR) 자동으로 다시 그려요.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary] 화면을 그리는 중 에러가 났어요.', error, info.componentStack);
  }

  componentDidMount() {
    import.meta.hot?.on('vite:afterUpdate', this.retry);
  }

  componentWillUnmount() {
    import.meta.hot?.off('vite:afterUpdate', this.retry);
  }

  /** 에러 상태를 풀고 다시 그려 보기 (코드 수정 후 HMR 이 끝났을 때) */
  retry = () => {
    if (this.state.error) this.setState({ error: null });
  };

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <Wrapper>
        <Box role="alert">
          <h1>앗, 화면을 불러오지 못했어요</h1>
          <p>잠시 문제가 생겼어요. 다시 불러오면 대부분 해결돼요.</p>
          {import.meta.env.DEV && <Detail>{error.message}</Detail>}
          <Button type="button" autoFocus onClick={() => window.location.reload()}>
            다시 불러오기
          </Button>
        </Box>
      </Wrapper>
    );
  }
}
