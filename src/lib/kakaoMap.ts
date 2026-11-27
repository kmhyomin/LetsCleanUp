/** .env.local 의 카카오 JavaScript 키 (없으면 빈 문자열) */
export const KAKAO_MAP_KEY = import.meta.env.VITE_KAKAO_MAP_KEY?.trim() ?? '';

const SDK_URL = 'https://dapi.kakao.com/v2/maps/sdk.js';
const LOAD_TIMEOUT_MS = 10_000;

let loading: Promise<typeof kakao.maps> | null = null;

/**
 * 카카오맵 SDK 를 한 번만 불러와요. (여러 번 호출해도 같은 Promise)
 * 키가 틀리거나 도메인이 등록되지 않았으면 reject → 호출한 쪽에서 간이 지도로 대체
 */
export function loadKakaoMaps(appKey: string): Promise<typeof kakao.maps> {
  if (window.kakao?.maps?.LatLng) return Promise.resolve(window.kakao.maps);
  if (loading) return loading;

  loading = new Promise<typeof kakao.maps>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `${SDK_URL}?appkey=${encodeURIComponent(appKey)}&autoload=false`;
    script.async = true;

    const fail = (reason: string) => {
      clearTimeout(timer);
      script.remove();
      loading = null; // 다음에 다시 시도할 수 있게
      reject(new Error(reason));
    };
    const timer = window.setTimeout(() => fail('카카오맵 SDK 응답이 없어요.'), LOAD_TIMEOUT_MS);

    script.onload = () => {
      if (!window.kakao?.maps) {
        fail('카카오맵 SDK 를 불러왔지만 사용할 수 없어요. (키 · 도메인 · 카카오맵 사용 설정 확인)');
        return;
      }
      window.kakao.maps.load(() => {
        clearTimeout(timer);
        resolve(window.kakao!.maps);
      });
    };
    script.onerror = () =>
      fail('카카오맵 SDK 를 불러오지 못했어요. (키 · JavaScript SDK 도메인 · 카카오맵 사용 설정 확인)');

    document.head.appendChild(script);
  });

  return loading;
}
