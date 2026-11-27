import { useNavigate } from 'react-router';
import styled from 'styled-components';
import { Onboarding } from '../components/Onboarding';
import { Button } from '../components/common';
import { SpottableButton } from '../components/spotlight';
import { useAuth } from '../hooks/useAuth';
import { toDateKey } from '../data/roadmap';
import { useDiagnosisScore, useRoadmapStart } from '../hooks/useDiagnosisScore';

const Container = styled.main`
  width: 100%;
  max-width: 720px;
  min-height: 100svh;
  margin: 0 auto;
  padding: 40px 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;

  ${({ theme }) => theme.media.mobile} {
    padding: 24px 16px;
  }
`;

const Top = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;

  p {
    font-size: 14px;
    color: ${({ theme }) => theme.color.textSub};
  }
`;

/** 수준 진단 화면: 가입 직후 1회 필수, 이후에는 로드맵의 버튼으로 다시 진행 */
export function OnboardingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [score, setScore] = useDiagnosisScore(user?.uid ?? 'guest');
  const [, setRoadmapStart] = useRoadmapStart(user?.uid ?? 'guest');
  const isFirstTime = score === null;

  const handleComplete = (result: number) => {
    setScore(result);
    // 진단한 날이 로드맵 1일 차 (다시 진단하면 새 로드맵을 1일 차부터)
    setRoadmapStart(toDateKey());
    navigate('/', { replace: true });
  };

  return (
    <Container>
      <Top>
        <p>
          {isFirstTime
            ? `${user?.displayName ?? '회원'}님, 시작하기 전에 매너 수준을 알아볼게요.`
            : '다시 진단하면 결과가 새로 저장돼요.'}
        </p>
        {!isFirstTime && (
          <Button as={SpottableButton} type="button" $variant="ghost" onClick={() => navigate('/')}>
            돌아가기
          </Button>
        )}
      </Top>
      <Onboarding onComplete={handleComplete} />
    </Container>
  );
}
