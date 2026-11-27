import { useState } from 'react';
import type { FormEvent } from 'react';
import styled from 'styled-components';
import { describeFirestoreError } from '../api/community';
import { useAuth } from '../hooks/useAuth';
import { useAddSpot } from '../hooks/community';
import type { CleanSpot } from '../types';
import { ErrorText, Field, Input } from './auth/form';
import { Button, Card } from './common';

const Box = styled(Card)`
  display: flex;
  flex-direction: column;
  gap: 14px;

  h3 {
    font-size: 17px;
  }
`;

const Row = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;

  ${({ theme }) => theme.media.mobile} {
    grid-template-columns: 1fr;
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 12px 14px;
  font: inherit;
  font-size: 15px;
  font-weight: 400;
  border-radius: ${({ theme }) => theme.radius.sm};
  border: 2px solid ${({ theme }) => theme.color.border};
  background: ${({ theme }) => theme.color.surface};
`;

const LocationBox = styled.div<{ $ready: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  font-size: 14px;
  border-radius: ${({ theme }) => theme.radius.sm};
  border: 2px dashed ${({ theme, $ready }) => ($ready ? theme.color.primary : theme.color.border)};
  background: ${({ theme, $ready }) => ($ready ? theme.color.primarySoft : theme.color.bg)};

  ${({ theme }) => theme.media.mobile} {
    flex-direction: column;
    align-items: stretch;
  }
`;

const ToggleGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;

  > span {
    font-size: 13px;
    font-weight: 600;
  }
`;

const ToggleRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
`;

/** 남녀 분리 / 공용 큰 토글 버튼 */
const ToggleButton = styled.button<{ $on: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 56px;
  padding: 12px;
  font-size: 16px;
  font-weight: 700;
  border-radius: ${({ theme }) => theme.radius.sm};
  border: 2px solid ${({ theme, $on }) => ($on ? theme.color.primary : theme.color.border)};
  color: ${({ theme, $on }) => ($on ? '#fff' : theme.color.text)};
  background: ${({ theme, $on }) => ($on ? theme.color.primary : theme.color.surface)};
  transition:
    background 0.15s,
    border-color 0.15s;

  &:hover,
  &:focus-visible {
    border-color: ${({ theme }) => theme.color.primary};
  }

  span {
    font-size: 22px;
  }
`;

const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
`;

const TYPE_OPTIONS: { value: CleanSpot['type']; label: string }[] = [
  { value: 'restroom', label: '🚻 화장실' },
  { value: 'station', label: '🚇 역사' },
  { value: 'park', label: '🌳 공원' },
];

interface Props {
  /** 지도에서 고른 위치 (부모가 관리 — 지도 📍 와 공유) */
  position: { lat: number; lng: number } | null;
  onPositionChange: (position: { lat: number; lng: number } | null) => void;
  /** 카카오맵이 떠 있어서 지도를 눌러 위치를 고를 수 있는지 */
  canPickOnMap: boolean;
  onCancel: () => void;
  /** 등록 완료 → 새 장소 id */
  onDone: (spotId: string) => void;
}

/** 내가 찾은 화장실 · 장소 등록 */
export function SpotRegisterForm({ position, onPositionChange, canPickOnMap, onCancel, onDone }: Props) {
  const { user } = useAuth();
  const addSpot = useAddSpot(user);
  const [name, setName] = useState('');
  const [type, setType] = useState<CleanSpot['type']>('restroom');
  const [address, setAddress] = useState('');
  const [openHours, setOpenHours] = useState('');
  const [unisex, setUnisex] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const pickMyLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('이 브라우저는 현재 위치를 지원하지 않아요.');
      return;
    }
    setLocating(true);
    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        onPositionChange({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      () => {
        setLocating(false);
        setLocationError('현재 위치를 가져오지 못했어요. 위치 권한을 확인해 주세요.');
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  };

  const canSubmit = name.trim().length > 0 && position !== null && !addSpot.isPending;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit || !position) return;
    addSpot.mutate(
      { name, type, address, openHours, unisex, lat: position.lat, lng: position.lng },
      { onSuccess: (spotId) => onDone(spotId) },
    );
  };

  return (
    <Box as="form" onSubmit={handleSubmit} aria-label="화장실 등록">
      <h3>📍 내가 찾은 화장실 등록하기</h3>

      <LocationBox $ready={position !== null}>
        <span>
          {position
            ? `위치 선택됨 (${position.lat.toFixed(5)}, ${position.lng.toFixed(5)})`
            : canPickOnMap
              ? '지도에서 화장실 위치를 눌러 주세요.'
              : '아래 버튼으로 현재 위치를 사용해 주세요.'}
        </span>
        <Button type="button" $variant="ghost" onClick={pickMyLocation} disabled={locating}>
          {locating ? '위치 찾는 중…' : '내 현재 위치 사용'}
        </Button>
      </LocationBox>
      {locationError && <ErrorText role="alert">{locationError}</ErrorText>}

      <Row>
        <Field>
          이름 *
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
            placeholder="예: ○○빌딩 1층 개방화장실"
            required
          />
        </Field>
        <Field>
          종류
          <Select value={type} onChange={(e) => setType(e.target.value as CleanSpot['type'])}>
            {TYPE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </Field>
      </Row>

      <Row>
        <Field>
          주소 · 위치 설명
          <Input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            maxLength={80}
            placeholder="예: 서울 중구 ○○로 12, 지하 1층"
          />
        </Field>
        <Field>
          개방 시간
          <Input
            value={openHours}
            onChange={(e) => setOpenHours(e.target.value)}
            maxLength={30}
            placeholder="예: 24시간 / 09:00 ~ 22:00"
          />
        </Field>
      </Row>

      <ToggleGroup>
        <span id="unisex-label">화장실 구분</span>
        <ToggleRow role="radiogroup" aria-labelledby="unisex-label">
          <ToggleButton
            type="button"
            role="radio"
            aria-checked={!unisex}
            $on={!unisex}
            onClick={() => setUnisex(false)}
          >
            <span aria-hidden>🚹🚺</span>
            남녀 분리
          </ToggleButton>
          <ToggleButton
            type="button"
            role="radio"
            aria-checked={unisex}
            $on={unisex}
            onClick={() => setUnisex(true)}
          >
            <span aria-hidden>🚻</span>
            남녀 공용
          </ToggleButton>
        </ToggleRow>
      </ToggleGroup>

      {addSpot.isError && <ErrorText role="alert">{describeFirestoreError(addSpot.error)}</ErrorText>}

      <Actions>
        <Button type="button" $variant="ghost" onClick={onCancel}>
          취소
        </Button>
        <Button type="submit" disabled={!canSubmit}>
          {addSpot.isPending ? '등록 중…' : '등록하기'}
        </Button>
      </Actions>
    </Box>
  );
}
