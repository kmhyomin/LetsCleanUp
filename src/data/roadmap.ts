import type { Level, RoadmapStage } from '../types';

export const LEVEL_LABEL: Record<Level, string> = {
  excellent: '클린 리더',
  good: '매너 시민',
  fair: '성장 중인 시민',
  poor: '새싹 시민',
  starter: '첫걸음 시민',
};

/**
 * 진단 점수(0 ~ 100) → 수준
 * 90 ~ 100 · 65 ~ 89 · 50 ~ 64 · 30 ~ 49 · 0 ~ 29
 */
export const getLevel = (score: number): Level => {
  if (score >= 90) return 'excellent';
  if (score >= 65) return 'good';
  if (score >= 50) return 'fair';
  if (score >= 30) return 'poor';
  return 'starter';
};

/** 수준별 로드맵 목 데이터 (화면 구성은 같고 내용만 달라요) */
export const ROADMAPS: Record<Level, RoadmapStage[]> = {
  /** 0 ~ 29점: 기본 위생부터 차근차근 */
  starter: [
    {
      id: 'st-s1',
      category: 'self',
      period: '1주 차',
      title: '기본 위생부터 다시',
      summary: '모든 매너의 출발점은 나의 청결이에요.',
      tasks: [
        { id: 'st-s1-t1', title: '하루 한 번 샤워하기', description: '외출 전이나 자기 전, 하루 한 번은 꼭 씻어요.' },
        { id: 'st-s1-t2', title: '양치 하루 세 번', description: '식사 후 3분 안에 양치해요.' },
        { id: 'st-s1-t3', title: '입은 옷은 세탁하기', description: '하루 입은 옷은 바로 빨래통에 넣어요.' },
      ],
    },
    {
      id: 'st-s2',
      category: 'transit',
      period: '2주 차',
      title: '대중교통 최소 매너',
      summary: '함께 타는 공간에서 지켜야 할 가장 기본적인 것들.',
      tasks: [
        { id: 'st-s2-t1', title: '타기 전에 다 먹기', description: '음식은 탑승 전에 끝내고 들어가요.' },
        { id: 'st-s2-t2', title: '백팩 앞으로 메기', description: '탑승하면 가방을 앞으로 메요.' },
      ],
    },
    {
      id: 'st-s3',
      category: 'restroom',
      period: '3주 차',
      title: '화장실 기본 지키기',
      summary: '내가 쓴 자리는 내가 쓴 티가 안 나게.',
      tasks: [
        { id: 'st-s3-t1', title: '물 꼭 내리기', description: '나오기 전에 반드시 물을 내려요.' },
        { id: 'st-s3-t2', title: '휴지는 휴지통에', description: '바닥에 떨어뜨린 휴지도 주워서 버려요.' },
      ],
    },
  ],

  /** 30 ~ 49점: 외출 전 점검 습관 만들기 */
  poor: [
    {
      id: 'po-s1',
      category: 'self',
      period: '1주 차',
      title: '외출 전 셀프 점검',
      summary: '나가기 전 1분 점검이 하루 인상을 바꿔요.',
      tasks: [
        { id: 'po-s1-t1', title: '외출 전 냄새 체크', description: '옷·몸·입 냄새를 한 번 더 확인해요.' },
        { id: 'po-s1-t2', title: '손 씻기 30초', description: '외출 후, 식사 전 비누로 30초 이상 씻어요.' },
      ],
    },
    {
      id: 'po-s2',
      category: 'transit',
      period: '2주 차',
      title: '대중교통 기본 매너',
      summary: '좁은 공간일수록 작은 배려가 크게 느껴져요.',
      tasks: [
        { id: 'po-s2-t1', title: '백팩 앞으로 메기', description: '탑승하면 가방을 앞으로 메거나 선반에 올려요.' },
        { id: 'po-s2-t2', title: '이어폰 볼륨 낮추기', description: '옆 사람에게 소리가 새지 않게 해요.' },
        { id: 'po-s2-t3', title: '내린 후 탑승', description: '문 앞을 비켜 내리는 사람을 먼저 보내요.' },
      ],
    },
    {
      id: 'po-s3',
      category: 'public',
      period: '3주 차',
      title: '내 쓰레기는 내가',
      summary: '거리에 남기는 건 발자국 하나면 충분해요.',
      tasks: [
        { id: 'po-s3-t1', title: '쓰레기 챙겨 가기', description: '쓰레기통이 없으면 가방에 넣어 집에서 버려요.' },
        { id: 'po-s3-t2', title: '길에 침 뱉지 않기', description: '필요하면 휴지에 싸서 버려요.' },
      ],
    },
  ],

  /** 50 ~ 64점: 배려 습관 굳히기 */
  fair: [
    {
      id: 'fa-s1',
      category: 'transit',
      period: '1주 차',
      title: '대중교통 배려 습관',
      summary: '내 자리는 내 폭만큼만.',
      tasks: [
        { id: 'fa-s1-t1', title: '다리 모으고 앉기', description: '옆 좌석을 침범하지 않아요.' },
        { id: 'fa-s1-t2', title: '음식물 섭취 자제', description: '냄새 나는 음식은 대중교통 안에서 피해요.' },
      ],
    },
    {
      id: 'fa-s2',
      category: 'restroom',
      period: '2주 차',
      title: '공공화장실 에티켓',
      summary: '다음 사람이 기분 좋게 쓸 수 있도록.',
      tasks: [
        { id: 'fa-s2-t1', title: '물 내리고 확인하기', description: '나오기 전 변기 상태를 한 번 확인해요.' },
        { id: 'fa-s2-t2', title: '세면대 물기 닦기', description: '손 씻은 뒤 튄 물을 휴지로 정리해요.' },
      ],
    },
    {
      id: 'fa-s3',
      category: 'self',
      period: '3주 차',
      title: '청결 루틴 만들기',
      summary: '챙겨 다니는 작은 습관이 매너가 돼요.',
      tasks: [
        { id: 'fa-s3-t1', title: '손수건·물티슈 챙기기', description: '가방에 늘 하나씩 넣고 다녀요.' },
        { id: 'fa-s3-t2', title: '기침은 팔꿈치로', description: '마스크가 없으면 옷소매로 입을 가려요.' },
      ],
    },
  ],

  /** 65 ~ 89점: 공간 매너 한 단계 더 */
  good: [
    {
      id: 'go-s1',
      category: 'public',
      period: '1주 차',
      title: '공공장소 공간 매너',
      summary: '함께 쓰는 공간은 모두의 것이에요.',
      tasks: [
        { id: 'go-s1-t1', title: '빈 좌석에 짐 올리지 않기', description: '가방은 무릎 위나 선반에 둬요.' },
        { id: 'go-s1-t2', title: '통화는 짧고 작게', description: '실내에서는 용건만 간단히 말해요.' },
      ],
    },
    {
      id: 'go-s2',
      category: 'restroom',
      period: '2주 차',
      title: '다음 사람 생각하기',
      summary: '내가 나온 뒤의 모습까지 신경 써요.',
      tasks: [
        { id: 'go-s2-t1', title: '주변까지 정리하기', description: '변기 커버와 바닥에 튄 물을 정리해요.' },
        { id: 'go-s2-t2', title: '고장·비품 부족 알리기', description: '관리실이나 안내 번호로 알려요.' },
      ],
    },
    {
      id: 'go-s3',
      category: 'transit',
      period: '3주 차',
      title: '혼잡 시간 배려',
      summary: '붐비는 시간일수록 한 사람의 여유가 커져요.',
      tasks: [
        { id: 'go-s3-t1', title: '혼잡도 보고 이동하기', description: '여유 있는 시간대나 칸을 골라 타요.' },
        { id: 'go-s3-t2', title: '노약자석 비워 두기', description: '필요한 분이 바로 앉을 수 있게 해요.' },
      ],
    },
  ],

  /** 90 ~ 100점: 주변까지 바꾸는 리더 */
  excellent: [
    {
      id: 'ex-s1',
      category: 'public',
      period: '1주 차',
      title: '주변까지 깨끗하게',
      summary: '내 것이 아니어도 먼저 손을 뻗어요.',
      tasks: [
        { id: 'ex-s1-t1', title: '떨어진 쓰레기 줍기', description: '하루 한 번, 내 것이 아니어도 주워요.' },
        { id: 'ex-s1-t2', title: '분리배출 함께하기', description: '헷갈려하는 사람에게 방법을 알려 줘요.' },
      ],
    },
    {
      id: 'ex-s2',
      category: 'public',
      period: '2주 차',
      title: '클린 스팟 공유',
      summary: '깨끗한 곳은 알리고, 아쉬운 곳은 바꿔요.',
      tasks: [
        { id: 'ex-s2-t1', title: '클린 스팟 제보', description: '깨끗하게 관리되는 장소를 공유해요.' },
        { id: 'ex-s2-t2', title: '개선 필요 장소 신고', description: '지저분한 공공시설을 민원으로 알려요.' },
      ],
    },
    {
      id: 'ex-s3',
      category: 'self',
      period: '3주 차',
      title: '매너 전파하기',
      summary: '내가 지킨 매너를 주변에 퍼뜨려요.',
      tasks: [
        { id: 'ex-s3-t1', title: '친구와 챌린지 하기', description: '매너 챌린지에 친구를 초대해요.' },
        { id: 'ex-s3-t2', title: '나만의 매너 팁 공유', description: '실천해 본 팁을 SNS나 커뮤니티에 나눠요.' },
      ],
    },
  ],
};
