import React, { useState, useMemo, useEffect } from 'react';
import {
  MapPin,
  Phone,
  Clock,
  Search,
  ShieldAlert,
  Globe,
  ExternalLink,
  Layers,
  Heart,
  Check,
  Navigation,
  Sparkles,
  AlertCircle,
  BarChart3,
  Activity,
  LocateFixed,
  Copy,
  X,
  Route as RouteIcon,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  AreaChart,
  Area,
} from 'recharts';
import { DirectoryStructureType, Language, SupportStructure } from '../types';
import {
  supportStructures,
  TUNISIAN_GOVERNORATE_CENTROIDS,
} from '../data/directory';
import TunisiaGoogleMap, {
  StructureWithDistance,
  UserLocationPoint,
} from './TunisiaGoogleMap';
import { apiUrl } from '../utils/api';

interface ResourceMapProps {
  language: Language;
  initialFilterType?: DirectoryStructureType | 'all';
}

function calculateHaversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export default function ResourceMap({
  language,
  initialFilterType = 'all',
}: ResourceMapProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>(initialFilterType);
  const [selectedGov, setSelectedGov] = useState<string>('all');
  const [selectedCenterId, setSelectedCenterId] = useState<string | null>(null);
  const [routeTargetId, setRouteTargetId] = useState<string | null>(null);
  const [mapViewMode, setMapViewMode] = useState<'google' | 'vector'>('google');
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [mapsApiKey, setMapsApiKey] = useState<string>(
    () => import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim() || ''
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    if (mapsApiKey) return;
    let active = true;
    fetch(apiUrl('/api/config/maps'))
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { apiKey?: string } | null) => {
        if (active && data?.apiKey) {
          setMapsApiKey(data.apiKey);
        }
      })
      .catch(() => {
        // Offline or server unavailable; SVG fallback remains active
      });
    return () => {
      active = false;
    };
  }, [mapsApiKey]);

  // Sync external filter jumps (e.g. from CrisisBanner or DecisionTrees)
  useEffect(() => {
    setSelectedType(initialFilterType);
  }, [initialFilterType]);

  // Geolocation state
  const [userCoords, setUserCoords] = useState<UserLocationPoint | null>(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  // Bookmarks & Favorites State
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('docsexprime_bookmarked_clinics');
        return saved ? JSON.parse(saved) : [];
      } catch {
        return [];
      }
    }
    return [];
  });
  const [showOnlyBookmarks, setShowOnlyBookmarks] = useState(false);
  const [filterScreening, setFilterScreening] = useState(false);
  const [filterCounseling, setFilterCounseling] = useState(false);
  const [filterHealth, setFilterHealth] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const toggleBookmark = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    let updated: string[];
    if (bookmarkedIds.includes(id)) {
      updated = bookmarkedIds.filter((item) => item !== id);
      showToast(t.toastRemoved);
    } else {
      updated = [...bookmarkedIds, id];
      showToast(t.toastSaved);
    }
    setBookmarkedIds(updated);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('docsexprime_bookmarked_clinics', JSON.stringify(updated));
      } catch {
        // ignore quota errors
      }
    }
  };

  const dict = {
    fr: {
      hotlineBanner:
        'Ligne Verte Nationale ONFP & Loi 58 (Aide & Écoute 24h/24) : Appelez le 1899 (Gratuit & Anonyme)',
      searchPlaceholder: 'Rechercher par nom, ville, service ou gouvernorat...',
      filterAll: 'Toutes les structures',
      filterClinic: 'Cliniques ONFP',
      filterScreening: 'Dépistage Anonyme (ATL/ADLI)',
      filterYouth: "Centres d'Écoute Jeunes",
      filterCrisis: 'Urgences & Protection (Loi 58)',
      filterMental: 'Santé Mentale & Psycho',
      govAll: 'Toutes les régions',
      locateMe: 'Autour de moi (GPS)',
      locating: 'Localisation...',
      clearLocation: 'Réinitialiser position',
      refGovPlaceholder: 'Ou partir d’un gouvernorat...',
      geoActiveGps: 'Trié par distance depuis votre position GPS',
      geoActiveGov: 'Trié par distance depuis',
      geoDenied:
        "Autorisation GPS refusée ou indisponible. Sélectionnez un gouvernorat ci-dessous pour trier par proximité.",
      servicesTitle: 'Services Proposés :',
      hoursTitle: 'Horaires :',
      callButton: 'Appeler',
      directionsButton: 'Itinéraire carte',
      copyCoords: 'Copier GPS',
      coordsCopied: 'Coordonnées GPS copiées !',
      noResults: 'Aucune structure ne correspond à vos critères de recherche.',
      disclaimer:
        'Toutes les structures répertoriées garantissent la confidentialité de vos échanges. Les dépistages IST/VIH sont gratuits, anonymes et réalisés sans accord parental requis pour les mineurs.',
      legendTitle: 'Légende des structures',
      sidebarTitle: 'Structures disponibles',
      bookmarkedOnly: 'Favoris',
      bookmarkEmpty:
        "Vous n'avez pas encore enregistré de structure. Cliquez sur l'icône de cœur pour la sauvegarder.",
      toastSaved: 'Structure enregistrée dans vos favoris !',
      toastRemoved: 'Structure retirée de vos favoris.',
      serviceFilterTitle: 'Filtrer par types de services :',
      serviceScreening: 'Dépistage & Tests',
      serviceCounseling: 'Écoute & Soutien',
      serviceHealth: 'Contraception & Soins',
      analyticsTitle: "Statistiques d'Affluence & Capacité",
      analyticsSub: 'Moyenne hebdomadaire et répartition par pôle',
      chartAppointments: 'Consultations / sem',
      chartOccupancy: "Taux d'occupation (%)",
      availTrendsTitle: 'Tendances de Disponibilité',
      availFreeSlots: 'Créneaux Libres',
      availDemands: 'Demande Estimée',
    },
    ar: {
      hotlineBanner:
        'الرقم الأخضر الوطني للإصغاء والحماية (24/24): اتصل بـ 1899 (مجاني وسري)',
      searchPlaceholder: 'ابحث باسم المركز، الولاية أو الخدمة...',
      filterAll: 'جميع الهياكل',
      filterClinic: 'عيادات الديوان الوطني للأسرة',
      filterScreening: 'تقصي مجهول وسري (ATL/ADLI)',
      filterYouth: 'مراكز الإصغاء للشباب',
      filterCrisis: 'طوارئ وحماية (قانون 58)',
      filterMental: 'الصحة النفسية والدعم',
      govAll: 'جميع الولايات',
      locateMe: 'موقعي الحالي (GPS)',
      locating: 'جاري التحديد...',
      clearLocation: 'إلغاء الموقع',
      refGovPlaceholder: 'أو اختر ولاية للفرز...',
      geoActiveGps: 'مرتب حسب الأقرب إلى موقعك الحالي',
      geoActiveGov: 'مرتب حسب الأقرب إلى',
      geoDenied:
        'تعذر الوصول للموقع الجغرافي. يمكنك اختيار الولاية أدناه للفرز حسب المسافة.',
      servicesTitle: 'الخدمات المتوفرة:',
      hoursTitle: 'أوقات العمل:',
      callButton: 'اتصال',
      directionsButton: 'المسار على الخريطة',
      copyCoords: 'نسخ الإحداثيات',
      coordsCopied: 'تم نسخ الإحداثيات الجغرافية!',
      noResults: 'لم نجد أي مركز يطابق معايير البحث الخاصة بك.',
      disclaimer:
        'جميع الهياكل المذكورة تضمن السرية المطلقة. تحاليل تقصي السيدا والأمراض المنقولة جنسياً مجانية وسرية وتتم دون الحاجة لموافقة الأولياء للقصر.',
      legendTitle: 'مفاتيح الخريطة',
      sidebarTitle: 'الهياكل المتوفرة',
      bookmarkedOnly: 'مفضلتي',
      bookmarkEmpty:
        'لم تقم بحفظ أي هيكل بعد. اضغط على رمز القلب لحفظه والوصول إليه دون إنترنت.',
      toastSaved: 'تم حفظ الهيكل في مفضلتك!',
      toastRemoved: 'تمت إزالة الهيكل من مفضلتك.',
      serviceFilterTitle: 'تصفية حسب نوع الخدمات:',
      serviceScreening: 'تقصي واختبارات',
      serviceCounseling: 'إصغاء ودعم',
      serviceHealth: 'منع حمل وعلاج',
      analyticsTitle: 'إحصائيات الإقبال والقدرة الاستيعابية',
      analyticsSub: 'المعدل الأسبوعي للمواعيد وتوزيع الهياكل',
      chartAppointments: 'موعد / أسبوع',
      chartOccupancy: 'نسبة الإشغال (%)',
      availTrendsTitle: 'توجهات توفر المواعيد',
      availFreeSlots: 'الحصص الشاغرة',
      availDemands: 'الطلب المتوقع',
    },
    en: {
      hotlineBanner:
        'National 24/7 ONFP & Law 58 Helpline (Listening & Protection): Call 1899 (Free & Anonymous)',
      searchPlaceholder: 'Search by name, city, service, or governorate...',
      filterAll: 'All structure types',
      filterClinic: 'ONFP Family Clinics',
      filterScreening: 'Anonymous Testing (ATL/ADLI)',
      filterYouth: 'Youth Listening Centers',
      filterCrisis: 'Crisis & Shelters (Law 58)',
      filterMental: 'Mental Health Care',
      govAll: 'All governorates',
      locateMe: 'Near Me (GPS)',
      locating: 'Locating...',
      clearLocation: 'Clear location',
      refGovPlaceholder: 'Or pick a governorate...',
      geoActiveGps: 'Sorted by distance from your GPS position',
      geoActiveGov: 'Sorted by distance from',
      geoDenied:
        'GPS permission denied or unavailable. Choose a governorate below to sort by proximity.',
      servicesTitle: 'Available Services:',
      hoursTitle: 'Hours:',
      callButton: 'Call',
      directionsButton: 'Map Directions',
      copyCoords: 'Copy GPS',
      coordsCopied: 'GPS coordinates copied!',
      noResults: 'No support structures match your filters.',
      disclaimer:
        'All listed centers uphold strict confidentiality. STI/HIV testing is free, anonymous, and provided without requiring parental consent for minors.',
      legendTitle: 'Map Legend',
      sidebarTitle: 'Available Structures',
      bookmarkedOnly: 'Bookmarks',
      bookmarkEmpty:
        "You haven't bookmarked any center yet. Tap the heart icon to save a center offline.",
      toastSaved: 'Structure saved to bookmarks!',
      toastRemoved: 'Structure removed from bookmarks.',
      serviceFilterTitle: 'Filter by service type:',
      serviceScreening: 'Screening & Testing',
      serviceCounseling: 'Listening & Support',
      serviceHealth: 'Contraception & Care',
      analyticsTitle: 'Capacity & Booking Analytics',
      analyticsSub: 'Weekly volume and occupancy distribution by care type',
      chartAppointments: 'Appts / week',
      chartOccupancy: 'Occupancy (%)',
      availTrendsTitle: 'Availability Trends',
      availFreeSlots: 'Free Slots',
      availDemands: 'Estimated Demand',
    },
  };

  const t = dict[language];

  const handleGeolocateMe = () => {
    setGeoError(null);
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoError(t.geoDenied);
      return;
    }
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoLoading(false);
        setUserCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          source: 'gps',
        });
      },
      () => {
        setGeoLoading(false);
        setGeoError(t.geoDenied);
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
    );
  };

  const handleReferenceGovChange = (govKey: string) => {
    setGeoError(null);
    if (!govKey) {
      setUserCoords(null);
      return;
    }
    const centroid = TUNISIAN_GOVERNORATE_CENTROIDS[govKey];
    if (centroid) {
      setUserCoords({
        lat: centroid.lat,
        lng: centroid.lng,
        source: 'gov',
        label: centroid.label[language],
      });
    }
  };

  const analyticsData = useMemo(() => {
    const counts = {
      clinic: supportStructures.filter((c) => c.type === 'clinic').length,
      screening: supportStructures.filter((c) => c.type === 'screening').length,
      youth_support: supportStructures.filter((c) => c.type === 'youth_support').length,
      crisis_shelter: supportStructures.filter((c) => c.type === 'crisis_shelter').length,
      mental_health: supportStructures.filter((c) => c.type === 'mental_health').length,
    };

    return [
      {
        name: language === 'fr' ? 'ONFP' : language === 'ar' ? 'الديوان' : 'ONFP',
        appointments: counts.clinic * 14 + 10,
        occupancy: 78,
      },
      {
        name: language === 'fr' ? 'Dépistage' : language === 'ar' ? 'التقصي' : 'Testing',
        appointments: counts.screening * 20 + 18,
        occupancy: 85,
      },
      {
        name: language === 'fr' ? 'Écoute' : language === 'ar' ? 'الإصغاء' : 'Youth',
        appointments: counts.youth_support * 15 + 12,
        occupancy: 90,
      },
      {
        name: language === 'fr' ? 'Urgence/Psy' : language === 'ar' ? 'طوارئ/نفسي' : 'Crisis/MH',
        appointments: (counts.crisis_shelter + counts.mental_health) * 16 + 10,
        occupancy: 88,
      },
    ];
  }, [language]);

  const availabilityTrendsData = useMemo(() => {
    const days =
      language === 'fr'
        ? ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam']
        : language === 'ar'
        ? ['الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
        : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const freeSlotsLabel = t.availFreeSlots;
    const estimatedDemandLabel = t.availDemands;

    return days.map((day, idx) => ({
      day,
      [freeSlotsLabel]: [42, 38, 55, 30, 24, 60][idx],
      [estimatedDemandLabel]: [80, 85, 70, 95, 110, 50][idx],
    }));
  }, [language, t.availFreeSlots, t.availDemands]);

  const mapLatitudeToY = (lat: number) => {
    const minLat = 33.2;
    const maxLat = 37.5;
    const height = 480;
    const padding = 30;
    return height - ((lat - minLat) / (maxLat - minLat)) * (height - 2 * padding) - padding;
  };

  const mapLongitudeToX = (lng: number) => {
    const minLng = 8.4;
    const maxLng = 11.2;
    const width = 280;
    const padding = 35;
    return ((lng - minLng) / (maxLng - minLng)) * (width - 2 * padding) + padding;
  };

  const governorates = useMemo(() => {
    const set = new Set(supportStructures.map((c) => c.governorate[language]));
    return Array.from(set);
  }, [language]);

  const hasScreeningService = (c: SupportStructure) =>
    c.services[language].some((s) => {
      const low = s.toLowerCase();
      return (
        low.includes('dépistage') ||
        low.includes('depistage') ||
        low.includes('test') ||
        low.includes('infection') ||
        low.includes('تقصي') ||
        low.includes('اختبار') ||
        low.includes('كشف') ||
        low.includes('فحص') ||
        low.includes('screening') ||
        low.includes('testing')
      );
    });

  const hasCounselingService = (c: SupportStructure) =>
    c.services[language].some((s) => {
      const low = s.toLowerCase();
      return (
        low.includes('écoute') ||
        low.includes('ecoute') ||
        low.includes('soutien') ||
        low.includes('conseil') ||
        low.includes('psycholog') ||
        low.includes('psychiat') ||
        low.includes('héberg') ||
        low.includes('jurid') ||
        low.includes('إصغاء') ||
        low.includes('دعم') ||
        low.includes('إرشاد') ||
        low.includes('نفسي') ||
        low.includes('إيواء') ||
        low.includes('قانوني') ||
        low.includes('listening') ||
        low.includes('support') ||
        low.includes('counsel') ||
        low.includes('shelter') ||
        low.includes('therapy') ||
        low.includes('mental')
      );
    });

  const hasHealthService = (c: SupportStructure) =>
    c.services[language].some((s) => {
      const low = s.toLowerCase();
      return (
        low.includes('contraception') ||
        low.includes('planning') ||
        low.includes('gynéco') ||
        low.includes('gyneco') ||
        low.includes('médical') ||
        low.includes('medical') ||
        low.includes('sexologie') ||
        low.includes('préservatif') ||
        low.includes('grossesse') ||
        low.includes('soins') ||
        low.includes('منع الحمل') ||
        low.includes('التنظيم') ||
        low.includes('نساء') ||
        low.includes('طب') ||
        low.includes('علم الجنس') ||
        low.includes('contraceptive') ||
        low.includes('gynecological') ||
        low.includes('sexology') ||
        low.includes('care')
      );
    });

  const filteredCenters: StructureWithDistance[] = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const matched = supportStructures
      .filter((c) => {
        const matchesSearch =
          !q ||
          c.name[language].toLowerCase().includes(q) ||
          c.address[language].toLowerCase().includes(q) ||
          c.governorate[language].toLowerCase().includes(q) ||
          c.services[language].some((s) => s.toLowerCase().includes(q));

        const matchesType = selectedType === 'all' || c.type === selectedType;
        const matchesGov =
          selectedGov === 'all' || c.governorate[language] === selectedGov;
        const matchesBookmarks =
          !showOnlyBookmarks || bookmarkedIds.includes(c.id);

        const hasActiveServiceFilters =
          filterScreening || filterCounseling || filterHealth;
        let matchesServices = true;
        if (hasActiveServiceFilters) {
          matchesServices = false;
          if (filterScreening && hasScreeningService(c)) matchesServices = true;
          if (filterCounseling && hasCounselingService(c)) matchesServices = true;
          if (filterHealth && hasHealthService(c)) matchesServices = true;
        }

        return (
          matchesSearch &&
          matchesType &&
          matchesGov &&
          matchesBookmarks &&
          matchesServices
        );
      })
      .map((c) => ({
        ...c,
        distanceKm: userCoords
          ? calculateHaversineKm(userCoords.lat, userCoords.lng, c.lat, c.lng)
          : undefined,
      }));

    if (userCoords) {
      matched.sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
    }

    return matched;
  }, [
    searchQuery,
    selectedType,
    selectedGov,
    showOnlyBookmarks,
    bookmarkedIds,
    filterScreening,
    filterCounseling,
    filterHealth,
    language,
    userCoords,
  ]);

  const getTypeMeta = (type: DirectoryStructureType) => {
    switch (type) {
      case 'clinic':
        return {
          label: t.filterClinic,
          badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
          pinColor: '#4F46E5',
        };
      case 'screening':
        return {
          label: t.filterScreening,
          badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          pinColor: '#10B981',
        };
      case 'youth_support':
        return {
          label: t.filterYouth,
          badge: 'bg-amber-50 text-amber-800 border-amber-200',
          pinColor: '#F59E0B',
        };
      case 'crisis_shelter':
        return {
          label: t.filterCrisis,
          badge: 'bg-rose-50 text-rose-700 border-rose-200',
          pinColor: '#E11D48',
        };
      case 'mental_health':
        return {
          label: t.filterMental,
          badge: 'bg-teal-50 text-teal-800 border-teal-200',
          pinColor: '#0D9488',
        };
    }
  };

  return (
    <div
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      className="space-y-6 animate-fade-in text-slate-800"
    >
      {/* ONFP & 1899 Helpline Banner */}
      <div className="bg-indigo-600 text-white rounded-2xl p-4 shadow-md flex items-center justify-between gap-3 relative overflow-hidden">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-white/20 rounded-xl shrink-0">
            <Phone size={22} />
          </div>
          <p className="text-xs md:text-sm font-semibold tracking-wide">
            {t.hotlineBanner}
          </p>
        </div>
        <a
          href="tel:1899"
          className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold rounded-xl shrink-0 shadow-sm tabular-nums"
        >
          1899
        </a>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Search, Geolocation & Directory List (7 cols) */}
        <div className="lg:col-span-7 space-y-5 flex flex-col">
          {/* Geolocation & Proximity Toolbar */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleGeolocateMe}
                disabled={geoLoading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs cursor-pointer disabled:opacity-60 transition-colors whitespace-nowrap"
              >
                <LocateFixed size={14} className={geoLoading ? 'animate-spin' : ''} />
                <span>{geoLoading ? t.locating : t.locateMe}</span>
              </button>

              <select
                value={
                  userCoords?.source === 'gov'
                    ? Object.keys(TUNISIAN_GOVERNORATE_CENTROIDS).find(
                        (k) =>
                          TUNISIAN_GOVERNORATE_CENTROIDS[k].label[language] ===
                          userCoords.label
                      ) || ''
                    : ''
                }
                onChange={(e) => handleReferenceGovChange(e.target.value)}
                className="flex-1 min-w-[180px] bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl px-3 py-2 focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                <option value="">{t.refGovPlaceholder}</option>
                {Object.entries(TUNISIAN_GOVERNORATE_CENTROIDS).map(
                  ([key, item]) => (
                    <option key={key} value={key}>
                      {item.label[language]}
                    </option>
                  )
                )}
              </select>

              {userCoords && (
                <button
                  type="button"
                  onClick={() => {
                    setUserCoords(null);
                    setRouteTargetId(null);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  title={t.clearLocation}
                >
                  <X size={13} />
                  <span>{t.clearLocation}</span>
                </button>
              )}
            </div>

            {userCoords && (
              <p className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-1.5 flex items-center gap-1.5">
                <Navigation size={12} />
                <span>
                  {userCoords.source === 'gps'
                    ? t.geoActiveGps
                    : `${t.geoActiveGov} ${userCoords.label}`}
                </span>
              </p>
            )}

            {geoError && (
              <p className="text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5">
                {geoError}
              </p>
            )}
          </div>

          {/* Search Input */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
              <Search size={18} />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full bg-white border border-slate-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 focus:outline-none text-slate-800 rounded-xl pl-11 pr-4 py-3 text-sm transition-all shadow-sm"
            />
          </div>

          {/* Service Filter Toggles */}
          <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-3.5 space-y-2 shadow-xs">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              {t.serviceFilterTitle}
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setFilterScreening(!filterScreening)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer border ${
                  filterScreening
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    filterScreening ? 'bg-white' : 'bg-emerald-500'
                  }`}
                />
                {t.serviceScreening}
              </button>
              <button
                type="button"
                onClick={() => setFilterCounseling(!filterCounseling)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer border ${
                  filterCounseling
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    filterCounseling ? 'bg-white' : 'bg-indigo-500'
                  }`}
                />
                {t.serviceCounseling}
              </button>
              <button
                type="button"
                onClick={() => setFilterHealth(!filterHealth)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer border ${
                  filterHealth
                    ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    filterHealth ? 'bg-white' : 'bg-amber-500'
                  }`}
                />
                {t.serviceHealth}
              </button>
            </div>
          </div>

          {/* Dropdowns + Bookmarks */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full bg-white border border-slate-200 focus:border-indigo-600 focus:outline-none text-slate-750 text-xs font-semibold rounded-xl px-3.5 py-3 transition-all cursor-pointer shadow-sm"
              >
                <option value="all">{t.filterAll}</option>
                <option value="clinic">{t.filterClinic}</option>
                <option value="screening">{t.filterScreening}</option>
                <option value="youth_support">{t.filterYouth}</option>
                <option value="crisis_shelter">{t.filterCrisis}</option>
                <option value="mental_health">{t.filterMental}</option>
              </select>
            </div>

            <div className="flex-1">
              <select
                value={selectedGov}
                onChange={(e) => setSelectedGov(e.target.value)}
                className="w-full bg-white border border-slate-200 focus:border-indigo-600 focus:outline-none text-slate-750 text-xs font-semibold rounded-xl px-3.5 py-3 transition-all cursor-pointer shadow-sm"
              >
                <option value="all">{t.govAll}</option>
                {governorates.map((gov) => (
                  <option key={gov} value={gov}>
                    {gov}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setShowOnlyBookmarks(!showOnlyBookmarks)}
              className={`flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border font-bold text-xs transition-all cursor-pointer shadow-sm shrink-0 sm:w-auto w-full ${
                showOnlyBookmarks
                  ? 'bg-rose-50 border-rose-300 text-rose-600'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <Heart
                size={14}
                className={
                  showOnlyBookmarks ? 'fill-rose-500 text-rose-500' : 'text-slate-400'
                }
              />
              <span className="tabular-nums">
                {t.bookmarkedOnly} ({bookmarkedIds.length})
              </span>
            </button>
          </div>

          {/* Directory Cards List */}
          <div className="flex-1 space-y-3 min-h-[340px] max-h-[540px] overflow-y-auto pr-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 px-1">
              <Layers size={14} className="text-indigo-600" />
              <span className="tabular-nums">
                {t.sidebarTitle} ({filteredCenters.length})
              </span>
            </h3>

            {filteredCenters.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl py-12 px-6 text-center space-y-3 shadow-sm">
                <AlertCircle className="mx-auto text-slate-300" size={36} />
                <p className="text-xs text-slate-500 font-medium leading-relaxed">
                  {showOnlyBookmarks ? t.bookmarkEmpty : t.noResults}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredCenters.map((center) => {
                  const isSelected = selectedCenterId === center.id;
                  const meta = getTypeMeta(center.type);
                  const isBookmarked = bookmarkedIds.includes(center.id);
                  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${center.lat},${center.lng}`;

                  return (
                    <div
                      key={center.id}
                      onClick={() => setSelectedCenterId(center.id)}
                      className={`p-4 rounded-xl border transition-all duration-200 cursor-pointer flex flex-col gap-2.5 relative group ${
                        isSelected
                          ? 'bg-indigo-50/40 border-indigo-500 shadow-sm'
                          : 'bg-white border-slate-200 hover:border-indigo-300 shadow-sm'
                      }`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wide px-2.5 py-0.5 rounded-full border ${meta.badge}`}
                          >
                            {meta.label}
                          </span>
                          {center.emergency24h && (
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-rose-600 text-white">
                              24h/24
                            </span>
                          )}
                          {typeof center.distanceKm === 'number' && (
                            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-slate-900 text-white tabular-nums">
                              ~{center.distanceKm < 1 ? '< 1' : center.distanceKm.toFixed(1)} km
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[10px] font-bold text-slate-500 flex items-center gap-1">
                            <MapPin size={10} />
                            {center.governorate[language]}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => toggleBookmark(center.id, e)}
                            className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                              isBookmarked
                                ? 'bg-rose-50 border-rose-200 text-rose-500 hover:bg-rose-100'
                                : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-600'
                            }`}
                            title={isBookmarked ? t.toastRemoved : t.toastSaved}
                          >
                            <Heart
                              size={12}
                              className={isBookmarked ? 'fill-rose-500' : ''}
                            />
                          </button>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-display font-semibold text-sm text-slate-900 group-hover:text-indigo-600 transition-colors">
                          {center.name[language]}
                        </h4>
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                          {center.address[language]}
                        </p>
                      </div>

                      {isSelected && (
                        <div className="pt-3 border-t border-indigo-100/70 space-y-3 animate-fade-in">
                          <div className="space-y-1.5">
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                              {t.servicesTitle}
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {center.services[language].map((srv, idx) => (
                                <span
                                  key={idx}
                                  className="bg-white border border-slate-200 text-slate-700 text-[11px] px-2 py-0.5 rounded-lg flex items-center gap-1"
                                >
                                  <Check size={10} className="text-emerald-500" />
                                  {srv}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs border-t border-slate-100 pt-2 text-slate-600">
                            <p className="flex items-center gap-1.5">
                              <Clock size={13} className="text-indigo-500 shrink-0" />
                              <span>{center.hours[language]}</span>
                            </p>
                            <p className="flex items-center gap-1.5 font-semibold text-indigo-700 tabular-nums">
                              <Phone size={13} className="shrink-0" />
                              <span>{center.phone}</span>
                            </p>
                          </div>

                          {/* Inline Action Buttons (No window.alert) */}
                          <div className="flex flex-wrap gap-2 pt-1">
                            <a
                              href={`tel:${center.phone.replace(/\s+/g, '')}`}
                              onClick={(e) => e.stopPropagation()}
                              className="flex-1 min-w-[110px] bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-[11px] py-2 px-3 rounded-lg text-center flex items-center justify-center gap-1.5 transition-colors"
                            >
                              <Phone size={12} />
                              <span>{t.callButton}</span>
                            </a>
                            <a
                              href={googleMapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="flex-1 min-w-[130px] bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold text-[11px] py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-colors"
                            >
                              <Navigation size={12} className="text-indigo-600" />
                              <span>{t.directionsButton}</span>
                              <ExternalLink size={11} className="text-slate-400" />
                            </a>
                            {userCoords && isOnline && Boolean(mapsApiKey) && mapViewMode === 'google' && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setRouteTargetId(center.id);
                                }}
                                className={`font-semibold text-[11px] py-2 px-3 rounded-lg flex items-center justify-center gap-1 transition-colors cursor-pointer border ${
                                  routeTargetId === center.id
                                    ? 'bg-emerald-600 text-white border-emerald-600'
                                    : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
                                }`}
                              >
                                <RouteIcon size={12} />
                                <span>
                                  {language === 'ar'
                                    ? 'رسم المسار'
                                    : language === 'en'
                                    ? 'Route'
                                    : 'Tracer'}
                                </span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigator.clipboard
                                  ?.writeText(`${center.lat.toFixed(5)}, ${center.lng.toFixed(5)}`)
                                  .then(() => showToast(t.coordsCopied))
                                  .catch(() => {});
                              }}
                              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px] py-2 px-3 rounded-lg flex items-center justify-center gap-1 transition-colors cursor-pointer"
                            >
                              <Copy size={12} />
                              <span>{t.copyCoords}</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Interactive Google Map (with Offline SVG Fallback) + Analytics (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col items-center justify-center relative overflow-hidden">
            <div className="w-full flex flex-wrap justify-between items-center gap-2 mb-3 pb-2 border-b border-slate-100 z-10">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Globe size={14} className="text-indigo-600" />
                {language === 'fr'
                  ? 'Carte interactive de la Tunisie'
                  : language === 'ar'
                  ? 'خريطة تونس التفاعلية'
                  : 'Interactive Map of Tunisia'}
              </h4>
              <div className="flex items-center gap-2">
                {isOnline && Boolean(mapsApiKey) && (
                  <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-[10px] font-bold">
                    <button
                      type="button"
                      onClick={() => setMapViewMode('google')}
                      className={`px-2 py-0.5 rounded-md cursor-pointer transition-colors ${
                        mapViewMode === 'google'
                          ? 'bg-white text-indigo-700 shadow-xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Google Maps
                    </button>
                    <button
                      type="button"
                      onClick={() => setMapViewMode('vector')}
                      className={`px-2 py-0.5 rounded-md cursor-pointer transition-colors ${
                        mapViewMode === 'vector'
                          ? 'bg-white text-indigo-700 shadow-xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {language === 'ar' ? 'خريطة خفيفة' : language === 'en' ? 'Vector' : 'Vecteur'}
                    </button>
                  </div>
                )}
                <span className="text-[10px] font-bold text-slate-400 tabular-nums">
                  {filteredCenters.length} / {supportStructures.length}
                </span>
              </div>
            </div>

            {(() => {
              const offlineVectorMap = (
                <div className="relative w-full flex justify-center z-10 select-none">
                  <svg viewBox="0 0 280 480" className="w-full max-w-[280px] h-auto drop-shadow-md">
                    <path
                      d="M 110,65 C 112,62 118,60 120,60 C 122,60 125,50 128,45 C 131,40 141,35 145,35 C 149,35 155,42 160,42 C 165,42 170,48 175,48 C 180,48 190,52 195,58 C 200,64 205,62 210,62 C 215,62 220,70 220,75 C 220,80 215,82 210,88 C 205,94 202,100 200,105 C 198,110 200,115 205,120 C 210,125 215,125 220,130 C 225,135 228,140 228,145 C 228,150 220,155 215,160 C 210,165 212,170 215,175 C 218,180 220,185 220,190 C 220,195 215,198 210,202 C 205,206 205,212 210,218 C 215,224 220,230 220,235 C 220,240 215,245 210,250 C 205,255 208,260 212,265 C 216,270 220,275 220,280 C 220,285 215,290 210,295 C 205,300 210,310 215,315 C 220,320 222,325 222,330 C 222,335 215,338 210,342 C 205,346 200,350 195,355 C 190,360 185,370 180,380 C 175,390 170,410 165,430 C 160,450 155,470 150,490 C 145,510 140,520 135,530 C 130,540 120,535 115,530 C 110,525 108,515 105,500 C 102,485 100,470 98,450 C 96,430 95,410 95,390 C 95,370 98,350 100,330 C 102,310 105,290 105,270 C 105,250 102,230 100,210 C 98,190 98,170 100,150 C 102,130 105,110 105,95 C 105,80 108,70 110,65 Z"
                      fill="url(#tunisiaGradient)"
                      stroke="#E2E8F0"
                      strokeWidth="2"
                    />
                    <defs>
                      <linearGradient id="tunisiaGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#F1F5F9" />
                        <stop offset="50%" stopColor="#EEF2F6" />
                        <stop offset="100%" stopColor="#E2E8F0" />
                      </linearGradient>
                      <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation="3" result="blur" />
                        <feComposite in="SourceGraphic" in2="blur" operator="over" />
                      </filter>
                    </defs>

                    <text x="145" y="90" fontSize="10" fill="#94A3B8" fontWeight="bold" textAnchor="middle">Tunis</text>
                    <text x="175" y="165" fontSize="9" fill="#94A3B8" fontWeight="bold" textAnchor="middle">Sousse</text>
                    <text x="178" y="300" fontSize="9" fill="#94A3B8" fontWeight="bold" textAnchor="middle">Sfax</text>
                    <text x="110" y="325" fontSize="9" fill="#94A3B8" fontWeight="bold" textAnchor="middle">Gafsa</text>
                    <text x="100" y="195" fontSize="9" fill="#94A3B8" fontWeight="bold" textAnchor="middle">Jendouba</text>

                    {userCoords && (
                      <g>
                        <circle
                          cx={mapLongitudeToX(userCoords.lng)}
                          cy={mapLatitudeToY(userCoords.lat)}
                          r="9"
                          fill="#0EA5E9"
                          opacity="0.25"
                        />
                        <circle
                          cx={mapLongitudeToX(userCoords.lng)}
                          cy={mapLatitudeToY(userCoords.lat)}
                          r="4"
                          fill="#0284C7"
                          stroke="#FFFFFF"
                          strokeWidth="1.5"
                        />
                      </g>
                    )}

                    {filteredCenters.map((center) => {
                      const cx = mapLongitudeToX(center.lng);
                      const cy = mapLatitudeToY(center.lat);
                      const isSelected = selectedCenterId === center.id;
                      const color = getTypeMeta(center.type).pinColor;

                      return (
                        <g
                          key={center.id}
                          className="cursor-pointer group"
                          onClick={() => setSelectedCenterId(center.id)}
                        >
                          {isSelected && (
                            <circle
                              cx={cx}
                              cy={cy}
                              r="16"
                              fill={color}
                              opacity="0.25"
                              className="animate-ping"
                            />
                          )}
                          <circle
                            cx={cx}
                            cy={cy}
                            r={isSelected ? '11' : '8'}
                            fill={color}
                            opacity={isSelected ? '0.35' : '0.15'}
                          />
                          <circle
                            cx={cx}
                            cy={cy}
                            r={isSelected ? '6' : '4.5'}
                            fill={color}
                            stroke="#FFFFFF"
                            strokeWidth="1.5"
                            filter={isSelected ? 'url(#glow)' : undefined}
                          />
                        </g>
                      );
                    })}
                  </svg>
                </div>
              );

              if (isOnline && Boolean(mapsApiKey) && mapViewMode === 'google') {
                return (
                  <TunisiaGoogleMap
                    apiKey={mapsApiKey}
                    language={language}
                    centers={filteredCenters}
                    selectedCenterId={selectedCenterId}
                    onSelectCenter={setSelectedCenterId}
                    userCoords={userCoords}
                    getTypeMeta={getTypeMeta}
                    routeTargetId={routeTargetId}
                    onRequestRoute={(id) => setRouteTargetId(id)}
                    onClearRoute={() => setRouteTargetId(null)}
                    fallbackView={offlineVectorMap}
                  />
                );
              }

              return offlineVectorMap;
            })()}

            {/* Map Legend for all 5 types */}
            <div className="w-full mt-4 p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-2 text-[11px] z-10">
              <p className="font-semibold text-slate-700">{t.legendTitle} :</p>
              <div className="grid grid-cols-2 gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 shrink-0" />
                  <span className="text-slate-600 font-medium">{t.filterClinic}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                  <span className="text-slate-600 font-medium">{t.filterScreening}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                  <span className="text-slate-600 font-medium">{t.filterYouth}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-600 shrink-0" />
                  <span className="text-slate-600 font-medium">{t.filterCrisis}</span>
                </div>
                <div className="flex items-center gap-1.5 col-span-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-teal-600 shrink-0" />
                  <span className="text-slate-600 font-medium">{t.filterMental}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Recharts Analytics */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-5">
            <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <BarChart3 size={16} className="text-indigo-600" />
                  {t.analyticsTitle}
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                  {t.analyticsSub}
                </p>
              </div>
              <Activity size={16} className="text-indigo-500 shrink-0" />
            </div>

            <div className="space-y-6">
              <div className="h-[190px] w-full text-[10px] font-semibold font-sans">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={analyticsData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                    <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(15, 23, 42, 0.95)',
                        border: 'none',
                        borderRadius: '8px',
                        color: '#fff',
                        fontSize: '11px',
                      }}
                    />
                    <Legend verticalAlign="top" height={32} iconSize={8} iconType="circle" />
                    <Bar name={t.chartAppointments} dataKey="appointments" fill="#4F46E5" radius={[4, 4, 0, 0]} maxBarSize={28} />
                    <Bar name={t.chartOccupancy} dataKey="occupancy" fill="#10B981" radius={[4, 4, 0, 0]} maxBarSize={28} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  {t.availTrendsTitle}
                </span>
                <div className="h-[170px] w-full text-[10px] font-semibold font-sans">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={availabilityTrendsData}
                      margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="colorFree" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorDemand" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                      <XAxis dataKey="day" stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                      <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'rgba(15, 23, 42, 0.95)',
                          border: 'none',
                          borderRadius: '8px',
                          color: '#fff',
                          fontSize: '11px',
                        }}
                      />
                      <Legend verticalAlign="top" height={30} iconSize={8} iconType="circle" />
                      <Area
                        type="monotone"
                        name={t.availFreeSlots}
                        dataKey={t.availFreeSlots}
                        stroke="#4F46E5"
                        fillOpacity={1}
                        fill="url(#colorFree)"
                        strokeWidth={2}
                      />
                      <Area
                        type="monotone"
                        name={t.availDemands}
                        dataKey={t.availDemands}
                        stroke="#F59E0B"
                        fillOpacity={1}
                        fill="url(#colorDemand)"
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>

          {/* Confidentiality disclaimer */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 flex gap-3 shadow-sm text-xs leading-relaxed text-slate-600">
            <ShieldAlert size={20} className="text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-800 flex items-center gap-1">
                <Sparkles size={14} className="text-indigo-600" />
                {language === 'fr'
                  ? 'Garanties et Législation Tunisienne'
                  : language === 'ar'
                  ? 'الضمانات القانونية التونسية'
                  : 'Legal & Confidentiality Guarantees'}
              </p>
              <p className="mt-1 text-slate-500">{t.disclaimer}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 md:bottom-6 right-6 bg-slate-900/95 backdrop-blur-md text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 z-50 border border-slate-800 animate-fade-in">
          <Heart size={13} className="fill-rose-500 text-rose-500" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
