import { useCallback, useMemo, useState } from 'react';
import styled from 'styled-components';
import { describeFirestoreError } from '../api/community';
import { averageRating, scoreColor, TYPE_ICON } from '../data/spotStyle';
import { useDeleteSpot, useReviews, useUserSpots } from '../hooks/community';
import { useCleanSpots } from '../hooks/queries';
import { useAuth } from '../hooks/useAuth';
import { KAKAO_MAP_KEY } from '../lib/kakaoMap';
import type { CleanSpot, SpotReview } from '../types';
import { Badge, Button, Card, KeyHint, Section, SectionDesc, SectionTitle } from './common';
import { KakaoSpotMap } from './KakaoSpotMap';
import { SpotRegisterForm } from './SpotRegisterForm';
import { SpotReviews } from './SpotReviews';
import { SpotlightContainer, SpotlightList, SpottableButton } from './spotlight';

const Head = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 12px;

  ${({ theme }) => theme.media.mobile} {
    flex-direction: column;
    align-items: stretch;
  }
`;

const Filters = styled(SpotlightContainer)`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const FilterButton = styled(SpottableButton)<{ $selected: boolean }>`
  padding: 6px 14px;
  font-size: 14px;
  font-weight: 600;
  border-radius: 999px;
  border: 1px solid ${({ theme, $selected }) => ($selected ? theme.color.primary : theme.color.border)};
  color: ${({ theme, $selected }) => ($selected ? '#fff' : theme.color.text)};
  background: ${({ theme, $selected }) => ($selected ? theme.color.primary : theme.color.surface)};
`;

const Layout = styled.div`
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 16px;

  ${({ theme }) => theme.media.mobile} {
    grid-template-columns: 1fr;
  }
`;

const MapBox = styled.div<{ $picking?: boolean }>`
  position: relative;
  min-height: 360px;
  border-radius: ${({ theme }) => theme.radius.md};
  border: ${({ theme, $picking }) => ($picking ? `2px solid ${theme.color.primary}` : `1px solid ${theme.color.border}`)};
  background: #f8fafc;
  overflow: hidden;
  cursor: ${({ $picking }) => ($picking ? 'crosshair' : 'auto')};

  & > svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
`;

const Pin = styled.button<{ $color: string; $active: boolean }>`
  position: absolute;
  display: grid;
  place-items: center;
  width: ${({ $active }) => ($active ? '44px' : '34px')};
  height: ${({ $active }) => ($active ? '44px' : '34px')};
  padding: 0;
  font-size: ${({ $active }) => ($active ? '20px' : '16px')};
  border-radius: 50%;
  border: 3px solid ${({ $color }) => $color};
  background: #fff;
  transform: translate(-50%, -50%);
  box-shadow: ${({ $active, $color }) => ($active ? `0 0 0 6px ${$color}33` : 'none')};
  transition: all 0.2s;
  z-index: ${({ $active }) => ($active ? 2 : 1)};
`;

/** 지도 아래쪽 안내 문구 */
const MapNotice = styled.p`
  position: absolute;
  left: 8px;
  right: 8px;
  bottom: 8px;
  z-index: 3;
  padding: 6px 10px;
  font-size: 12px;
  border-radius: ${({ theme }) => theme.radius.sm};
  color: ${({ theme }) => theme.color.textSub};
  background: rgba(255, 255, 255, 0.92);
`;

const List = styled(SpotlightList)`
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 420px;
  overflow-y: auto;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const SpotItem = styled(SpottableButton)`
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 12px;
  text-align: left;
  border-radius: ${({ theme }) => theme.radius.sm};
  border: 2px solid ${({ theme }) => theme.color.border};
  background: ${({ theme }) => theme.color.surface};

  &:hover,
  &:focus,
  &[aria-current='true'] {
    border-color: ${({ theme }) => theme.color.primary};
    background: ${({ theme }) => theme.color.primarySoft};
  }

  small {
    font-size: 12px;
    color: ${({ theme }) => theme.color.textSub};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

const SpotText = styled.span`
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;

  strong {
    font-size: 15px;
  }
`;

const Rank = styled.i`
  font-style: normal;
  font-weight: 800;
  color: ${({ theme }) => theme.color.primary};
`;

const Detail = styled(Card)`
  h3 {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 17px;
  }

  dl {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    margin: 12px 0 0;
  }

  dt {
    font-size: 12px;
    color: ${({ theme }) => theme.color.textSub};
  }

  dd {
    margin: 2px 0 0;
    font-weight: 700;
  }
`;

const DetailMeta = styled.p`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
  font-size: 13px;
  color: ${({ theme }) => theme.color.textSub};

  button {
    margin-left: auto;
  }
`;

const Notice = styled(Card)`
  font-size: 14px;
  color: ${({ theme }) => theme.color.textSub};
  background: #fffbeb;
`;

type Filter = 'all' | CleanSpot['type'] | 'user';

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: '전체' },
  { key: 'restroom', label: '화장실' },
  { key: 'station', label: '역사' },
  { key: 'park', label: '공원' },
  { key: 'user', label: '사용자 제보' },
];

/** 아직 리뷰가 없는 사용자 제보 장소 */
const isUnrated = (spot: CleanSpot) => spot.source === 'user' && spot.cleanScore === 0;

/**
 * 클린 & 매너 스팟 지도
 * - 기본 스팟 + 사용자가 등록한 화장실(Firestore)을 함께 표시
 * - 장소마다 리뷰(별점 + 한 줄 평)를 남길 수 있어요
 * - 카카오맵 키가 없거나 지도를 못 불러오면 자체 간이 지도로 대체
 */
export function CleanMap() {
  const { user } = useAuth();
  const { data: officialSpots = [], isPending, isError } = useCleanSpots();
  const userSpotsQuery = useUserSpots();
  const reviewsQuery = useReviews();
  const deleteSpot = useDeleteSpot();

  const [filter, setFilter] = useState<Filter>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  /** 카카오맵 로드 실패 사유 (있으면 간이 지도로 대체) */
  const [kakaoError, setKakaoError] = useState<string | null>(null);
  const useKakao = KAKAO_MAP_KEY !== '' && kakaoError === null;

  /** 화장실 등록 중인지 + 고른 위치 */
  const [registering, setRegistering] = useState(false);
  const [draft, setDraft] = useState<{ lat: number; lng: number } | null>(null);
  const pickOnMap = useCallback((lat: number, lng: number) => setDraft({ lat, lng }), []);

  const reviewsBySpot = useMemo(() => {
    const map = new Map<string, SpotReview[]>();
    for (const r of reviewsQuery.data ?? []) {
      map.set(r.spotId, [...(map.get(r.spotId) ?? []), r]);
    }
    return map;
  }, [reviewsQuery.data]);

  // 기본 스팟 + 사용자 제보 장소 (제보 장소의 청결 점수 = 리뷰 평균 × 20)
  const allSpots = useMemo<CleanSpot[]>(() => {
    const official = officialSpots.map((s) => ({ ...s, source: 'official' as const }));
    const reported = (userSpotsQuery.data ?? []).map((s) => {
      const avg = averageRating(reviewsBySpot.get(s.id) ?? []);
      return { ...s, cleanScore: avg === null ? 0 : Math.round(avg * 20) };
    });
    return [...official, ...reported];
  }, [officialSpots, userSpotsQuery.data, reviewsBySpot]);

  const filtered = useMemo(
    () =>
      allSpots
        .filter((s) => filter === 'all' || (filter === 'user' ? s.source === 'user' : s.type === filter))
        .sort((a, b) => b.cleanScore - a.cleanScore),
    [allSpots, filter],
  );

  // 선택된 스팟이 필터에서 빠지면 1위 스팟을 보여줌
  const selected = filtered.find((s) => s.id === selectedId) ?? filtered[0];
  const selectedReviews = selected ? (reviewsBySpot.get(selected.id) ?? []) : [];
  const selectedAvg = averageRating(selectedReviews);

  const communityError = userSpotsQuery.error ?? reviewsQuery.error;

  const startRegister = () => {
    setRegistering(true);
    setDraft(null);
  };
  const stopRegister = () => {
    setRegistering(false);
    setDraft(null);
  };

  return (
    <Section>
      <Head>
        <div>
          <SectionTitle>클린 & 매너 스팟 지도</SectionTitle>
          <SectionDesc>깨끗한 화장실을 찾고, 내가 찾은 곳을 등록하고, 리뷰를 남겨 보세요.</SectionDesc>
        </div>
        {!registering && (
          <Button as={SpottableButton} type="button" onClick={startRegister}>
            + 화장실 등록
          </Button>
        )}
      </Head>

      {communityError && (
        <Notice role="status">
          사용자 제보 · 리뷰를 불러오지 못했어요. {describeFirestoreError(communityError)}
          {import.meta.env.DEV && ' (개발 모드 안내: Firestore 데이터베이스 생성 + firestore.rules 게시 필요)'}
        </Notice>
      )}

      {registering && (
        <SpotRegisterForm
          position={draft}
          onPositionChange={setDraft}
          canPickOnMap={useKakao}
          onCancel={stopRegister}
          onDone={(spotId) => {
            stopRegister();
            setFilter('all');
            setSelectedId(spotId);
          }}
        />
      )}

      <Filters spotlightId="spot-filters">
        {FILTERS.map((f) => (
          <FilterButton
            key={f.key}
            type="button"
            $selected={filter === f.key}
            onClick={() => {
              setFilter(f.key);
              setSelectedId(null);
            }}
          >
            {f.label}
          </FilterButton>
        ))}
      </Filters>

      {isPending && <Card>스팟 정보를 불러오는 중…</Card>}
      {isError && <Card>스팟 정보를 불러오지 못했어요.</Card>}

      {!isPending && !isError && (
        <Layout>
          {useKakao ? (
            <MapBox aria-label="클린 스팟 지도" $picking={registering}>
              <KakaoSpotMap
                spots={filtered}
                selected={selected}
                onSelect={setSelectedId}
                onLoadError={setKakaoError}
                onPick={registering ? pickOnMap : undefined}
                draft={registering ? draft : null}
              />
              {registering && <MapNotice role="status">지도를 눌러 등록할 화장실 위치를 골라 주세요.</MapNotice>}
            </MapBox>
          ) : (
            <MapBox aria-label="클린 스팟 지도 (간이)">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
                <path d="M0 62 C 20 55, 35 70, 55 62 S 85 55, 100 66" stroke="#bae6fd" strokeWidth="6" fill="none" />
                <path d="M10 0 L 30 100" stroke="#e5e7eb" strokeWidth="1.5" />
                <path d="M0 35 L 100 28" stroke="#e5e7eb" strokeWidth="1.5" />
                <path d="M65 0 L 70 100" stroke="#e5e7eb" strokeWidth="1.5" />
              </svg>
              {filtered.map((spot) => (
                <Pin
                  key={spot.id}
                  type="button"
                  style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                  $color={isUnrated(spot) ? '#9ca3af' : scoreColor(spot.cleanScore)}
                  $active={spot.id === selected?.id}
                  onClick={() => setSelectedId(spot.id)}
                  tabIndex={-1}
                  aria-label={spot.name}
                >
                  {TYPE_ICON[spot.type]}
                </Pin>
              ))}
              {kakaoError ? (
                <MapNotice role="status">
                  실제 지도를 불러오지 못해 간이 지도로 보여드려요.
                  {import.meta.env.DEV && ` (${kakaoError})`}
                </MapNotice>
              ) : (
                import.meta.env.DEV && (
                  <MapNotice>
                    개발 모드 안내: .env.local 에 VITE_KAKAO_MAP_KEY 를 넣으면 카카오맵으로 보여요.
                  </MapNotice>
                )
              )}
            </MapBox>
          )}

          <List spotlightId="spot-list">
            {filtered.length === 0 && <li>이 조건에 맞는 장소가 아직 없어요.</li>}
            {filtered.map((spot, i) => {
              const spotReviews = reviewsBySpot.get(spot.id) ?? [];
              const avg = averageRating(spotReviews);
              return (
                <li key={spot.id}>
                  <SpotItem
                    type="button"
                    aria-current={spot.id === selected?.id}
                    onClick={() => setSelectedId(spot.id)}
                    onFocus={() => setSelectedId(spot.id)}
                  >
                    <Rank>{i + 1}</Rank>
                    <SpotText>
                      <strong>
                        {TYPE_ICON[spot.type]} {spot.name}
                      </strong>
                      <small>
                        {spot.address || '주소 정보 없음'}
                        {avg !== null && ` · ★ ${avg.toFixed(1)} (${spotReviews.length})`}
                      </small>
                    </SpotText>
                    {isUnrated(spot) ? (
                      <Badge $color="#9ca3af">NEW</Badge>
                    ) : (
                      <Badge $color={scoreColor(spot.cleanScore)}>{spot.cleanScore}점</Badge>
                    )}
                  </SpotItem>
                </li>
              );
            })}
          </List>
        </Layout>
      )}

      {selected && (
        <Detail>
          <h3>
            {TYPE_ICON[selected.type]} {selected.name}
            {selected.source === 'user' && <Badge $color="#8b5cf6">사용자 제보</Badge>}
          </h3>
          {selected.source === 'user' && (
            <DetailMeta>
              <span>{selected.createdByName ?? '회원'}님이 등록했어요</span>
              {selected.createdBy === user?.uid && (
                <Button
                  type="button"
                  $variant="ghost"
                  disabled={deleteSpot.isPending}
                  onClick={() => {
                    if (window.confirm(`'${selected.name}' 등록을 삭제할까요?`)) {
                      deleteSpot.mutate(selected.id, { onSuccess: () => setSelectedId(null) });
                    }
                  }}
                >
                  등록 삭제
                </Button>
              )}
            </DetailMeta>
          )}
          <dl>
            <div>
              <dt>청결 점수</dt>
              <dd>
                {isUnrated(selected)
                  ? '리뷰 대기 중'
                  : selected.source === 'user' && selectedAvg !== null
                    ? `${selected.cleanScore}점 (★ ${selectedAvg.toFixed(1)})`
                    : `${selected.cleanScore}점`}
              </dd>
            </div>
            <div>
              <dt>개방 시간</dt>
              <dd>{selected.openHours}</dd>
            </div>
            <div>
              <dt>남녀공용</dt>
              <dd>{selected.unisex ? '공용' : '분리'}</dd>
            </div>
          </dl>

          <SpotReviews
            spotId={selected.id}
            reviews={selectedReviews}
            isLoading={reviewsQuery.isPending}
            error={reviewsQuery.error}
          />
        </Detail>
      )}

      <KeyHint>
        목록에서 <kbd>↑</kbd>
        <kbd>↓</kbd> 로 스팟 이동
      </KeyHint>
    </Section>
  );
}
