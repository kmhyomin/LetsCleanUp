import type { Challenge, FunFact, Level } from '../types';

/** 매너 스코어 구간별 챌린지 난이도 (★ 개수, 1 ~ 5) */
export const CHALLENGE_DIFFICULTY: Record<Level, number> = {
  starter: 1,
  poor: 2,
  fair: 3,
  good: 4,
  excellent: 5,
};

/**
 * 매너 스코어 구간별 챌린지 목 데이터
 * 스코어가 오를수록 어려운 챌린지가 나오고, 어려울수록 포인트도 커요.
 */
export const CHALLENGES_BY_LEVEL: Record<Level, Challenge[]> = {
  /** 0 ~ 29점: 나부터 깨끗하게 */
  starter: [
    { id: 'st-c1', category: 'self', title: '샤워하고 외출하기', description: '나가기 전에 꼭 씻고 나가요.', point: 5 },
    { id: 'st-c2', category: 'self', title: '식사 후 양치하기', description: '점심을 먹고 3분 안에 양치해요.', point: 5 },
    { id: 'st-c3', category: 'self', title: '손 씻기 30초', description: '밖에서 돌아오면 비누로 30초 씻어요.', point: 5 },
    { id: 'st-c4', category: 'transit', title: '타기 전에 다 먹기', description: '음식은 대중교통 타기 전에 끝내요.', point: 5 },
    { id: 'st-c5', category: 'restroom', title: '화장실 물 꼭 내리기', description: '나오기 전에 한 번 더 확인해요.', point: 5 },
    { id: 'st-c6', category: 'public', title: '내 쓰레기 집까지 챙겨 오기', description: '쓰레기통이 없으면 가방에 넣어 와요.', point: 10 },
  ],

  /** 30 ~ 49점: 기본 매너 지키기 (기존 챌린지 id 유지 → 예전 인증 포인트도 그대로 계산) */
  poor: [
    { id: 'c1', category: 'transit', title: '오늘 지하철 탑승 시 백팩 앞으로 메기', description: '탑승 순간부터 하차까지 유지해요.', point: 10 },
    { id: 'c2', category: 'restroom', title: '공공화장실 깨끗이 쓰기', description: '사용 후 변기·세면대 상태를 확인해요.', point: 10 },
    { id: 'c3', category: 'transit', title: '대중교통에서 음식 먹지 않기', description: '음료 외 섭취는 내려서!', point: 5 },
    { id: 'c4', category: 'public', title: '다리 모으고 앉기', description: '내 좌석 폭 안에서 앉아요.', point: 5 },
    { id: 'c5', category: 'self', title: '외출 전 냄새 체크', description: '옷과 몸 냄새를 확인하고 나가요.', point: 5 },
    { id: 'c6', category: 'public', title: '쓰레기 하나 줍기', description: '길에 떨어진 쓰레기 한 개를 주워 버려요.', point: 15 },
  ],

  /** 50 ~ 64점: 하루 종일 배려 유지하기 */
  fair: [
    { id: 'fa-c1', category: 'transit', title: '출퇴근길 이어폰 볼륨 절반 이하', description: '가는 길, 오는 길 모두 지켜요.', point: 10 },
    { id: 'fa-c2', category: 'public', title: '엘리베이터 열림 버튼 눌러 주기', description: '뒤에 오는 사람을 한 번 기다려 줘요.', point: 10 },
    { id: 'fa-c3', category: 'restroom', title: '세면대 물기 닦고 나오기', description: '손 씻고 튄 물을 휴지로 정리해요.', point: 10 },
    { id: 'fa-c4', category: 'self', title: '손수건·물티슈 챙겨 다니기', description: '하루 종일 가방에 넣어 다녀요.', point: 10 },
    { id: 'fa-c5', category: 'public', title: '카페 컵·쟁반 반납하기', description: '나갈 때 테이블까지 정리해요.', point: 10 },
    { id: 'fa-c6', category: 'public', title: '쓰레기 세 개 줍기', description: '오늘 길에서 세 개를 주워 버려요.', point: 15 },
  ],

  /** 65 ~ 89점: 주변 사람까지 배려하기 */
  good: [
    { id: 'go-c1', category: 'transit', title: '하루 종일 빈 좌석에 짐 두지 않기', description: '가방은 무릎 위나 선반에 둬요.', point: 15 },
    { id: 'go-c2', category: 'transit', title: '혼잡한 칸 피해서 타기', description: '혼잡도를 확인하고 여유 있는 칸을 골라요.', point: 15 },
    { id: 'go-c3', category: 'public', title: '공용 전자레인지·냉장고 정리', description: '사무실·학교 공용 공간을 한 번 정리해요.', point: 15 },
    { id: 'go-c4', category: 'restroom', title: '화장실 고장·비품 부족 신고', description: '관리실이나 안내 번호로 알려요.', point: 20 },
    { id: 'go-c5', category: 'public', title: '실내 통화 1분 이내로', description: '길어지면 밖으로 나가서 통화해요.', point: 15 },
    { id: 'go-c6', category: 'public', title: '쓰레기 다섯 개 줍기', description: '오늘 길에서 다섯 개를 주워 버려요.', point: 20 },
  ],

  /** 90 ~ 100점: 동네를 바꾸는 클린 리더 */
  excellent: [
    { id: 'ex-c1', category: 'public', title: '20분 플로깅 하기', description: '걸으면서 보이는 쓰레기를 주워요.', point: 30 },
    { id: 'ex-c2', category: 'public', title: '클린 스팟 제보하기', description: '깨끗하게 관리되는 장소를 지도에 공유해요.', point: 20 },
    { id: 'ex-c3', category: 'restroom', title: '지저분한 공공화장실 민원 넣기', description: '안전신문고나 구청에 개선을 요청해요.', point: 25 },
    { id: 'ex-c4', category: 'self', title: '친구 한 명 챌린지에 초대하기', description: '함께하면 매너가 더 빨리 퍼져요.', point: 20 },
    { id: 'ex-c5', category: 'transit', title: '길 헤매는 사람 도와주기', description: '역이나 정류장에서 먼저 말을 걸어요.', point: 20 },
    { id: 'ex-c6', category: 'public', title: '분리배출 방법 알려 주기', description: '헷갈려하는 사람에게 친절하게 알려 줘요.', point: 20 },
  ],
};

/** 포인트 계산용 전체 챌린지 (다른 날 다른 난이도로 인증한 기록도 계산되게) */
export const ALL_CHALLENGES: Challenge[] = Object.values(CHALLENGES_BY_LEVEL).flat();

export const FUN_FACTS: FunFact[] = [
  { id: 'f1', text: '사람의 코는 약 1조 가지의 냄새를 구별할 수 있다는 연구가 있어요. 내 냄새도 누군가에겐 선명하게 느껴져요.' },
  { id: 'f2', text: '손을 20~30초 이상 비누로 씻으면 손에 있는 세균을 크게 줄일 수 있어요.' },
  { id: 'f3', text: '변기 뚜껑을 닫고 물을 내리면 비말이 공기 중으로 퍼지는 것을 줄일 수 있어요.' },
  { id: 'f4', text: '백팩을 앞으로 메면 혼잡한 객차에서 한 사람 몫에 가까운 공간이 생기기도 해요.' },
  { id: 'f5', text: '깨진 유리창 이론: 작은 무질서를 방치하면 더 큰 무질서를 부른다는 이론이에요. 작은 매너가 중요한 이유!' },
];
