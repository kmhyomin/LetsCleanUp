import { useLocalStorage, userKey } from './useLocalStorage';

/**
 * 사용자별 매너 수준 진단 점수 (0 ~ 100, null 이면 아직 진단 전)
 * 로드맵 내용은 이 점수 구간으로 정해져요. (data/roadmap.ts 의 getLevel)
 * TODO: 기기를 바꿔도 유지되도록 Firestore 로 옮기기
 */
export const useDiagnosisScore = (uid: string) =>
  useLocalStorage<number | null>(userKey(uid, 'diagnosisScore'), null);

/** 로드맵 시작일 'YYYY-MM-DD' (진단을 마친 날 = 1일 차) */
export const useRoadmapStart = (uid: string) =>
  useLocalStorage<string | null>(userKey(uid, 'roadmapStart'), null);
