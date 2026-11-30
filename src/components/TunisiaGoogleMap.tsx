/// <reference types="google.maps" />
import React, { useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  APILoadingStatus,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Clock,
  ExternalLink,
  Navigation,
  Phone,
  RotateCcw,
  Route as RouteIcon,
  X,
} from 'lucide-react';
import { DirectoryStructureType, Language, SupportStructure } from '../types';

export interface StructureWithDistance extends SupportStructure {
  distanceKm?: number;
}

export interface UserLocationPoint {
  lat: number;
  lng: number;
  source: 'gps' | 'gov';
  label?: string;
}

interface TypeMeta {
  label: string;
  badge: string;
  pinColor: string;
}

interface TunisiaGoogleMapProps {
  apiKey: string;
  language: Language;
  centers: StructureWithDistance[];
  selectedCenterId: string | null;
  onSelectCenter: (id: string | null) => void;
  userCoords: UserLocationPoint | null;
  getTypeMeta: (type: DirectoryStructureType) => TypeMeta;
  routeTargetId: string | null;
  onRequestRoute: (centerId: string) => void;
  onClearRoute: () => void;
  fallbackView: React.ReactNode;
}

const TUNISIA_DEFAULT_CENTER = { lat: 35.6, lng: 9.8 };
const TUNISIA_DEFAULT_ZOOM = 6.5;

function MapCameraController({
  selectedCenter,
  userCoords,
  resetSignal,
}: {
  selectedCenter: StructureWithDistance | null;
  userCoords: UserLocationPoint | null;
  resetSignal: number;
}) {
  const map = useMap();

  useEffect(() => {
    if (!map || !selectedCenter) return;
    map.panTo({ lat: selectedCenter.lat, lng: selectedCenter.lng });
    const currentZoom = map.getZoom() ?? TUNISIA_DEFAULT_ZOOM;
    if (currentZoom < 12) {
      map.setZoom(13);
    }
  }, [map, selectedCenter]);

  useEffect(() => {
    if (!map || !userCoords || selectedCenter) return;
    map.panTo({ lat: userCoords.lat, lng: userCoords.lng });
    map.setZoom(10);
  }, [map, userCoords, selectedCenter]);

  useEffect(() => {
    if (!map || resetSignal === 0) return;
    map.panTo(TUNISIA_DEFAULT_CENTER);
    map.setZoom(TUNISIA_DEFAULT_ZOOM);
  }, [map, resetSignal]);

  return null;
}

function StructureMarkerItem({
  center,
  isSelected,
  typeMeta,
  language,
  hasUserCoords,
  isRouteActive,
  onSelect,
  onClose,
  onRequestRoute,
}: {
  key?: string;
  center: StructureWithDistance;
  isSelected: boolean;
  typeMeta: TypeMeta;
  language: Language;
  hasUserCoords: boolean;
  isRouteActive: boolean;
  onSelect: () => void;
  onClose: () => void;
  onRequestRoute: () => void;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  const labels = {
    fr: {
      call: 'Appeler',
      maps: 'Google Maps',
      route: isRouteActive ? 'Itinéraire tracé' : "Tracer l'itinéraire",
    },
    ar: {
      call: 'اتصال',
      maps: 'خرائط غوغل',
      route: isRouteActive ? 'المسار معروض' : 'رسم المسار',
    },
    en: {
      call: 'Call',
      maps: 'Google Maps',
      route: isRouteActive ? 'Route Active' : 'Preview Route',
    },
  }[language];

  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${center.lat},${center.lng}`;

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: center.lat, lng: center.lng }}
        onClick={onSelect}
        title={center.name[language]}
        zIndex={isSelected ? 50 : 10}
      >
        <Pin
          background={typeMeta.pinColor}
          borderColor="#FFFFFF"
          glyphColor="#FFFFFF"
          scale={isSelected ? 1.25 : 1.0}
        />
      </AdvancedMarker>

      {isSelected && marker && (
        <InfoWindow
          anchor={marker}
          onCloseClick={onClose}
          maxWidth={270}
        >
          <div
            dir={language === 'ar' ? 'rtl' : 'ltr'}
            className="p-1 space-y-2 text-slate-800 font-sans"
          >
            <div className="flex flex-wrap items-center gap-1">
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${typeMeta.badge}`}
              >
                {typeMeta.label}
              </span>
              {center.emergency24h && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-600 text-white">
                  24h/24
                </span>
              )}
            </div>

            <h5 className="font-bold text-xs text-slate-900 leading-snug">
              {center.name[language]}
            </h5>

            <p className="text-[11px] text-slate-600 leading-relaxed">
              {center.address[language]}
            </p>

            <div className="text-[11px] text-slate-600 space-y-1 pt-1 border-t border-slate-100">
              <p className="flex items-center gap-1.5">
                <Clock size={11} className="text-indigo-600 shrink-0" />
                <span>{center.hours[language]}</span>
              </p>
              <p className="flex items-center gap-1.5 font-semibold text-indigo-700 tabular-nums">
                <Phone size={11} className="shrink-0" />
                <span>{center.phone}</span>
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              <a
                href={`tel:${center.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-semibold transition-colors"
              >
                <Phone size={11} />
                <span>{labels.call}</span>
              </a>
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold transition-colors"
              >
                <Navigation size={11} className="text-indigo-600" />
                <span>{labels.maps}</span>
                <ExternalLink size={10} />
              </a>
              {hasUserCoords && (
                <button
                  type="button"
                  onClick={onRequestRoute}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-semibold transition-colors cursor-pointer"
                >
                  <RouteIcon size={11} />
                  <span>{labels.route}</span>
                </button>
              )}
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

function RoutePreviewOverlay({
  origin,
  destination,
  language,
  onClearRoute,
}: {
  origin: UserLocationPoint;
  destination: StructureWithDistance;
  language: Language;
  onClearRoute: () => void;
}) {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');
  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const [routeSummary, setRouteSummary] = useState<{
    distanceKm: string;
    durationMins: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!map || !routesLib) return;

    let active = true;
    polylinesRef.current.forEach((polyline) => polyline.setMap(null));
    polylinesRef.current = [];
    setRouteSummary(null);
    setError(null);
    setLoading(true);

    const request: google.maps.routes.ComputeRoutesRequest = {
      origin: { lat: origin.lat, lng: origin.lng },
      destination: { lat: destination.lat, lng: destination.lng },
      travelMode: 'DRIVING',
      fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
    };

    routesLib.Route.computeRoutes(request)
      .then((response) => {
        if (!active) return;
        setLoading(false);

        const primaryRoute = response?.routes?.[0];
        if (!primaryRoute) {
          setError(
            language === 'ar'
              ? 'تعذر العثور على مسار مباشر.'
              : language === 'en'
              ? 'No direct route found.'
              : 'Aucun itinéraire direct trouvé.'
          );
          return;
        }

        const created = primaryRoute.createPolylines();
        created.forEach((polyline) => {
          polyline.setOptions({
            strokeColor: '#4F46E5',
            strokeOpacity: 0.9,
            strokeWeight: 5,
          });
          polyline.setMap(map);
        });
        polylinesRef.current = created;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport);
        }

        const meters = primaryRoute.distanceMeters ?? 0;
        const millis = primaryRoute.durationMillis ?? 0;
        setRouteSummary({
          distanceKm: (meters / 1000).toFixed(1),
          durationMins: Math.max(1, Math.round(millis / 60000)),
        });
      })
      .catch((err: unknown) => {
        if (!active) return;
        setLoading(false);

        const errRecord = err as { status?: string | number; code?: string; message?: string };
        const rawMessage = String(errRecord?.message || err || '');
        const isQuotaError =
          errRecord?.status === 429 ||
          errRecord?.status === 'RESOURCE_EXHAUSTED' ||
          errRecord?.status === 'OVER_QUERY_LIMIT' ||
          errRecord?.code === 'RESOURCE_EXHAUSTED' ||
          errRecord?.code === 'OVER_QUERY_LIMIT' ||
          rawMessage.includes('RESOURCE_EXHAUSTED') ||
          rawMessage.includes('OVER_QUERY_LIMIT') ||
          rawMessage.includes('OverQuota') ||
          rawMessage.includes('QuotaExceeded');

        if (isQuotaError) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }

        setError(
          language === 'ar'
            ? 'تعذر حساب المسار حالياً.'
            : language === 'en'
            ? 'Unable to compute route right now.'
            : "Impossible de calculer l'itinéraire."
        );
      });

    return () => {
      active = false;
      polylinesRef.current.forEach((polyline) => polyline.setMap(null));
      polylinesRef.current = [];
    };
  }, [map, routesLib, origin.lat, origin.lng, destination.lat, destination.lng, language]);

  if (!loading && !routeSummary && !error) return null;

  return (
    <div className="absolute bottom-3 left-3 right-3 sm:right-auto z-20 bg-white/95 backdrop-blur-md border border-slate-200 rounded-xl px-3 py-2 shadow-lg flex items-center justify-between gap-3 text-xs">
      <div className="flex items-center gap-2 min-w-0">
        <RouteIcon size={14} className="text-indigo-600 shrink-0" />
        {loading && (
          <span className="text-slate-600 font-medium">
            {language === 'ar'
              ? 'جاري حساب المسار...'
              : language === 'en'
              ? 'Calculating route...'
              : "Calcul de l'itinéraire..."}
          </span>
        )}
        {routeSummary && (
          <span className="font-bold text-slate-800 truncate tabular-nums">
            {destination.name[language]} • {routeSummary.distanceKm} km (~{routeSummary.durationMins} min)
          </span>
        )}
        {error && <span className="text-amber-700 font-medium">{error}</span>}
      </div>
      <button
        type="button"
        onClick={onClearRoute}
        className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
        aria-label="Close route"
      >
        <X size={13} />
      </button>
    </div>
  );
}

function GoogleMapInner({
  language,
  centers,
  selectedCenterId,
  onSelectCenter,
  userCoords,
  getTypeMeta,
  routeTargetId,
  onRequestRoute,
  onClearRoute,
  fallbackView,
}: Omit<TunisiaGoogleMapProps, 'apiKey'>) {
  const status = useApiLoadingStatus();
  const [resetSignal, setResetSignal] = useState(0);

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return <>{fallbackView}</>;
  }

  const selectedCenter =
    centers.find((c) => c.id === selectedCenterId) ?? null;
  const routeTargetCenter =
    routeTargetId ? centers.find((c) => c.id === routeTargetId) ?? null : null;

  return (
    <div className="w-full h-[440px] rounded-xl overflow-hidden border border-slate-200 relative bg-slate-100">
      <GoogleMap
        mapId="DEMO_MAP_ID"
        defaultCenter={TUNISIA_DEFAULT_CENTER}
        defaultZoom={TUNISIA_DEFAULT_ZOOM}
        gestureHandling="greedy"
        streetViewControl={false}
        mapTypeControl={false}
        fullscreenControl={true}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        className="w-full h-full"
        onClick={() => onSelectCenter(null)}
      >
        <MapCameraController
          selectedCenter={selectedCenter}
          userCoords={userCoords}
          resetSignal={resetSignal}
        />

        {userCoords && (
          <AdvancedMarker
            position={{ lat: userCoords.lat, lng: userCoords.lng }}
            title={
              userCoords.label ||
              (language === 'ar'
                ? 'موقعي'
                : language === 'en'
                ? 'Your location'
                : 'Votre position')
            }
            zIndex={60}
          >
            <div className="relative flex items-center justify-center">
              <span className="w-7 h-7 rounded-full bg-sky-500/25 animate-ping absolute" />
              <span className="w-4 h-4 rounded-full bg-sky-600 border-2 border-white shadow-md relative" />
            </div>
          </AdvancedMarker>
        )}

        {centers.map((center) => (
          <StructureMarkerItem
            key={center.id}
            center={center}
            isSelected={selectedCenterId === center.id}
            typeMeta={getTypeMeta(center.type)}
            language={language}
            hasUserCoords={Boolean(userCoords)}
            isRouteActive={routeTargetId === center.id}
            onSelect={() => onSelectCenter(center.id)}
            onClose={() => onSelectCenter(null)}
            onRequestRoute={() => onRequestRoute(center.id)}
          />
        ))}

        {userCoords && routeTargetCenter && (
          <RoutePreviewOverlay
            origin={userCoords}
            destination={routeTargetCenter}
            language={language}
            onClearRoute={onClearRoute}
          />
        )}
      </GoogleMap>

      <button
        type="button"
        onClick={() => {
          onSelectCenter(null);
          onClearRoute();
          setResetSignal((n) => n + 1);
        }}
        className="absolute top-3 left-3 z-10 bg-white/95 hover:bg-white text-slate-700 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold shadow-sm flex items-center gap-1.5 cursor-pointer transition-colors"
      >
        <RotateCcw size={12} className="text-indigo-600" />
        <span>
          {language === 'ar'
            ? 'عرض كل تونس'
            : language === 'en'
            ? 'Reset Tunisia view'
            : 'Vue Tunisie'}
        </span>
      </button>
    </div>
  );
}

export default function TunisiaGoogleMap({
  apiKey,
  language,
  centers,
  selectedCenterId,
  onSelectCenter,
  userCoords,
  getTypeMeta,
  routeTargetId,
  onRequestRoute,
  onClearRoute,
  fallbackView,
}: TunisiaGoogleMapProps) {
  if (!apiKey) {
    return <>{fallbackView}</>;
  }

  return (
    <APIProvider
      apiKey={apiKey}
      language={language}
      region="TN"
      libraries={['marker', 'routes']}
    >
      <GoogleMapInner
        language={language}
        centers={centers}
        selectedCenterId={selectedCenterId}
        onSelectCenter={onSelectCenter}
        userCoords={userCoords}
        getTypeMeta={getTypeMeta}
        routeTargetId={routeTargetId}
        onRequestRoute={onRequestRoute}
        onClearRoute={onClearRoute}
        fallbackView={fallbackView}
      />
    </APIProvider>
  );
}
