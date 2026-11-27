import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { scoreColor, TYPE_ICON } from '../data/spotStyle';
import { KAKAO_MAP_KEY, loadKakaoMaps } from '../lib/kakaoMap';
import type { CleanSpot } from '../types';

const Container = styled.div`
  position: absolute;
  inset: 0;
`;

/** 서울시청 근처 (스팟이 없을 때 기본 중심) */
const DEFAULT_CENTER = { lat: 37.5665, lng: 126.978 };

/** 지도 위 핀 (카카오 CustomOverlay 에 넣을 DOM 요소) */
function createPin(spot: CleanSpot, active: boolean, onSelect: (id: string) => void) {
  const pin = document.createElement('button');
  const size = active ? 44 : 34;
  const color = scoreColor(spot.cleanScore);
  pin.type = 'button';
  pin.tabIndex = -1; // 방향키 이동은 오른쪽 목록에서
  pin.textContent = TYPE_ICON[spot.type];
  pin.setAttribute('aria-label', spot.name);
  pin.title = spot.name;
  Object.assign(pin.style, {
    display: 'grid',
    placeItems: 'center',
    width: `${size}px`,
    height: `${size}px`,
    padding: '0',
    fontSize: active ? '20px' : '16px',
    borderRadius: '50%',
    border: `3px solid ${color}`,
    background: '#fff',
    cursor: 'pointer',
    boxShadow: active ? `0 0 0 6px ${color}33` : '0 1px 3px rgba(0,0,0,0.2)',
  });
  pin.addEventListener('click', () => onSelect(spot.id));
  return pin;
}

interface Props {
  /** 지도에 표시할 스팟 (필터 적용 후) */
  spots: CleanSpot[];
  /** 현재 선택된 스팟 → 지도 중심을 이 위치로 이동 */
  selected?: CleanSpot;
  onSelect: (id: string) => void;
  /** SDK 를 못 불러왔을 때 (키 · 도메인 문제 등) → 부모가 간이 지도로 대체 */
  onLoadError: (message: string) => void;
}

/** 카카오맵 위에 클린 스팟 표시 */
export function KakaoSpotMap({ spots, selected, onSelect, onLoadError }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<kakao.maps.Map | null>(null);

  // SDK 로드 → 지도 생성 (한 번만)
  useEffect(() => {
    let cancelled = false;
    let observer: ResizeObserver | undefined;

    loadKakaoMaps(KAKAO_MAP_KEY)
      .then((maps) => {
        const container = containerRef.current;
        if (cancelled || !container) return;
        const instance = new maps.Map(container, {
          center: new maps.LatLng(DEFAULT_CENTER.lat, DEFAULT_CENTER.lng),
          level: 6,
        });
        // 화면 크기가 바뀌면 지도 크기도 다시 계산
        observer = new ResizeObserver(() => instance.relayout());
        observer.observe(container);
        setMap(instance);
      })
      .catch((error: Error) => {
        if (!cancelled) onLoadError(error.message);
      });

    return () => {
      cancelled = true;
      observer?.disconnect();
    };
  }, [onLoadError]);

  // 필터가 바뀌면 보이는 스팟이 모두 들어오게 범위 조정
  useEffect(() => {
    if (!map || spots.length === 0) return;
    const bounds = new kakao.maps.LatLngBounds();
    spots.forEach((s) => bounds.extend(new kakao.maps.LatLng(s.lat, s.lng)));
    map.setBounds(bounds, 40, 40, 40, 40);
  }, [map, spots]);

  // 핀 그리기 (선택 상태가 바뀌면 다시 그림 — 스팟 수가 적어서 충분해요)
  useEffect(() => {
    if (!map) return;
    const overlays = spots.map((spot) => {
      const active = spot.id === selected?.id;
      return new kakao.maps.CustomOverlay({
        map,
        position: new kakao.maps.LatLng(spot.lat, spot.lng),
        content: createPin(spot, active, onSelect),
        clickable: true,
        zIndex: active ? 2 : 1,
      });
    });
    return () => overlays.forEach((o) => o.setMap(null));
  }, [map, spots, selected?.id, onSelect]);

  // 목록에서 고른 스팟으로 지도 이동
  useEffect(() => {
    if (!map || !selected) return;
    map.panTo(new kakao.maps.LatLng(selected.lat, selected.lng));
  }, [map, selected]);

  return <Container ref={containerRef} />;
}
