import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { User } from 'firebase/auth';
import {
  addUserSpot,
  deleteReview,
  deleteUserSpot,
  fetchReviews,
  fetchUserSpots,
  saveReview,
} from '../api/community';
import type { NewSpotInput } from '../types';

export const communityKeys = {
  userSpots: ['community', 'spots'] as const,
  reviews: ['community', 'reviews'] as const,
};

/** 사용자들이 등록한 장소 (Firestore) */
export const useUserSpots = () =>
  useQuery({ queryKey: communityKeys.userSpots, queryFn: fetchUserSpots, retry: 0 });

/** 전체 리뷰 (Firestore) */
export const useReviews = () =>
  useQuery({ queryKey: communityKeys.reviews, queryFn: fetchReviews, retry: 0 });

export function useAddSpot(user: User | null) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: NewSpotInput) => {
      if (!user) throw new Error('로그인이 필요해요.');
      return addUserSpot(input, user);
    },
    onSuccess: () => client.invalidateQueries({ queryKey: communityKeys.userSpots }),
  });
}

export function useDeleteSpot() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: deleteUserSpot,
    onSuccess: () => client.invalidateQueries({ queryKey: communityKeys.userSpots }),
  });
}

export function useSaveReview(user: User | null) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ spotId, rating, text }: { spotId: string; rating: number; text: string }) => {
      if (!user) throw new Error('로그인이 필요해요.');
      return saveReview(spotId, rating, text, user);
    },
    onSuccess: () => client.invalidateQueries({ queryKey: communityKeys.reviews }),
  });
}

export function useDeleteReview() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ spotId, uid }: { spotId: string; uid: string }) => deleteReview(spotId, uid),
    onSuccess: () => client.invalidateQueries({ queryKey: communityKeys.reviews }),
  });
}
