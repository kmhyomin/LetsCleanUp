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
  max-width: 480px;
  display: flex;
  flex-direction: column;
  gap: 12px;

  h1 {
    font-size: 20px;
  }

  p {
    font-size: 14px;
    color: ${({ theme }) => theme.color.textSub};
  }

  ul {
    margin: 0;
    padding: 10px 12px 10px 28px;
    font-size: 13px;
    font-family: ui-monospace, monospace;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.color.bg};
  }
`;

interface Props {
  /** 비어 있는 환경 변수 이름 */
  missing: string[];
  /** 앱 코드를 불러오다 실패한 경우 (네트워크 등) */
  loadError?: boolean;
}

/** 배포 설정(환경 변수)이 빠졌거나 앱을 불러오지 못했을 때 흰 화면 대신 보여주는 안내 */
export function ConfigMissing({ missing, loadError = false }: Props) {
  return (
    <Wrapper>
      <Box role="alert">
        <h1>🧼 깨끗해지자를 준비하지 못했어요</h1>
        {loadError ? (
          <p>앱을 불러오는 중에 문제가 생겼어요. 네트워크를 확인하고 다시 불러와 주세요.</p>
        ) : (
          <>
            <p>앱 설정이 아직 끝나지 않았어요. 아래 환경 변수를 배포 환경에 넣고 다시 배포해 주세요.</p>
            <ul>
              {missing.map((key) => (
                <li key={key}>{key}</li>
              ))}
            </ul>
          </>
        )}
        <Button type="button" onClick={() => window.location.reload()}>
          다시 불러오기
        </Button>
      </Box>
    </Wrapper>
  );
}
