/**
 * 카카오맵 JavaScript SDK 중 이 앱에서 쓰는 부분만 타입으로 정의
 * https://apis.map.kakao.com/web/documentation/
 */
declare namespace kakao.maps {
  function load(callback: () => void): void;

  class LatLng {
    constructor(lat: number, lng: number);
    getLat(): number;
    getLng(): number;
  }

  class LatLngBounds {
    constructor();
    extend(latlng: LatLng): void;
  }

  interface MapOptions {
    center: LatLng;
    /** 확대 수준 (작을수록 확대, 1 ~ 14) */
    level?: number;
  }

  class Map {
    constructor(container: HTMLElement, options: MapOptions);
    setCenter(latlng: LatLng): void;
    panTo(latlng: LatLng): void;
    setLevel(level: number): void;
    setBounds(bounds: LatLngBounds, paddingTop?: number, paddingRight?: number, paddingBottom?: number, paddingLeft?: number): void;
    relayout(): void;
  }

  interface CustomOverlayOptions {
    map?: Map;
    position: LatLng;
    content: HTMLElement | string;
    xAnchor?: number;
    yAnchor?: number;
    zIndex?: number;
    clickable?: boolean;
  }

  class CustomOverlay {
    constructor(options: CustomOverlayOptions);
    setMap(map: Map | null): void;
    setZIndex(zIndex: number): void;
  }

  interface MouseEvent {
    latLng: LatLng;
  }

  namespace event {
    function addListener(target: Map, type: 'click', handler: (event: MouseEvent) => void): void;
    function removeListener(target: Map, type: 'click', handler: (event: MouseEvent) => void): void;
  }
}

interface Window {
  kakao?: { maps: typeof kakao.maps };
}
