import { useAirQuality } from './queries';

interface Input {
  /** 로드맵 연속 실천일 */
  streak: number;
  /** 로드맵 전체 일수 (연속 실천일 만점 기준) */
  totalDays: number;
  /** 챌린지 누적 포인트 */
  points: number;
}

/**
 * '쾌적 매너 스코어' (0 ~ 100)
 * 연속 실천일 60% + 챌린지 포인트 20% + 대기 쾌적도 20%
 * 점수 카드와 챌린지 난이도가 같은 값을 쓰도록 메인 화면에서 한 번 계산해요.
 */
export function useMannerScore({ streak, totalDays, points }: Input) {
  const { data: air, isPending, isError } = useAirQuality();

  const streakScore = Math.min(streak / totalDays, 1) * 100;
  const airScore = air ? Math.max(0, 100 - air.pm10) : 50;
  const pointScore = Math.min(points, 100);
  const total = Math.round(streakScore * 0.6 + pointScore * 0.2 + airScore * 0.2);

  return { total, air, isPending, isError };
}

export type MannerScoreResult = ReturnType<typeof useMannerScore>;
