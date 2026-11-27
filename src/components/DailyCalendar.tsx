import { useState } from 'react';
import type { FormEvent } from 'react';
import styled from 'styled-components';
import { toDateKey } from '../data/roadmap';
import { useLocalStorage, userKey } from '../hooks/useLocalStorage';
import { Button, Card, Section, SectionTitle } from './common';
import { SpotlightContainer, SpottableButton } from './spotlight';

const Layout = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;

  ${({ theme }) => theme.media.mobile} {
    grid-template-columns: 1fr;
  }
`;

const NoteCard = styled(Card)`
  display: flex;
  flex-direction: column;
  gap: 12px;
  background: linear-gradient(135deg, #f0fdf4, #ecfeff);
`;

const NoteLabel = styled.span`
  font-size: 13px;
  font-weight: 800;
  color: ${({ theme }) => theme.color.primaryDark};
`;

const NoteDate = styled.span`
  font-size: 13px;
  color: ${({ theme }) => theme.color.textSub};
`;

const Note = styled.blockquote<{ $muted: boolean }>`
  flex: 1;
  display: flex;
  align-items: center;
  margin: 0;
  font-size: ${({ $muted }) => ($muted ? '15px' : '20px')};
  font-weight: ${({ $muted }) => ($muted ? 500 : 700)};
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: keep-all;
  overflow-wrap: anywhere;
  color: ${({ theme, $muted }) => ($muted ? theme.color.textSub : theme.color.text)};

  ${({ theme }) => theme.media.mobile} {
    font-size: ${({ $muted }) => ($muted ? '15px' : '18px')};
  }
`;

const SavedAt = styled.small`
  font-size: 12px;
  color: ${({ theme }) => theme.color.textSub};
`;

const Form = styled.form`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const TextArea = styled.textarea`
  flex: 1;
  min-height: 96px;
  padding: 12px 14px;
  font: inherit;
  font-size: 16px;
  resize: none;
  border-radius: ${({ theme }) => theme.radius.sm};
  border: 2px solid ${({ theme }) => theme.color.border};
  background: ${({ theme }) => theme.color.surface};

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.color.primary};
  }
`;

const FormFoot = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;

  small {
    font-size: 12px;
    color: ${({ theme }) => theme.color.textSub};
  }
`;

const CalendarCard = styled(Card)`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const MonthNav = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;

  strong {
    font-size: 16px;
  }
`;

const NavButton = styled(SpottableButton)`
  width: 36px;
  height: 36px;
  font-size: 18px;
  border-radius: 50%;
  border: 1px solid ${({ theme }) => theme.color.border};
  background: ${({ theme }) => theme.color.surface};

  &:hover,
  &:focus {
    border-color: ${({ theme }) => theme.color.primary};
  }
`;

const Grid = styled(SpotlightContainer)`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
`;

const Weekday = styled.span<{ $dow: number }>`
  padding: 4px 0;
  text-align: center;
  font-size: 12px;
  font-weight: 700;
  color: ${({ theme, $dow }) =>
    $dow === 0 ? theme.color.danger : $dow === 6 ? theme.color.accent : theme.color.textSub};
`;

const Day = styled(SpottableButton)<{
  $dow: number;
  $today: boolean;
  $selected: boolean;
  $future: boolean;
  $hasNote: boolean;
}>`
  position: relative;
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  padding: 0;
  font-size: 14px;
  font-weight: ${({ $today, $selected }) => ($today || $selected ? 800 : 500)};
  border-radius: 50%;
  border: 2px solid ${({ theme, $today }) => ($today ? theme.color.primary : 'transparent')};
  background: ${({ theme, $selected }) => ($selected ? theme.color.primary : 'transparent')};
  color: ${({ theme, $dow, $selected }) =>
    $selected ? '#fff' : $dow === 0 ? theme.color.danger : $dow === 6 ? theme.color.accent : theme.color.text};
  opacity: ${({ $future, $selected }) => ($future && !$selected ? 0.4 : 1)};

  /* 한마디를 남긴 날 표시 */
  &::after {
    content: '';
    position: absolute;
    bottom: 3px;
    left: 50%;
    width: 5px;
    height: 5px;
    border-radius: 50%;
    transform: translateX(-50%);
    background: ${({ theme, $selected }) => ($selected ? '#fff' : theme.color.primary)};
    display: ${({ $hasNote }) => ($hasNote ? 'block' : 'none')};
  }

  &:hover,
  &:focus {
    border-color: ${({ theme }) => theme.color.primary};
  }
`;

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
const MAX_LENGTH = 100;

/** 날짜별 내 한마디 { 'YYYY-MM-DD': { text, savedAt } } — 한 번 저장하면 수정 불가 */
type DailyNotes = Record<string, { text: string; savedAt: string }>;

const startOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1);
const formatDay = (date: Date) =>
  `${date.getMonth() + 1}월 ${date.getDate()}일 (${WEEKDAYS[date.getDay()]})`;

interface Props {
  /** 사용자별로 따로 저장 */
  uid: string;
}

/** 오늘의 한마디(직접 작성 · 저장 후 수정 불가) + 달력 (날짜를 누르면 그날의 한마디) */
export function DailyCalendar({ uid }: Props) {
  const today = new Date();
  const todayKey = toDateKey(today);
  const [notes, setNotes] = useLocalStorage<DailyNotes>(userKey(uid, 'dailyNotes'), {});
  const [selected, setSelected] = useState(today);
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(today));
  const [draft, setDraft] = useState('');

  const selectedKey = toDateKey(selected);
  const isToday = selectedKey === todayKey;
  const isFuture = selectedKey > todayKey;
  const note = notes[selectedKey];

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const leadingBlanks = viewMonth.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const moveMonth = (delta: number) => setViewMonth(new Date(year, month + delta, 1));
  const backToToday = () => {
    setSelected(today);
    setViewMonth(startOfMonth(today));
  };

  const save = (event: FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    if (!window.confirm('저장하면 수정할 수 없어요. 이대로 저장할까요?')) return;
    // 이미 저장된 날은 덮어쓰지 않아요 (수정 불가)
    setNotes((prev) =>
      prev[todayKey] ? prev : { ...prev, [todayKey]: { text, savedAt: new Date().toISOString() } },
    );
    setDraft('');
  };

  const renderBody = () => {
    if (note) {
      return (
        <>
          <Note $muted={false}>“{note.text}”</Note>
          <SavedAt>
            {new Date(note.savedAt).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}에
            저장했어요 · 저장한 한마디는 수정할 수 없어요
          </SavedAt>
        </>
      );
    }
    if (isFuture) return <Note $muted>🔒 그날이 되면 한마디를 남길 수 있어요.</Note>;
    if (!isToday) return <Note $muted>이날은 한마디를 남기지 않았어요.</Note>;
    return (
      <Form onSubmit={save} aria-label="오늘의 한마디 쓰기">
        <TextArea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={MAX_LENGTH}
          placeholder="오늘 실천한 매너, 다짐, 느낀 점을 한마디로 남겨 보세요."
          aria-label="오늘의 한마디"
        />
        <FormFoot>
          <small>
            {draft.length} / {MAX_LENGTH} · 저장 후에는 수정할 수 없어요
          </small>
          <Button type="submit" disabled={!draft.trim()}>
            저장하기
          </Button>
        </FormFoot>
      </Form>
    );
  };

  return (
    <Section>
      <SectionTitle>오늘의 한마디 & 매너 달력</SectionTitle>
      <Layout>
        <NoteCard aria-live="polite">
          <NoteLabel>
            💬 {isToday ? '오늘의 한마디' : `${selected.getMonth() + 1}월 ${selected.getDate()}일의 한마디`}
          </NoteLabel>
          <NoteDate>{formatDay(selected)}</NoteDate>
          {renderBody()}
          {!isToday && (
            <Button as={SpottableButton} type="button" $variant="ghost" onClick={backToToday}>
              오늘로 돌아가기
            </Button>
          )}
        </NoteCard>

        <CalendarCard>
          <MonthNav>
            <NavButton type="button" aria-label="이전 달" onClick={() => moveMonth(-1)}>
              ‹
            </NavButton>
            <strong>
              {year}년 {month + 1}월
            </strong>
            <NavButton type="button" aria-label="다음 달" onClick={() => moveMonth(1)}>
              ›
            </NavButton>
          </MonthNav>

          <Grid spotlightId="daily-calendar" role="grid" aria-label={`${year}년 ${month + 1}월 달력`}>
            {WEEKDAYS.map((w, i) => (
              <Weekday key={w} $dow={i} aria-hidden>
                {w}
              </Weekday>
            ))}
            {Array.from({ length: leadingBlanks }, (_, i) => (
              <span key={`blank-${i}`} aria-hidden />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const date = new Date(year, month, i + 1);
              const key = toDateKey(date);
              const hasNote = Boolean(notes[key]);
              return (
                <Day
                  key={key}
                  type="button"
                  $dow={date.getDay()}
                  $today={key === todayKey}
                  $selected={key === selectedKey}
                  $future={key > todayKey}
                  $hasNote={hasNote}
                  aria-pressed={key === selectedKey}
                  aria-label={`${formatDay(date)}${key === todayKey ? ', 오늘' : ''}${hasNote ? ', 한마디 있음' : ''}`}
                  onClick={() => setSelected(date)}
                >
                  {i + 1}
                </Day>
              );
            })}
          </Grid>
        </CalendarCard>
      </Layout>
    </Section>
  );
}
