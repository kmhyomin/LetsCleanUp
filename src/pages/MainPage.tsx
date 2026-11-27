import { useState } from 'react';
import { useNavigate } from 'react-router';
import styled from 'styled-components';
import { logout } from '../api/auth';
import { ChallengeBoard } from '../components/ChallengeBoard';
import { CleanMap } from '../components/CleanMap';
import { Header } from '../components/Header';
import type { TabKey } from '../components/Header';
import { MannerScore } from '../components/MannerScore';
import { Roadmap } from '../components/Roadmap';
import { CHALLENGES } from '../data/challenges';
import { getLevel, ROADMAPS, toDateKey } from '../data/roadmap';
import { useAuth } from '../hooks/useAuth';
import { useDiagnosisScore, useRoadmapStart } from '../hooks/useDiagnosisScore';
import { useLocalStorage, userKey } from '../hooks/useLocalStorage';

const Container = styled.div`
  width: 100%;
  max-width: 960px;
  min-height: 100svh;
  margin: 0 auto;
  padding: 0 20px 40px;
  display: flex;
  flex-direction: column;
  gap: 20px;

  ${({ theme }) => theme.media.mobile} {
    padding: 0 16px 32px;
  }
`;

const Main = styled.main`
  flex: 1;
`;

const Footer = styled.footer`
  text-align: center;
  font-size: 13px;
  color: ${({ theme }) => theme.color.textSub};
`;

const today = () => new Date().toISOString().slice(0, 10);

/** 로그인 + 수준 진단을 마친 사용자의 메인 화면 */
export function MainPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const uid = user?.uid ?? 'guest';
  const [tab, setTab] = useState<TabKey>('roadmap');
  const [score] = useDiagnosisScore(uid);
  const [roadmapStart, setRoadmapStart] = useRoadmapStart(uid);
  const [completed, setCompleted] = useLocalStorage<string[]>(userKey(uid, 'completed'), []);

  // 진행률은 내 점수 구간의 로드맵 미션만으로 계산 (재진단으로 구간이 바뀌어도 섞이지 않게)
  const roadmapTaskIds = ROADMAPS[getLevel(score ?? 0)].flatMap((stage) => stage.tasks.map((t) => t.id));
  const roadmapProgress =
    roadmapTaskIds.filter((id) => completed.includes(id)).length / roadmapTaskIds.length;
  /** 날짜별 챌린지 인증 기록 { '2026-11-04': ['c1', 'c2'] } */
  const [certifications, setCertifications] = useLocalStorage<Record<string, string[]>>(
    userKey(uid, 'certifications'),
    {},
  );

  const todayCertified = certifications[today()] ?? [];

  const points = Object.values(certifications)
    .flat()
    .reduce((sum, id) => sum + (CHALLENGES.find((c) => c.id === id)?.point ?? 0), 0);

  const toggleTask = (taskId: string) => {
    // 시작일 없이 진단만 했던 기존 사용자는 첫 체크한 날을 1일 차로 저장
    if (roadmapStart === null) setRoadmapStart(toDateKey());
    setCompleted((prev) =>
      prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId],
    );
  };

  const toggleCertify = (challengeId: string) => {
    const key = today();
    setCertifications((prev) => {
      const list = prev[key] ?? [];
      const next = list.includes(challengeId)
        ? list.filter((id) => id !== challengeId)
        : [...list, challengeId];
      return { ...prev, [key]: next };
    });
  };

  return (
    <Container>
      <Header
        current={tab}
        onChange={setTab}
        userName={user?.displayName ?? user?.email ?? '회원'}
        onLogout={() => logout()}
      />
      <MannerScore progress={roadmapProgress} points={points} />

      <Main>
        {/* score 는 RequireLevel 에서 확인했지만, 타입상 null 일 수 있어 한 번 더 확인 */}
        {tab === 'roadmap' && score !== null && (
          <Roadmap
            score={score}
            startDate={roadmapStart ?? toDateKey()}
            completed={completed}
            onToggle={toggleTask}
            onRetry={() => navigate('/onboarding')}
          />
        )}
        {tab === 'challenge' && (
          <ChallengeBoard certified={todayCertified} onCertify={toggleCertify} />
        )}
        {tab === 'map' && <CleanMap />}
      </Main>

      <Footer>"사람이 먼저 매너 있게, 세상이 더 깨끗해지는 그날까지!"</Footer>
    </Container>
  );
}
