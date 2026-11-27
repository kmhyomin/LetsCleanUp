import type { CleanSpot, SpotReview } from '../types';

/** 스팟 종류별 아이콘 (목록 · 지도 핀 공통) */
export const TYPE_ICON: Record<CleanSpot['type'], string> = {
  restroom: '🚻',
  station: '🚇',
  park: '🌳',
};

/** 청결 점수별 색 (목록 배지 · 지도 핀 테두리 공통) — 90점 이상 초록 · 75점 이상 파랑 · 그 외 주황 */
export const scoreColor = (score: number) =>
  score >= 90 ? '#16a34a' : score >= 75 ? '#0ea5e9' : '#f59e0b';

/** 평균 별점 1 ~ 5 (리뷰가 없으면 null) */
export const averageRating = (reviews: SpotReview[]) =>
  reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : null;
