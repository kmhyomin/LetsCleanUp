import { useEffect } from 'react';
import { Spotlight } from '@enact/spotlight';
import styled, { css } from 'styled-components';
import { CATEGORY_COLOR, CATEGORY_LABEL } from '../data/category';
import { getLevel, getRoadmapDay, LEVEL_LABEL, ROADMAPS } from '../data/roadmap';
import type { RoadmapDay } from '../types';
import { Badge, Button, Card, KeyHint, Section, SectionDesc, SectionTitle } from './common';
import { SpotlightList, SpottableButton } from './spotlight';

const Head = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 12px;

  h2 {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  ${({ theme }) => theme.media.mobile} {
    flex-direction: column;
    align-items: stretch;
  }
`;

const Days = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const DayCard = styled(Card)<{ $highlight: boolean }>`
  border-color: ${({ $highlight, theme }) => ($highlight ? theme.color.primary : theme.color.border)};
  border-width: ${({ $highlight }) => ($highlight ? '2px' : '1px')};

  h3 {
    margin-top: 8px;
    font-size: 18px;
  }

  & > p {
    font-size: 14px;
    color: ${({ theme }) => theme.color.textSub};
  }
`;

/** 내일 미션 미리보기: 아래로 갈수록 투명해지며 사라지는 카드 (클릭 · 포커스 불가) */
const TomorrowCard = styled(DayCard)`
  max-height: 210px;
  overflow: hidden;
  pointer-events: none;
  user-select: none;
  -webkit-mask-image: linear-gradient(to bottom, #000 0%, rgba(0, 0, 0, 0.55) 45%, transparent 100%);
  mask-image: linear-gradient(to bottom, #000 0%, rgba(0, 0, 0, 0.55) 45%, transparent 100%);
`;

const DayMeta = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: ${({ theme }) => theme.color.textSub};
`;

const Tag = styled.span`
  margin-left: auto;
  font-weight: 700;
  color: ${({ theme }) => theme.color.primary};
`;

const taskList = css`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 14px 0 0;
  padding: 0;
  list-style: none;
`;

const Tasks = styled(SpotlightList)`
  ${taskList}
`;

const PreviewTasks = styled.ul`
  ${taskList}
`;

const taskItem = css<{ $checked: boolean }>`
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 10px 12px;
  text-align: left;
  border-radius: ${({ theme }) => theme.radius.sm};
  border: 2px solid transparent;
  background: ${({ theme, $checked }) => ($checked ? theme.color.primarySoft : theme.color.bg)};

  span {
    display: flex;
    flex-direction: column;
  }

  strong {
    font-size: 15px;
    text-decoration: ${({ $checked }) => ($checked ? 'line-through' : 'none')};
  }

  small {
    font-size: 13px;
    color: ${({ theme }) => theme.color.textSub};
  }
`;

const Task = styled(SpottableButton)<{ $checked: boolean }>`
  ${taskItem}

  &:hover,
  &:focus {
    border-color: ${({ theme }) => theme.color.primary};
  }
`;

const PreviewTask = styled.div<{ $checked: boolean }>`
  ${taskItem}
`;

const Check = styled.i<{ $checked: boolean }>`
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  font-style: normal;
  font-size: 13px;
  font-weight: 800;
  border-radius: 6px;
  color: #fff;
  border: 2px solid ${({ theme }) => theme.color.primary};
  background: ${({ theme, $checked }) => ($checked ? theme.color.primary : '#fff')};
`;

const LastDayNote = styled.p`
  text-align: center;
  font-size: 14px;
  color: ${({ theme }) => theme.color.textSub};
`;

/** 일차 카드 상단: 카테고리 · n일 차 · 오른쪽 태그 */
function DayHeader({ day, tag }: { day: RoadmapDay; tag: string }) {
  return (
    <>
      <DayMeta>
        <Badge $color={CATEGORY_COLOR[day.category]}>{CATEGORY_LABEL[day.category]}</Badge>
        <span>{day.day}일 차</span>
        <Tag>{tag}</Tag>
      </DayMeta>
      <h3>{day.title}</h3>
      <p>{day.summary}</p>
    </>
  );
}

interface Props {
  /** 수준 진단 점수 (0 ~ 100) → 구간별 로드맵 */
  score: number;
  /** 로드맵 시작일 'YYYY-MM-DD' (이 날이 1일 차) */
  startDate: string;
  completed: string[];
  onToggle: (taskId: string) => void;
  onRetry: () => void;
}

/** 1단계: 매너 및 청결 로드맵 트래킹 (하루 단위) */
export function Roadmap({ score, startDate, completed, onToggle, onRetry }: Props) {
  // 진단 직후 로드맵이 열리면 오늘의 첫 미션으로 포커스 이동
  useEffect(() => {
    Spotlight.focus('roadmap-tasks');
  }, []);

  const level = getLevel(score);
  const days = ROADMAPS[level];
  const todayNumber = getRoadmapDay(startDate, days.length);
  const today = days[todayNumber - 1];
  const tomorrow = days[todayNumber] as RoadmapDay | undefined;
  const todayDone = today.tasks.every((t) => completed.includes(t.id));

  return (
    <Section>
      <Head>
        <div>
          <SectionTitle>
            나의 매너 로드맵 <Badge>{LEVEL_LABEL[level]} · {score}점</Badge>
          </SectionTitle>
          <SectionDesc>
            하루에 한 걸음씩, 오늘의 미션을 실천하고 체크해 보세요. ({days.length}일 중 {todayNumber}일 차)
          </SectionDesc>
        </div>
        <Button as={SpottableButton} type="button" $variant="ghost" onClick={onRetry}>
          수준 다시 진단하기
        </Button>
      </Head>

      <Days>
        <DayCard $highlight>
          <DayHeader day={today} tag={todayDone ? '오늘 미션 완료!' : '오늘의 미션'} />
          <Tasks spotlightId="roadmap-tasks">
            {today.tasks.map((task) => {
              const checked = completed.includes(task.id);
              return (
                <li key={task.id}>
                  <Task
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    $checked={checked}
                    onClick={() => onToggle(task.id)}
                  >
                    <Check $checked={checked}>{checked ? '✓' : ''}</Check>
                    <span>
                      <strong>{task.title}</strong>
                      <small>{task.description}</small>
                    </span>
                  </Task>
                </li>
              );
            })}
          </Tasks>
        </DayCard>

        {tomorrow ? (
          <TomorrowCard $highlight={false} aria-label={`내일 미션 미리보기: ${tomorrow.title}`}>
            <DayHeader day={tomorrow} tag="내일 열려요" />
            <PreviewTasks aria-hidden>
              {tomorrow.tasks.map((task) => (
                <li key={task.id}>
                  <PreviewTask $checked={false}>
                    <Check $checked={false} />
                    <span>
                      <strong>{task.title}</strong>
                      <small>{task.description}</small>
                    </span>
                  </PreviewTask>
                </li>
              ))}
            </PreviewTasks>
          </TomorrowCard>
        ) : (
          <LastDayNote>
            로드맵 마지막 날이에요! 다 마치면 수준을 다시 진단해서 다음 로드맵을 받아 보세요.
          </LastDayNote>
        )}
      </Days>

      <KeyHint>
        <kbd>↑</kbd>
        <kbd>↓</kbd> 로 이동, <kbd>Enter</kbd> 로 완료 체크
      </KeyHint>
    </Section>
  );
}
