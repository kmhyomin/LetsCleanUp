import {
  collection,
  deleteDoc,
  doc,
  getDocsFromServer,
  limit,
  query,
  serverTimestamp,
  setDoc,
  addDoc,
  Timestamp,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db } from '../lib/firebase';
import type { CleanSpot, NewSpotInput, SpotReview } from '../types';

/**
 * 사용자 참여 데이터 (Firestore)
 * - spots: 사용자가 등록한 화장실 · 장소
 * - reviews: 장소 리뷰 (문서 id = '{spotId}_{uid}' → 한 사람당 장소마다 하나)
 * 보안 규칙은 프로젝트 루트의 firestore.rules
 */

/** 화면에 보여줄 작성자 이름 (이메일은 다른 사용자에게 노출하지 않아요) */
export const publicName = (user: User) => user.displayName?.trim().slice(0, 30) || '회원';

/** 간이 지도(카카오맵을 못 불러올 때)용 대략적인 상대 좌표 — 서울 도심 범위 기준 */
const toRelative = (lat: number, lng: number) => {
  const clamp = (v: number) => Math.min(95, Math.max(5, v));
  return {
    x: clamp(((lng - 126.95) / (127.06 - 126.95)) * 100),
    y: clamp(((37.58 - lat) / (37.58 - 37.54)) * 100),
  };
};

const toDate = (value: unknown) => (value instanceof Timestamp ? value.toDate() : null);

const TIMEOUT_MS = 10_000;

/**
 * Firestore 는 서버에 닿지 못하면 (DB 미생성 · 오프라인 등) 오래 또는 끝없이 기다려요.
 * 일정 시간 안에 끝나지 않으면 'unavailable' 에러로 바꿔 화면이 '불러오는 중… / 저장 중…' 에 멈추지 않게 해요.
 */
function withTimeout<T>(promise: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([
    promise,
    new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(Object.assign(new Error('timeout'), { code: 'unavailable' })), TIMEOUT_MS);
    }),
  ]).finally(() => clearTimeout(timer));
}

// 읽기도 서버에서 직접 + 시간 제한 (처음 연결이 안 되면 SDK 가 오래 재시도하며 기다려서)
export async function fetchUserSpots(): Promise<CleanSpot[]> {
  const snapshot = await withTimeout(getDocsFromServer(query(collection(db, 'spots'), limit(200))));
  return snapshot.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      name: data.name,
      type: data.type,
      address: data.address,
      lat: data.lat,
      lng: data.lng,
      ...toRelative(data.lat, data.lng),
      cleanScore: 0, // 리뷰 평균으로 화면에서 계산
      unisex: data.unisex,
      openHours: data.openHours,
      source: 'user',
      createdBy: data.createdBy,
      createdByName: data.createdByName,
    } satisfies CleanSpot;
  });
}

export async function addUserSpot(input: NewSpotInput, user: User): Promise<string> {
  const ref = await withTimeout(addDoc(collection(db, 'spots'), {
    name: input.name.trim(),
    type: input.type,
    address: input.address.trim(),
    lat: input.lat,
    lng: input.lng,
    unisex: input.unisex,
    openHours: input.openHours.trim() || '정보 없음',
    createdBy: user.uid,
    createdByName: publicName(user),
    createdAt: serverTimestamp(),
  }));
  return ref.id;
}

export async function deleteUserSpot(spotId: string): Promise<void> {
  await withTimeout(deleteDoc(doc(db, 'spots', spotId)));
}

/** 전체 리뷰 (장소 수가 적은 지금 규모에선 한 번에 받아 장소별로 묶어요) */
export async function fetchReviews(): Promise<SpotReview[]> {
  const snapshot = await withTimeout(getDocsFromServer(query(collection(db, 'reviews'), limit(1000))));
  return snapshot.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      spotId: data.spotId,
      uid: data.uid,
      authorName: data.authorName,
      rating: data.rating,
      text: data.text,
      createdAt: toDate(data.createdAt),
    };
  });
}

/** 리뷰 작성 · 수정 (같은 사람이 다시 쓰면 덮어써요) */
export async function saveReview(
  spotId: string,
  rating: number,
  text: string,
  user: User,
): Promise<void> {
  await withTimeout(
    setDoc(doc(db, 'reviews', `${spotId}_${user.uid}`), {
      spotId,
      uid: user.uid,
      authorName: publicName(user),
      rating,
      text: text.trim(),
      createdAt: serverTimestamp(),
    }),
  );
}

export async function deleteReview(spotId: string, uid: string): Promise<void> {
  await withTimeout(deleteDoc(doc(db, 'reviews', `${spotId}_${uid}`)));
}

/** Firestore 에러를 사용자에게 보여줄 문장으로 */
export function describeFirestoreError(error: unknown): string {
  const code = (error as { code?: string } | null)?.code ?? '';
  if (code === 'permission-denied') {
    return (
      '권한이 없어 저장하지 못했어요. 다시 로그인한 뒤 시도해 주세요.' +
      (import.meta.env.DEV ? ' (개발 모드: 로그인 상태와 firestore.rules 게시 여부 확인)' : '')
    );
  }
  if (code === 'not-found' || code === 'failed-precondition') {
    return '공유 저장소(Firestore)가 아직 만들어지지 않았어요.';
  }
  if (code === 'unavailable') {
    return '공유 저장소(Firestore)에 연결하지 못했어요. 데이터베이스가 만들어졌는지, 네트워크가 괜찮은지 확인해 주세요.';
  }
  return '공유 저장소에 연결하지 못했어요.';
}
