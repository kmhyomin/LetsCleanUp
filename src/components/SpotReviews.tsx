import { useState } from 'react';
import type { FormEvent } from 'react';
import styled from 'styled-components';
import { describeFirestoreError } from '../api/community';
import { averageRating } from '../data/spotStyle';
import { useAuth } from '../hooks/useAuth';
import { useDeleteReview, useSaveReview } from '../hooks/community';
import type { SpotReview } from '../types';
import { ErrorText } from './auth/form';
import { Badge, Button } from './common';

const Wrapper = styled.section`
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid ${({ theme }) => theme.color.border};
`;

const Head = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;

  h4 {
    font-size: 15px;
  }

  span {
    font-size: 13px;
    color: ${({ theme }) => theme.color.textSub};
  }
`;

const List = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const Item = styled.li`
  padding: 12px;
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.color.bg};

  p {
    margin-top: 4px;
    font-size: 14px;
    white-space: pre-wrap;
    word-break: break-word;
  }
`;

const Meta = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;

  small {
    margin-left: auto;
    color: ${({ theme }) => theme.color.textSub};
  }
`;

const Stars = styled.span`
  color: ${({ theme }) => theme.color.warning};
  letter-spacing: 1px;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const StarPicker = styled.div`
  display: flex;
  align-items: center;
  gap: 2px;

  span {
    margin-left: 8px;
    font-size: 13px;
    color: ${({ theme }) => theme.color.textSub};
  }
`;

const StarButton = styled.button<{ $on: boolean }>`
  padding: 2px 4px;
  font-size: 24px;
  line-height: 1;
  border: none;
  background: none;
  color: ${({ theme, $on }) => ($on ? theme.color.warning : theme.color.border)};
`;

const TextArea = styled.textarea`
  width: 100%;
  min-height: 72px;
  padding: 10px 12px;
  font: inherit;
  font-size: 14px;
  resize: vertical;
  border-radius: ${({ theme }) => theme.radius.sm};
  border: 2px solid ${({ theme }) => theme.color.border};

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.color.primary};
  }
`;

const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 8px;

  small {
    margin-right: auto;
    font-size: 12px;
    color: ${({ theme }) => theme.color.textSub};
  }
`;

const Empty = styled.p`
  font-size: 14px;
  color: ${({ theme }) => theme.color.textSub};
`;

const RATING_LABEL = ['', '별로예요', '아쉬워요', '보통이에요', '깨끗해요', '아주 깨끗해요'];
const stars = (rating: number) => '★'.repeat(rating) + '☆'.repeat(5 - rating);

interface FormProps {
  spotId: string;
  mine?: SpotReview;
}

/** 내 리뷰 작성 · 수정 */
function ReviewForm({ spotId, mine }: FormProps) {
  const { user } = useAuth();
  const save = useSaveReview(user);
  const remove = useDeleteReview();
  const [rating, setRating] = useState(mine?.rating ?? 0);
  const [text, setText] = useState(mine?.text ?? '');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (rating === 0 || save.isPending) return;
    save.mutate({ spotId, rating, text });
  };

  const error = save.error ?? remove.error;

  return (
    <Form onSubmit={handleSubmit} aria-label="리뷰 남기기">
      <StarPicker role="radiogroup" aria-label="청결 별점">
        {[1, 2, 3, 4, 5].map((n) => (
          <StarButton
            key={n}
            type="button"
            role="radio"
            aria-checked={rating === n}
            aria-label={`${n}점`}
            $on={n <= rating}
            onClick={() => setRating(n)}
          >
            ★
          </StarButton>
        ))}
        <span>{rating ? RATING_LABEL[rating] : '별점을 골라 주세요'}</span>
      </StarPicker>
      <TextArea
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={300}
        placeholder="청결 상태, 휴지 · 비누 비치, 이용 팁 등을 남겨 주세요."
        aria-label="리뷰 내용"
      />
      {error && <ErrorText role="alert">{describeFirestoreError(error)}</ErrorText>}
      <Actions>
        <small>{text.length} / 300</small>
        {mine && (
          <Button
            type="button"
            $variant="ghost"
            disabled={remove.isPending}
            onClick={() => user && remove.mutate({ spotId, uid: user.uid })}
          >
            삭제
          </Button>
        )}
        <Button type="submit" disabled={rating === 0 || save.isPending}>
          {save.isPending ? '저장 중…' : mine ? '리뷰 수정' : '리뷰 등록'}
        </Button>
      </Actions>
    </Form>
  );
}

interface Props {
  spotId: string;
  /** 이 장소의 리뷰 */
  reviews: SpotReview[];
  isLoading: boolean;
  error: unknown;
}

/** 장소 리뷰 목록 + 내 리뷰 작성 */
export function SpotReviews({ spotId, reviews, isLoading, error }: Props) {
  const { user } = useAuth();
  const mine = reviews.find((r) => r.uid === user?.uid);
  const avg = averageRating(reviews);
  const sorted = [...reviews].sort(
    (a, b) => (b.createdAt?.getTime() ?? Infinity) - (a.createdAt?.getTime() ?? Infinity),
  );

  return (
    <Wrapper aria-label="리뷰">
      <Head>
        <h4>리뷰</h4>
        {avg !== null && (
          <>
            <Stars aria-label={`평균 ${avg.toFixed(1)}점`}>{stars(Math.round(avg))}</Stars>
            <span>
              {avg.toFixed(1)} · {reviews.length}개
            </span>
          </>
        )}
      </Head>

      {error ? (
        <ErrorText role="alert">{describeFirestoreError(error)}</ErrorText>
      ) : (
        <>
          {/* 내 리뷰가 바뀌면(작성 · 삭제) 폼을 새로 그려 입력값을 맞춰요 */}
          <ReviewForm key={`${spotId}-${mine?.id ?? 'new'}-${mine?.createdAt?.getTime() ?? 0}`} spotId={spotId} mine={mine} />

          {isLoading && <Empty>리뷰를 불러오는 중…</Empty>}
          {!isLoading && sorted.length === 0 && <Empty>아직 리뷰가 없어요. 첫 리뷰를 남겨 주세요!</Empty>}
          <List>
            {sorted.map((r) => (
              <Item key={r.id}>
                <Meta>
                  <strong>{r.authorName}</strong>
                  {r.uid === user?.uid && <Badge>내 리뷰</Badge>}
                  <Stars aria-label={`${r.rating}점`}>{stars(r.rating)}</Stars>
                  <small>{r.createdAt?.toLocaleDateString('ko-KR') ?? '방금'}</small>
                </Meta>
                {r.text && <p>{r.text}</p>}
              </Item>
            ))}
          </List>
        </>
      )}
    </Wrapper>
  );
}
