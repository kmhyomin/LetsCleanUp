/** 진단 점수 구간별 수준 (높은 순) */
export type Level = 'excellent' | 'good' | 'fair' | 'poor' | 'starter';

export type Category = 'transit' | 'restroom' | 'public' | 'self';

export interface QuizOption {
  label: string;
  score: number;
}

export interface QuizQuestion {
  id: string;
  category: Category;
  question: string;
  options: QuizOption[];
}

export interface RoadmapTask {
  id: string;
  title: string;
  description: string;
}

export interface RoadmapDay {
  id: string;
  /** 몇 일 차 미션인지 (1부터) */
  day: number;
  category: Category;
  title: string;
  summary: string;
  tasks: RoadmapTask[];
}

export interface Challenge {
  id: string;
  category: Category;
  title: string;
  description: string;
  point: number;
}

export interface FunFact {
  id: string;
  text: string;
}

export interface CleanSpot {
  id: string;
  name: string;
  type: 'restroom' | 'station' | 'park';
  address: string;
  /** 실제 위치 (위도 · 경도) — 카카오맵 표시용 */
  lat: number;
  lng: number;
  /** 간이 지도 위 상대 좌표 (0 ~ 100) — 카카오맵을 못 불러올 때 대체 지도용 */
  x: number;
  y: number;
  /** 청결 점수 (0 ~ 100) — 사용자 등록 장소는 리뷰 평균 × 20, 리뷰가 없으면 0 */
  cleanScore: number;
  unisex: boolean;
  openHours: string;
  /** 'official' = 기본 제공(목 데이터), 'user' = 사용자가 등록한 장소 */
  source?: 'official' | 'user';
  /** 등록한 사람 (사용자 등록 장소만) */
  createdBy?: string;
  createdByName?: string;
}

/** 사용자가 새로 등록할 장소 입력값 */
export interface NewSpotInput {
  name: string;
  type: CleanSpot['type'];
  address: string;
  lat: number;
  lng: number;
  unisex: boolean;
  openHours: string;
}

/** 장소 리뷰 (한 사람이 한 장소에 하나) */
export interface SpotReview {
  id: string;
  spotId: string;
  uid: string;
  authorName: string;
  /** 1 ~ 5 */
  rating: number;
  text: string;
  createdAt: Date | null;
}

export interface AirQuality {
  pm10: number;
  pm25: number;
  grade: '좋음' | '보통' | '나쁨' | '매우나쁨';
}
