import { useState } from 'react';
import { useNavigate } from 'react-router';
import styled from 'styled-components';
import { logout } from '../api/auth';
import { ChallengeBoard } from '../components/ChallengeBoard';
import { CleanMap } from '../components/CleanMap';
import { DailyCalendar } from '../components/DailyCalendar';
import { Header } from '../components/Header';
import type { TabKey } from '../components/Header';
import { MannerScore } from '../components/MannerScore';
import { Roadmap } from '../components/Roadmap';
import { ALL_CHALLENGES } from '../data/challenges';
import { getLevel, getStreak, ROADMAPS, toDateKey } from '../data/roadmap';
import { useAuth } from '../hooks/useAuth';
import { useDiagnosisScore, useRoadmapStart } from '../hooks/useDiagnosisScore';
import { useLocalStorage, userKey } from '../hooks/useLocalStorage';
import { useMannerScore } from '../hooks/useMannerScore';
import type { Level } from '../types';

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

/** 한 탭 안에 여러 구역을 쌓을 때 간격 */
const TabStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 32px;
`;

const Footer = styled.footer`
  text-align: center;
  font-size: 13px;
  color: ${({ theme }) => theme.color.textSub};
`;

/** 그날의 챌린지 난이도 (하루 동안 고정) */
interface ChallengeLevelSnapshot {
  date: string;
  level: Level;
}

/** 로그인 + 수준 진단을 마친 사용자의 메인 화면 */
export function MainPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const uid = user?.uid ?? 'guest';
  const today = toDateKey();
  const [tab, setTab] = useState<TabKey>('roadmap');
  const [score] = useDiagnosisScore(uid);
  const [roadmapStart, setRoadmapStart] = useRoadmapStart(uid);
  const [completed, setCompleted] = useLocalStorage<string[]>(userKey(uid, 'completed'), []);

  // 연속 실천일은 내 점수 구간 로드맵 기준 (재진단하면 새 로드맵으로 다시 시작)
  const roadmapDays = ROADMAPS[getLevel(score ?? 0)];
  const streak = getStreak(roadmapDays, roadmapStart, completed);
  /** 날짜별 챌린지 인증 기록 { '2026-11-04': ['c1', 'c2'] } */
  const [certifications, setCertifications] = useLocalStorage<Record<string, string[]>>(
    userKey(uid, 'certifications'),
    {},
  );

  const todayCertified = certifications[today] ?? [];

  const points = Object.values(certifications)
    .flat()
    .reduce((sum, id) => sum + (ALL_CHALLENGES.find((c) => c.id === id)?.point ?? 0), 0);

  const mannerScore = useMannerScore({ streak, totalDays: roadmapDays.length, points });

  /**
   * 챌린지 난이도는 매너 스코어 구간으로 정하되, 그날 처음 챌린지를 볼 때 고정해요.
   * (인증으로 포인트가 오르거나 쾌적도가 바뀌어도 오늘 목록이 중간에 바뀌지 않게 → 내일 반영)
   */
  const [challengeSnapshot, setChallengeSnapshot] = useLocalStorage<ChallengeLevelSnapshot | null>(
    userKey(uid, 'challengeLevel'),
    null,
  );
  const challengeLevel =
    challengeSnapshot?.date === today ? challengeSnapshot.level : getLevel(mannerScore.total);
  const lockChallengeLevel = () => {
    if (challengeSnapshot?.date !== today) setChallengeSnapshot({ date: today, level: challengeLevel });
  };

  const changeTab = (next: TabKey) => {
    // 쾌적도까지 불러온 뒤의 점수로 고정 (아직이면 첫 인증 때 고정)
    if (next === 'challenge' && !mannerScore.isPending) lockChallengeLevel();
    setTab(next);
  };

  const toggleTask = (taskId: string) => {
    // 시작일 없이 진단만 했던 기존 사용자는 첫 체크한 날을 1일 차로 저장
    if (roadmapStart === null) setRoadmapStart(today);
    setCompleted((prev) =>
      prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId],
    );
  };

  const toggleCertify = (challengeId: string) => {
    lockChallengeLevel();
    setCertifications((prev) => {
      const list = prev[today] ?? [];
      const next = list.includes(challengeId)
        ? list.filter((id) => id !== challengeId)
        : [...list, challengeId];
      return { ...prev, [today]: next };
    });
  };

  return (
    <Container>
      <Header
        current={tab}
        onChange={changeTab}
        userName={user?.displayName ?? user?.email ?? '회원'}
        onLogout={() => logout()}
      />
      <MannerScore streak={streak} points={points} score={mannerScore} />

      <Main>
        {/* score 는 RequireLevel 에서 확인했지만, 타입상 null 일 수 있어 한 번 더 확인 */}
        {tab === 'roadmap' && score !== null && (
          <TabStack>
            <Roadmap
              score={score}
              startDate={roadmapStart ?? today}
              completed={completed}
              onToggle={toggleTask}
              onRetry={() => navigate('/onboarding')}
            />
            <DailyCalendar uid={uid} />
          </TabStack>
        )}
        {tab === 'challenge' && (
          <ChallengeBoard level={challengeLevel} certified={todayCertified} onCertify={toggleCertify} />
        )}
        {tab === 'map' && <CleanMap />}
      </Main>

      <Footer>"사람이 먼저 매너 있게, 세상이 더 깨끗해지는 그날까지!"</Footer>
    </Container>
  );
}
