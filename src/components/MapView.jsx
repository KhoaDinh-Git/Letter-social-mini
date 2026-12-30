import { useEffect, useRef, useState } from 'react';
import * as mapboxgl from 'mapbox-gl/esm';
import MapboxGeocoder from '@mapbox/mapbox-gl-geocoder';
import 'mapbox-gl/dist/mapbox-gl.css';
import '@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css';

const HCM_CENTER = [106.7009, 10.7769]; // Mapbox dùng thứ tự [longitude, latitude].

function MapView({ onLocationChange, selectedLocation, theme = 'light' }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const callbackRef = useRef(onLocationChange);
  const token = import.meta.env.VITE_MAPBOX_TOKEN;
  const [mapError, setMapError] = useState('');

  // Giữ callback mới nhất mà không phải khởi tạo lại bản đồ mỗi lần App render.
  useEffect(() => {
    callbackRef.current = onLocationChange;
  }, [onLocationChange]);

  useEffect(() => {
    if (!token || !containerRef.current) return undefined;

    let geocoder;
    let disposed = false;
    setMapError('');

    const map = new mapboxgl.Map({
      accessToken: token,
      container: containerRef.current,
      style: theme === 'dark' ? 'mapbox://styles/mapbox/dark-v11' : 'mapbox://styles/mapbox/streets-v12',
      center: HCM_CENTER,
      zoom: 11,
    });
    mapRef.current = map;

    map.addControl(new mapboxgl.NavigationControl(), 'top-right');

    const marker = new mapboxgl.Marker({ color: '#e63946' })
      .setLngLat(HCM_CENTER)
      .addTo(map);
    markerRef.current = marker;

    const handleMapClick = (event) => {
      const { lng, lat } = event.lngLat;
      marker.setLngLat([lng, lat]);
      callbackRef.current?.({ lng, lat, placeName: 'Vị trí đã chọn trên bản đồ' });
    };

    const handleGeocoderResult = (event) => {
      const [lng, lat] = event.result.center;
      marker.setLngLat([lng, lat]);
      callbackRef.current?.({
        lng,
        lat,
        placeName: event.result.place_name || event.result.text || 'Địa điểm đã tìm',
      });
    };

    const handleMapError = (event) => {
      if (disposed) return;
      const message = event?.error?.message || 'Không thể tải bản đồ Mapbox.';
      setMapError(message);
    };

    map.on('click', handleMapClick);
    map.on('error', handleMapError);

    geocoder = new MapboxGeocoder({
      accessToken: token,
      mapboxgl,
      marker: false,
      placeholder: 'Nhập địa chỉ, tên đường hoặc địa điểm tại Việt Nam...',
      countries: 'vn',
      language: 'vi,en',
      proximity: { longitude: HCM_CENTER[0], latitude: HCM_CENTER[1] },
      trackProximity: true,
      minLength: 2,
      limit: 8,
      fuzzyMatch: true,
      autocomplete: true,
      clearOnBlur: false,
      flyTo: { zoom: 15, speed: 1.15, curve: 1.35 },
    });
    geocoder.on('result', handleGeocoderResult);
    map.addControl(geocoder, 'top-left');

    return () => {
      disposed = true;
      map.off('click', handleMapClick);
      map.off('error', handleMapError);
      if (geocoder) geocoder.off('result', handleGeocoderResult);
      marker.remove();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [token, theme]);

  // Đồng bộ Marker khi vị trí được chọn từ state hoặc khi quay lại trang bản đồ.
  useEffect(() => {
    if (!selectedLocation || !markerRef.current || !mapRef.current) return;
    const point = [selectedLocation.lng, selectedLocation.lat];
    markerRef.current.setLngLat(point);
    mapRef.current.flyTo({ center: point, zoom: 14, essential: true });
  }, [selectedLocation, theme]);

  if (!token) {
    return (
      <div className="map-setup-message" role="alert">
        <strong>Chưa cấu hình Mapbox Public Token</strong>
        <p>Tạo file <code>.env.local</code> ở thư mục gốc và khai báo <code>VITE_MAPBOX_TOKEN=pk...</code>, sau đó khởi động lại <code>npm run dev</code>.</p>
        <a href="https://account.mapbox.com/access-tokens/" target="_blank" rel="noreferrer">Mở trang lấy Mapbox token ↗</a>
      </div>
    );
  }

  return (
    <div className="map-view-wrap">
      <div ref={containerRef} className="map-container" aria-label="Bản đồ cộng đồng Letters Social" />
      {mapError && <p className="map-inline-error" role="alert">Mapbox thông báo: {mapError}. Hãy kiểm tra token, kết nối Internet và quyền URL của token.</p>}
    </div>
  );
}

export default MapView;
