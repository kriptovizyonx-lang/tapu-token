import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type FormEvent,
} from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { translations, type Lang } from './i18n';

delete (L.Icon.Default.prototype as any)._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const blueIcon = L.icon({
  iconUrl:
    'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const redIcon = L.icon({
  iconUrl:
    'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const greenIcon = L.icon({
  iconUrl:
    'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const yellowIcon = L.icon({
  iconUrl:
    'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-yellow.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const blackIcon = L.icon({
  iconUrl:
    'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-black.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const violetIcon = L.icon({
  iconUrl:
    'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-violet.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const orangeIcon = L.icon({
  iconUrl:
    'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-orange.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const whiteIcon = L.icon({
  iconUrl:
    'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-grey.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

type LocationItem = {
  id: string;
  name: string;
  cityId?: string;
  districtId?: string;
};

type ListingItem = {
  id: string;
  listingNo?: string | null;
  title: string;
  description: string | null;
  price: string | number | null;
  currency: string | null;
  category: string | null;
  listingPurpose: string | null;
  subCategory: string | null;
  country: string | null;
  city: string | null;
  district: string | null;
  neighborhood: string | null;
  lat: number | string | null;
  lng: number | string | null;
  status: string | null;
  coverImage: string | null;
  sourcePlatform: string | null;
  sourceUrl: string | null;
  sourceType?: string | null;
  isTokenized: boolean | null;
  blockchain: string | null;
  tokenSymbol: string | null;
  images?: string[];
  contractAddress: string | null;
  explorerUrl: string | null;
  verificationStatus: string | null;
  verificationNotes?: string | null;
  aiRiskScore: number | null;
  planType?: 'standard' | 'vitrin' | 'premium' | null;
  isFeatured?: boolean | null;
  featuredUntil?: string | null;
  aiSummary?: string | null;
  warnings?: string[] | null;
  attributes: Record<string, any> | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  lastSourceCheckedAt?: string | null;
};

type AuthMode = 'login' | 'register';

function formatPrice(value: string | number | null, currency: string | null) {
  if (value === null || value === undefined || value === '') {
    return '-';
  }

  const numericValue = Number(value);
  if (!Number.isNaN(numericValue)) {
    return (numericValue.toLocaleString('tr-TR') + ' ' + (currency ?? '')).trim();
  }

  return (String(value) + ' ' + (currency ?? '')).trim();
}

function categoryLabel(value: string | null) {
  switch (value) {
    case 'real_estate':
      return 'Gayrimenkul';
    case 'vehicle':
      return 'Araç';
    case 'land':
      return 'Arazi';
    case 'mining':
      return 'Maden';
    case 'energy':
      return 'Enerji';
    case 'agriculture':
      return 'Tarım';
    case 'business':
      return 'İşletme';
    case 'collectible':
      return 'Koleksiyon';
    default:
      return value ?? '-';
  }
}

function purposeLabel(value: string | null) {
  switch (value) {
    case 'sale':
      return 'Satılık';
    case 'rent':
      return 'Kiralık';
    case 'daily':
      return 'Günlük';
    case 'transfer':
      return 'Devir';
    default:
      return value ?? '-';
  }
}

function riskColor(score: number | null) {
  if (score === null || score === undefined) {
    return '#94a3b8';
  }
  if (score <= 30) {
    return '#22c55e';
  }
  if (score <= 70) {
    return '#f59e0b';
  }
  return '#ef4444';
}

function sortCitiesWithPriority(items: LocationItem[]) {
  const priority = ['İstanbul', 'Ankara', 'İzmir'];

  const priorityItems = priority
    .map((name) =>
      items.find(
        (city) =>
          city.name.toLocaleLowerCase('tr-TR') ===
          name.toLocaleLowerCase('tr-TR'),
      ),
    )
    .filter((city): city is LocationItem => Boolean(city));

  const otherItems = items
    .filter(
      (city) =>
        !priority.some(
          (name) =>
            city.name.toLocaleLowerCase('tr-TR') ===
            name.toLocaleLowerCase('tr-TR'),
        ),
    )
    .sort((a, b) => a.name.localeCompare(b.name, 'tr'));

  return [...priorityItems, ...otherItems];
}

function getCategoryColor(item: ListingItem) {
  const category = (item.category ?? '').toLowerCase();

  if (category.includes('real') || category.includes('estate')) return '#2563eb';
  if (category.includes('vehicle') || category.includes('car')) return '#7c3aed';
  if (category.includes('land')) return '#eab308';
  if (category.includes('agriculture')) return '#65a30d';
  if (category.includes('energy')) return '#16a34a';
  if (category.includes('mining')) return '#111827';
  if (category.includes('business')) return '#f97316';
  if (category.includes('collectible')) return '#dc2626';

  return '#64748b';
}

function getPlanLabel(planType: ListingItem['planType']) {
  switch (planType) {
    case 'premium':
      return 'Premium';
    case 'vitrin':
      return 'Vitrin';
    case 'standard':
      return 'Standart';
    default:
      return 'Standart';
  }
}

function getPlanBadgeStyle(planType: ListingItem['planType']): CSSProperties {
  switch (planType) {
    case 'premium':
      return {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '5px 10px',
        borderRadius: 999,
        background: 'linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)',
        color: '#ffffff',
        fontSize: 10,
        fontWeight: 900,
        letterSpacing: 0.3,
        boxShadow: '0 10px 24px rgba(124,58,237,0.30)',
      };

    case 'vitrin':
      return {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '6px 12px',
        borderRadius: 999,
        background: 'linear-gradient(135deg, #f59e0b 0%, #f97316 100%)',
        color: '#ffffff',
        fontSize: 11,
        fontWeight: 900,
        letterSpacing: 0.3,
        boxShadow: '0 10px 24px rgba(245,158,11,0.28)',
      };

    case 'standard':
    default:
      return {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '6px 12px',
        borderRadius: 999,
        background: 'rgba(148,163,184,0.18)',
        color: '#e2e8f0',
        fontSize: 11,
        fontWeight: 900,
        letterSpacing: 0.3,
        border: '1px solid rgba(255,255,255,0.08)',
      };
  }
}

function getPlanCardStyle(planType: ListingItem['planType']): CSSProperties {
  switch (planType) {
    case 'premium':
      return {
        border: '1px solid rgba(124,58,237,0.30)',
        background: 'linear-gradient(180deg, rgba(36,18,64,0.96) 0%, rgba(15,23,42,0.96) 100%)',
        boxShadow: '0 18px 40px rgba(91,33,182,0.22)',
      };
    case 'vitrin':
      return {
        border: '1px solid rgba(245,158,11,0.24)',
        background: 'linear-gradient(180deg, rgba(52,32,8,0.96) 0%, rgba(15,23,42,0.96) 100%)',
        boxShadow: '0 18px 40px rgba(245,158,11,0.18)',
      };
    default:
      return {
        border: '1px solid rgba(255,255,255,0.08)',
        background: 'rgba(15,23,42,0.62)',
        boxShadow: '0 14px 34px rgba(2,6,23,0.24)',
      };
  }
}

function getPlanPriority(planType: ListingItem['planType']) {
  switch (planType) {
    case 'premium':
      return 3;
    case 'vitrin':
      return 2;
    default:
      return 1;
  }
}

function getIcon(item: ListingItem) {
  const category = (item.category ?? '').toLowerCase();

  if (category.includes('real') || category.includes('estate')) return blueIcon;
  if (category.includes('vehicle') || category.includes('car')) return violetIcon;
  if (category.includes('land')) return yellowIcon;
  if (category.includes('agriculture')) return greenIcon;
  if (category.includes('energy')) return greenIcon;
  if (category.includes('mining')) return blackIcon;
  if (category.includes('business')) return orangeIcon;
  if (category.includes('collectible')) return redIcon;

  return whiteIcon;
}



function getListingNo(item: ListingItem) {
  return (
    item.listingNo ??
    (item.attributes?.listingNo
      ? String(item.attributes.listingNo)
      : 'RWA-' + item.id.slice(0, 8).toUpperCase())
  );
}

function getAddressSearchHaystack(item: ListingItem) {
  return [
    item.title ?? '',
    item.city ?? '',
    item.district ?? '',
    item.neighborhood ?? '',
    item.sourcePlatform ?? '',
    item.sourceUrl ?? '',
    item.description ?? '',
    item.listingNo != null ? String(item.listingNo) : '',
    item.attributes?.listingNo != null ? String(item.attributes.listingNo) : '',
    item.attributes?.street != null ? String(item.attributes.street) : '',
    item.attributes?.avenue != null ? String(item.attributes.avenue) : '',
    item.attributes?.road != null ? String(item.attributes.road) : '',
    item.attributes?.cadde != null ? String(item.attributes.cadde) : '',
    item.attributes?.sokak != null ? String(item.attributes.sokak) : '',
    item.attributes?.buildingNo != null ? String(item.attributes.buildingNo) : '',
    item.attributes?.binaNo != null ? String(item.attributes.binaNo) : '',
    item.attributes?.doorNo != null ? String(item.attributes.doorNo) : '',
    item.attributes?.kapiNo != null ? String(item.attributes.kapiNo) : '',
  ]
    .join(' ')
    .toLocaleLowerCase('tr-TR');
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
  
function buildPopupHtml(item: ListingItem) {

console.log('POPUP ITEM:', item);
console.log('POPUP COVER IMAGE:', item.coverImage);

  const categoryColor = getCategoryColor(item);

  const imageUrl = 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=1200&q=80';

  const safeTitle = escapeHtml(item.title ?? 'İlan');
  const safeCity = escapeHtml(item.city ?? '-');
  const safeDistrict = escapeHtml(item.district ?? '-');
  const safeCategory = escapeHtml(categoryLabel(item.category));
  const safePrice = escapeHtml(formatPrice(item.price, item.currency));

  return (
    '<div style="' +
    'width:260px;' +
    'overflow:hidden;' +
    'border-radius:18px;' +
    'background:linear-gradient(180deg, #0f172a 0%, #111827 100%);' +
    'color:#ffffff;' +
    'font-family:Arial, sans-serif;' +
    'box-shadow:0 18px 50px rgba(2,6,23,0.45);' +
    'border:1px solid rgba(255,255,255,0.08);' +
    '">' +

    '<div style="' +
    'position:relative;' +
    'height:110px;' +
    'background-image:url(&quot;' +
    imageUrl +
    '&quot;);' +
    'background-size:cover;' +
    'background-position:center;' +
    'background-repeat:no-repeat;' +
    '">' +
    '<div style="' +
    'position:absolute;' +
    'inset:0;' +
    'background:linear-gradient(180deg, rgba(15,23,42,0.08) 0%, rgba(15,23,42,0.55) 100%);' +
    '"></div>' +
    '</div>' +

    '<div style="height:4px;background:' +
    categoryColor +
    ';"></div>' +

    '<div style="padding:14px 14px 16px;">' +
    '<div style="' +
    'display:inline-block;' +
    'padding:5px 9px;' +
    'border-radius:999px;' +
    'background:' +
    categoryColor +
    ';' +
    'color:#fff;' +
    'font-size:11px;' +
    'font-weight:700;' +
    'margin-bottom:10px;' +
    '">' +
    safeCategory +
    '</div>' +

    '<div style="' +
    'font-size:15px;' +
    'line-height:1.35;' +
    'font-weight:800;' +
    'color:#f8fafc;' +
    'margin-bottom:8px;' +
    '">' +
    safeTitle +
    '</div>' +

    '<div style="' +
    'font-size:12px;' +
    'color:#94a3b8;' +
    'margin-bottom:10px;' +
    '">' +
    safeCity +
    ' / ' +
    safeDistrict +
    '</div>' +

    '<div style="' +
    'font-size:20px;' +
    'line-height:1.1;' +
    'font-weight:900;' +
    'color:' +
    categoryColor +
    ';' +
    'margin-bottom:12px;' +
    '">' +
    safePrice +
    '</div>' +

    '<a ' +
    'href="/listings/' +
    item.id +
    '" ' +
    'target="_blank" ' +
    'rel="noopener noreferrer" ' +
    'style="' +
    'display:flex;' +
    'align-items:center;' +
    'justify-content:center;' +
    'width:100%;' +
    'height:42px;' +
    'border:none;' +
    'border-radius:12px;' +
    'background:' +
    categoryColor +
    ';' +
    'color:#fff;' +
    'font-size:13px;' +
    'font-weight:800;' +
    'cursor:pointer;' +
    'text-decoration:none;' +
    '"' +
    '>' +
    'Detaya Git' +
    '</a>' +
    '</div>' +
    '</div>'
  );
}

function hasValidCoordinates(item: ListingItem) {
  const lat = Number(item.lat);
  const lng = Number(item.lng);

  return  !Number.isNaN(lat) && !Number.isNaN(lng) && lat !== 0 && lng !== 0;
}


function LiveNetworkOverlay() {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        borderRadius: 18,
        opacity: 0.4,
      }}
    >
      <svg
        viewBox="0 0 1200 260"
        preserveAspectRatio="none"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
        }}
      >
        <defs>
          <linearGradient id="networkGlow" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(255,255,255,0)" />
            <stop offset="45%" stopColor="rgba(125,211,252,0.22)" />
            <stop offset="70%" stopColor="rgba(255,255,255,0.95)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>

          <linearGradient id="networkLine" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.08)" />
            <stop offset="50%" stopColor="rgba(96,165,250,0.35)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.08)" />
          </linearGradient>

          <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g opacity="0.12">
          <path
            d="M70 170 C180 105, 280 92, 430 118 C560 140, 710 120, 860 95 C965 78, 1060 90, 1150 120"
            fill="none"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="2"
          />
          <path
            d="M120 195 C260 160, 380 152, 505 165 C620 176, 740 165, 855 146 C965 128, 1065 132, 1140 150"
            fill="none"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="2"
          />
          <path
            d="M150 85 C240 55, 360 48, 470 62 C565 74, 650 66, 740 48 C835 28, 940 35, 1080 78"
            fill="none"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="1.8"
          />
        </g>

        <g>
          <path
            d="M80 170 Q340 40 700 145"
            fill="none"
            stroke="url(#networkLine)"
            strokeWidth="2.4"
          />
          <path
            d="M180 205 Q420 82 700 145"
            fill="none"
            stroke="url(#networkLine)"
            strokeWidth="2.4"
          />
          <path
            d="M315 75 Q510 22 700 145"
            fill="none"
            stroke="url(#networkLine)"
            strokeWidth="2.4"
          />
          <path
            d="M1030 82 Q885 38 700 145"
            fill="none"
            stroke="url(#networkLine)"
            strokeWidth="2.4"
          />
          <path
            d="M1120 170 Q930 82 700 145"
            fill="none"
            stroke="url(#networkLine)"
            strokeWidth="2.4"
          />
          <path
            d="M970 210 Q860 165 700 145"
            fill="none"
            stroke="url(#networkLine)"
            strokeWidth="2.4"
          />

          <circle cx="700" cy="145" r="10" fill="rgba(255,255,255,0.98)" filter="url(#softGlow)" />
          <circle cx="700" cy="145" r="22" fill="rgba(96,165,250,0.18)" filter="url(#softGlow)" />

          <circle cx="80" cy="170" r="5" fill="rgba(255,255,255,0.72)" />
          <circle cx="180" cy="205" r="5" fill="rgba(255,255,255,0.62)" />
          <circle cx="315" cy="75" r="5" fill="rgba(255,255,255,0.62)" />
          <circle cx="1030" cy="82" r="5" fill="rgba(255,255,255,0.62)" />
          <circle cx="1120" cy="170" r="5" fill="rgba(255,255,255,0.62)" />
          <circle cx="970" cy="210" r="5" fill="rgba(255,255,255,0.62)" />

          <circle cx="80" cy="170" r="3.5" fill="white">
            <animateMotion
              dur="5s"
              repeatCount="indefinite"
              path="M80 170 Q340 40 700 145"
            />
          </circle>

          <circle cx="180" cy="205" r="3.5" fill="#7dd3fc">
            <animateMotion
              dur="6.5s"
              repeatCount="indefinite"
              path="M180 205 Q420 82 700 145"
            />
          </circle>

          <circle cx="315" cy="75" r="3.5" fill="white">
            <animateMotion
              dur="5.8s"
              repeatCount="indefinite"
              path="M315 75 Q510 22 700 145"
            />
          </circle>

          <circle cx="1030" cy="82" r="3.5" fill="#93c5fd">
            <animateMotion
              dur="6.2s"
              repeatCount="indefinite"
              path="M1030 82 Q885 38 700 145"
            />
          </circle>

          <circle cx="1120" cy="170" r="3.5" fill="white">
            <animateMotion
              dur="7s"
              repeatCount="indefinite"
              path="M1120 170 Q930 82 700 145"
            />
          </circle>

          <circle cx="970" cy="210" r="3.5" fill="#7dd3fc">
            <animateMotion
              dur="5.4s"
              repeatCount="indefinite"
              path="M970 210 Q860 165 700 145"
            />
          </circle>
        </g>
      </svg>

      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(90deg, rgba(15,23,42,0.78) 0%, rgba(15,23,42,0.38) 42%, rgba(15,23,42,0.62) 100%)',
        }}
      />
    </div>
  );
}

const bulletinCards = [
  {
    id: 'tokenization',
    badge: 'Tokenleşme',
    title: 'Gerçek Varlıklar Nasıl Tokenleşir?',
    desc: 'Fiziksel varlıklar dijital tokenlara bölünür, mülkiyet erişimi genişler ve blockchain ile şeffaflık sağlanır.',
    accent: 'linear-gradient(135deg, rgba(59,130,246,0.95), rgba(37,99,235,0.92))',
    glow: '0 18px 45px rgba(37,99,235,0.22)',
    icon: '🪙',
  },
  {
    id: 'platform',
    badge: 'Platform',
    title: 'TapuToken Ne Sağlar?',
    desc: 'Tüm varlıkları tek haritada gösterir, doğrulanmış ilanları öne çıkarır ve token verilerini tek merkezde toplar.',
    accent: 'linear-gradient(135deg, rgba(16,185,129,0.95), rgba(5,150,105,0.92))',
    glow: '0 18px 45px rgba(16,185,129,0.22)',
    icon: '🗺️',
  },
  {
    id: 'why',
    badge: 'Neden',
    title: 'Neden Tokenleşme?',
    desc: 'Likidite artışı, parçalı yatırım imkanı, küresel erişim ve daha şeffaf bir varlık ekosistemi sağlar.',
    accent: 'linear-gradient(135deg, rgba(245,158,11,0.95), rgba(217,119,6,0.92))',
    glow: '0 18px 45px rgba(245,158,11,0.22)',
    icon: '📈',
  },
  {
    id: 'ai',
    badge: 'Yapay Zeka',
    title: 'Akıllı Analiz Motoru',
    desc: 'AI destekli risk analizi, fiyat karşılaştırma, ilan kalite kontrolü ve değer trend takibi sağlar.',
    accent: 'linear-gradient(135deg, rgba(168,85,247,0.95), rgba(126,34,206,0.92))',
    glow: '0 18px 45px rgba(168,85,247,0.22)',
    icon: '🤖',
  },
  {
    id: 'global',
    badge: 'Vizyon',
    title: 'Küresel Varlık Ağı',
    desc: 'Türkiye merkezli yapı ile gayrimenkul, araç, tarım, enerji ve işletme varlıklarını global yatırım akışına açar.',
    accent: 'linear-gradient(135deg, rgba(236,72,153,0.95), rgba(219,39,119,0.92))',
    glow: '0 18px 45px rgba(236,72,153,0.22)',
    icon: '🌍',
  },
  {
    id: 'soon',
    badge: 'Yakında',
    title: 'Sıradaki Büyük Adımlar',
    desc: 'Blockchain doğrulama, token alım-satım, tapu entegrasyonu, API erişimi ve otomatik değerleme modülleri geliyor.',
    accent: 'linear-gradient(135deg, rgba(14,165,233,0.95), rgba(99,102,241,0.92))',
    glow: '0 18px 45px rgba(99,102,241,0.22)',
    icon: '🚀',
  },
];

function MapPage() {
  const text = {
    tr: {
      login: 'Giriş Yap',
      register: 'Üye Ol',
      filter: 'Filtrele',
      clear: 'Temizle',
      all: 'Tümü',
      closePanel: 'Paneli Kapat',
      filters: 'Filtreler',
      heroTitle1: 'Türkiye merkezli küresel varlık ağı',
      heroDesc1:
        'Gayrimenkul, araç, tarım, enerji ve işletme varlıklarının blokzincir destekli dijital temsillerini tek bir platformdan keşfedin.',
      heroTitle2: 'Doğrulanabilir dijital varlık sistemi',
      heroDesc2:
        'Farklı kategorilerdeki fiziksel varlıkları tek harita üzerinde izleyin, karşılaştırın ve detaylarına ulaşın.',
      heroTitle3: 'Tek haritada çoklu varlık ekosistemi',
      heroDesc3:
        'Premium, vitrin ve standart ilan yapısıyla öne çıkan fırsatları daha hızlı keşfedin.',
      filterPanelTitle: 'Akıllı Filtre Paneli',
      filterPanelDesc: 'Aramayı doğrudan filtrelere yönet',
      listingSearch: 'İlan No / Arama',
      searchPlaceholder: 'İlan no, başlık, şehir...',
      category: 'Kategori',
      subCategory: 'Alt Kategori',
      listingType: 'İşlem Tipi',
      city: 'Şehir',
      district: 'İlçe',
      neighborhood: 'Mahalle',
      minPrice: 'Min Fiyat',
      maxPrice: 'Max Fiyat',
      manualAddress: 'Manuel Adres Girişi',
      avenue: 'Cadde',
      street: 'Sokak',
      buildingNo: 'Bina No',
      doorNo: 'Kapı No',
      avenuePlaceholder: 'Cadde adı',
      streetPlaceholder: 'Sokak adı',
      buildingNoPlaceholder: '12',
      doorNoPlaceholder: '5',
      resultCount: 'Bulunan İlan Sayısı',
      loading: 'İlanlar yükleniyor...',
      noResults: 'Hiç ilan bulunamadı.',
      loadingError: 'İlanlar yüklenemedi.',
      systemStatus: 'Sistem Durumu',
      mapReady: 'Harita Hazır',
      locationActive: 'Konum Verisi Aktif',
      filterEngine: 'Filtre Motoru Çalışıyor',
      showcase: 'VİTRİN',
      showcaseDesc: 'En çok görüntülenen ve öne çıkan kategori',
      partners: 'İş Ortakları',
      partnersDesc: 'Platform ekosisteminde yer alan çözüm ortakları ve marka alanı',
      bulletinsTitle: 'Bilgilendirme ve Platform Rehberi',
      bulletinsDesc:
        'Tokenleşme, platform yapısı, analiz sistemi ve gelecek vizyonu hakkında temel bilgiler.',
      bulletinsCount: '6 İçerik Kartı',
      inspect: 'Detayı İncele',
      newsTitle: 'Haberler ve Güncel Bültenler',
      newsDesc: 'Haftalık özetler, sektör raporları, öne çıkan içerikler ve güncel gelişmeler.',
      footerPlatform: 'Platform',
      footerGuide: 'Varlık Rehberi',
      footerCorporate: 'Kurumsal',
      footerProTitle: 'TapuToken Pro Yakında',
      footerProDesc:
        'Kurumsal erişim, gelişmiş analiz, API bağlantıları ve özel doğrulama araçlarıyla daha güçlü bir RWA deneyimi için hazır olun.',
      mobileSoon: 'Mobil uygulama yakında',
      apiSoon: 'API erişimi hazırlanıyor',
      authDesc: 'Premium yatırım ve varlık yönetimi platformuna erişmek için formu doldur.',
      fullName: 'Ad Soyad',
      email: 'E-posta',
      password: 'Şifre',
      createAccount: 'Hesap Oluştur',
      detailGo: 'Detaya Git',
    },
    en: {
      login: 'Sign In',
      register: 'Sign Up',
      filter: 'Filter',
      clear: 'Clear',
      all: 'All',
      closePanel: 'Close Panel',
      filters: 'Filters',
      heroTitle1: 'Türkiye-based global asset network',
      heroDesc1:
        'Explore blockchain-backed digital representations of real estate, vehicles, agriculture, energy, and business assets on one platform.',
      heroTitle2: 'Verifiable digital asset system',
      heroDesc2:
        'Track, compare, and inspect physical assets from different categories on a single map.',
      heroTitle3: 'Multi-asset ecosystem on one map',
      heroDesc3:
        'Discover standout opportunities faster with premium, showcase, and standard listing structure.',
      filterPanelTitle: 'Smart Filter Panel',
      filterPanelDesc: 'Direct your search with filters',
      listingSearch: 'Listing No / Search',
      searchPlaceholder: 'Listing no, title, city...',
      category: 'Category',
      subCategory: 'Subcategory',
      listingType: 'Listing Type',
      city: 'City',
      district: 'District',
      neighborhood: 'Neighborhood',
      minPrice: 'Min Price',
      maxPrice: 'Max Price',
      manualAddress: 'Manual Address Entry',
      avenue: 'Avenue',
      street: 'Street',
      buildingNo: 'Building No',
      doorNo: 'Door No',
      avenuePlaceholder: 'Avenue name',
      streetPlaceholder: 'Street name',
      buildingNoPlaceholder: '12',
      doorNoPlaceholder: '5',
      resultCount: 'Result Count',
      loading: 'Listings are loading...',
      noResults: 'No listings found.',
      loadingError: 'Failed to load listings.',
      systemStatus: 'System Status',
      mapReady: 'Map Ready',
      locationActive: 'Location Data Active',
      filterEngine: 'Filter Engine Running',
      showcase: 'SHOWCASE',
      showcaseDesc: 'Most viewed and highlighted category',
      partners: 'Partners',
      partnersDesc: 'Solution partners and brand area in the platform ecosystem',
      bulletinsTitle: 'Information and Platform Guide',
      bulletinsDesc:
        'Core information about tokenization, platform structure, analysis system, and future vision.',
      bulletinsCount: '6 Content Cards',
      inspect: 'View Details',
      newsTitle: 'News and Current Bulletins',
      newsDesc: 'Weekly summaries, industry reports, featured content, and current developments.',
      footerPlatform: 'Platform',
      footerGuide: 'Asset Guide',
      footerCorporate: 'Corporate',
      footerProTitle: 'TapuToken Pro Soon',
      footerProDesc:
        'Get ready for a stronger RWA experience with enterprise access, advanced analytics, API integrations, and special verification tools.',
      mobileSoon: 'Mobile app coming soon',
      apiSoon: 'API access is being prepared',
      authDesc: 'Fill the form to access the premium investment and asset management platform.',
      fullName: 'Full Name',
      email: 'Email',
      password: 'Password',
      createAccount: 'Create Account',
      detailGo: 'Go to Detail',
    },
    ar: {
      login: 'تسجيل الدخول',
      register: 'إنشاء حساب',
      filter: 'تصفية',
      clear: 'مسح',
      all: 'الكل',
      closePanel: 'إغلاق اللوحة',
      filters: 'الفلاتر',
      heroTitle1: 'شبكة أصول عالمية انطلاقًا من تركيا',
      heroDesc1:
        'اكتشف التمثيلات الرقمية المدعومة بالبلوكشين للعقارات والمركبات والزراعة والطاقة وأصول الأعمال في منصة واحدة.',
      heroTitle2: 'نظام أصول رقمية قابل للتحقق',
      heroDesc2:
        'تابع وقارن وراجع الأصول المادية من فئات مختلفة على خريطة واحدة.',
      heroTitle3: 'منظومة أصول متعددة على خريطة واحدة',
      heroDesc3:
        'اكتشف الفرص البارزة بشكل أسرع من خلال هيكل الإعلانات المميزة والواجهة والعادية.',
      filterPanelTitle: 'لوحة التصفية الذكية',
      filterPanelDesc: 'وجّه البحث مباشرة عبر الفلاتر',
      listingSearch: 'رقم الإعلان / بحث',
      searchPlaceholder: 'رقم إعلان، عنوان، مدينة...',
      category: 'الفئة',
      subCategory: 'الفئة الفرعية',
      listingType: 'نوع الإعلان',
      city: 'المدينة',
      district: 'المنطقة',
      neighborhood: 'الحي',
      minPrice: 'أقل سعر',
      maxPrice: 'أعلى سعر',
      manualAddress: 'إدخال عنوان يدوي',
      avenue: 'الشارع الرئيسي',
      street: 'الشارع',
      buildingNo: 'رقم المبنى',
      doorNo: 'رقم الباب',
      avenuePlaceholder: 'اسم الشارع الرئيسي',
      streetPlaceholder: 'اسم الشارع',
      buildingNoPlaceholder: '12',
      doorNoPlaceholder: '5',
      resultCount: 'عدد الإعلانات',
      loading: 'جارٍ تحميل الإعلانات...',
      noResults: 'لم يتم العثور على إعلانات.',
      loadingError: 'فشل تحميل الإعلانات.',
      systemStatus: 'حالة النظام',
      mapReady: 'الخريطة جاهزة',
      locationActive: 'بيانات الموقع نشطة',
      filterEngine: 'محرك التصفية يعمل',
      showcase: 'واجهة',
      showcaseDesc: 'الفئة الأكثر مشاهدة وتميّزًا',
      partners: 'الشركاء',
      partnersDesc: 'شركاء الحلول ومنطقة العلامات داخل منظومة المنصة',
      bulletinsTitle: 'الدليل والمعلومات',
      bulletinsDesc:
        'معلومات أساسية حول التوكنة وهيكل المنصة ونظام التحليل والرؤية المستقبلية.',
      bulletinsCount: '6 بطاقات محتوى',
      inspect: 'عرض التفاصيل',
      newsTitle: 'الأخبار والنشرات الحالية',
      newsDesc: 'ملخصات أسبوعية وتقارير قطاعية ومحتوى بارز وتطورات حديثة.',
      footerPlatform: 'المنصة',
      footerGuide: 'دليل الأصول',
      footerCorporate: 'مؤسسي',
      footerProTitle: 'TapuToken Pro قريبًا',
      footerProDesc:
        'استعد لتجربة RWA أقوى مع وصول مؤسسي وتحليلات متقدمة وروابط API وأدوات تحقق خاصة.',
      mobileSoon: 'تطبيق الهاتف قريبًا',
      apiSoon: 'يتم تجهيز وصول API',
      authDesc: 'املأ النموذج للوصول إلى منصة الاستثمار وإدارة الأصول المميزة.',
      fullName: 'الاسم الكامل',
      email: 'البريد الإلكتروني',
      password: 'كلمة المرور',
      createAccount: 'إنشاء حساب',
      detailGo: 'اذهب للتفاصيل',
    },
  } as const;
const [lang, setLang] = useState<'tr' | 'en' | 'ar'>('tr');
  const t = text[lang];

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  const categoryOptions = [
    { value: 'real_estate', label: 'Gayrimenkul' },
    { value: 'vehicle', label: 'Araç' },
    { value: 'land', label: 'Arazi' },
    { value: 'energy', label: 'Enerji' },
    { value: 'agriculture', label: 'Tarım' },
    { value: 'business', label: 'İşletme' },
    { value: 'collectible', label: 'Koleksiyon' },
    { value: 'mining', label: 'Maden' },
  ];

  const partnerLogos = [
    'TapuToken',
    'RWA',
    'Solana',
    'OpenSea',
    'Chainlink',
    'iyzico',
    'Sahibinden',
    'Hepsiemlak',
    'Binance',
    'MetaMask',
  ];

  const featuredBulletins = [
    {
      title: 'Haftalık RWA Bülteni',
      description: 'Tokenizasyon, piyasa gelişmeleri ve haftalık özet içerikler.',
      image:
        'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80',
      link: '#newsletter-1',
    },
    {
      title: 'Gayrimenkul Token Raporu',
      description: 'Gayrimenkul tarafında öne çıkan yeni yapı ve analizler.',
      image:
        'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=900&q=80',
      link: '#newsletter-2',
    },
    {
      title: 'Enerji Varlıkları Dosyası',
      description: 'GES, RES ve enerji projelerinde dikkat çeken fırsatlar.',
      image:
        'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=900&q=80',
      link: '#newsletter-3',
    },
    {
      title: 'Tarım ve Arazi Güncellemesi',
      description: 'Tarla, bahçe ve üretim odaklı varlıklarda yeni içerikler.',
      image:
        'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=900&q=80',
      link: '#newsletter-4',
    },
    {
      title: 'Platform Duyuruları',
      description: 'Yeni özellikler, iş ortaklıkları ve sistem güncellemeleri.',
      image:
        'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80',
      link: '#newsletter-5',
    },
  ];

  const bulletinCards = [
    {
      id: 'tokenization',
      badge: 'Tokenleşme',
      icon: '🪙',
      title: 'Gerçek Varlıklar Nasıl Tokenleşir?',
      desc: 'Fiziksel varlıklar dijital tokenlara bölünür, mülkiyet erişimi genişler ve blockchain ile şeffaflık sağlanır.',
      accent: 'linear-gradient(135deg, rgba(59,130,246,0.95), rgba(37,99,235,0.92))',
      glow: '0 18px 45px rgba(37,99,235,0.22)',
    },
    {
      id: 'platform',
      badge: 'Platform',
      icon: '🗺️',
      title: 'TapuToken Ne Sağlar?',
      desc: 'Tüm varlıkları tek haritada gösterir, doğrulanmış ilanları öne çıkarır ve token verilerini tek merkezde toplar.',
      accent: 'linear-gradient(135deg, rgba(16,185,129,0.95), rgba(5,150,105,0.92))',
      glow: '0 18px 45px rgba(16,185,129,0.22)',
    },
    {
      id: 'why',
      badge: 'Neden',
      icon: '📈',
      title: 'Neden Tokenleşme?',
      desc: 'Likidite artışı, parçalı yatırım imkanı, küresel erişim ve daha şeffaf bir varlık ekosistemi sağlar.',
      accent: 'linear-gradient(135deg, rgba(245,158,11,0.95), rgba(217,119,6,0.92))',
      glow: '0 18px 45px rgba(245,158,11,0.22)',
    },
    {
      id: 'ai',
      badge: 'Yapay Zeka',
      icon: '🤖',
      title: 'Akıllı Analiz Motoru',
      desc: 'AI destekli risk analizi, fiyat karşılaştırma, ilan kalite kontrolü ve değer trend takibi sağlar.',
      accent: 'linear-gradient(135deg, rgba(168,85,247,0.95), rgba(126,34,206,0.92))',
      glow: '0 18px 45px rgba(168,85,247,0.22)',
    },
    {
      id: 'global',
      badge: 'Vizyon',
      icon: '🌍',
      title: 'Küresel Varlık Ağı',
      desc: 'Türkiye merkezli yapı ile gayrimenkul, araç, tarım, enerji ve işletme varlıklarını global yatırım akışına açar.',
      accent: 'linear-gradient(135deg, rgba(236,72,153,0.95), rgba(219,39,119,0.92))',
      glow: '0 18px 45px rgba(236,72,153,0.22)',
    },
    {
      id: 'soon',
      badge: 'Yakında',
      icon: '🚀',
      title: 'Sıradaki Büyük Adımlar',
      desc: 'Blockchain doğrulama, token alım-satım, tapu entegrasyonu, API erişimi ve otomatik değerleme modülleri geliyor.',
      accent: 'linear-gradient(135deg, rgba(14,165,233,0.95), rgba(99,102,241,0.92))',
      glow: '0 18px 45px rgba(99,102,241,0.22)',
    },
  ];

  const newsShowcaseCards = [
  {
    id: 'news-1',
    title: 'Tapu ve Varlık Doğrulama',
    desc: 'Resmi belge, sahiplik ve ilan doğrulama altyapısı.',
    image:
      'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=900&q=80',
    link: '#news',
  },
  {
    id: 'news-2',
    title: 'Enerji Proje Ortaklığı',
    desc: 'GES, RES ve enerji varlıklarında veri ve analiz desteği.',
    image:
      'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=900&q=80',
    link: '#news',
  },
  {
    id: 'news-3',
    title: 'Tarım ve Arazi Ağı',
    desc: 'Tarla, bahçe, üretim ve arazi varlıkları için entegrasyon.',
    image:
      'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=900&q=80',
    link: '#news',
  },
  {
    id: 'news-4',
    title: 'Kurumsal API Katmanı',
    desc: 'Banka, aracı kurum ve kurumlara özel veri erişim altyapısı.',
    image:
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80',
    link: '#news',
  },
  {
    id: 'news-5',
    title: 'Web3 ve Token Altyapısı',
    desc: 'Tokenleşme ve zincir üstü doğrulama hazırlık katmanı.',
    image:
      'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=900&q=80',
    link: '#news',
  },
];

  const [bgIndex, setBgIndex] = useState(0);
  const gradients = [
  'linear-gradient(135deg, #0b1f3a, #123c74)',   // koyu web3 mavi
  'linear-gradient(135deg, #063b2f, #0f766e)',   // koyu yeşil
  'linear-gradient(135deg, #0a2540, #14532d)',   // mavi-yeşil geçiş
];


  useEffect(() => {
    const interval = window.setInterval(() => {
      setBgIndex((prev) => (prev + 1) % gradients.length);
    }, 8000);
    return () => window.clearInterval(interval);
  }, [gradients.length]);

  const [heroIndex, setHeroIndex] = useState(0);
  const heroColors = ['#60a5fa', '#34d399', '#93c5fd'];

  const heroTexts = [
    { title: t.heroTitle1, desc: t.heroDesc1 },
    { title: t.heroTitle2, desc: t.heroDesc2 },
    { title: t.heroTitle3, desc: t.heroDesc3 },
  ];

  useEffect(() => {
    const interval = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % 3);
    }, 8000);
    return () => window.clearInterval(interval);
  }, []);

  const listingPurposeOptions = [
    { value: 'sale', label: 'Satılık' },
    { value: 'rent', label: 'Kiralık' },
    { value: 'daily', label: 'Günlük' },
    { value: 'transfer', label: 'Devir' },
  ];

  const subCategoryOptionsMap: Record<string, { value: string; label: string }[]> = {
    real_estate: [
      { value: 'apartment', label: 'Daire' },
      { value: 'housing', label: 'Konut' },
      { value: 'workplace', label: 'İş Yeri' },
      { value: 'land_plot', label: 'Arsa' },
      { value: 'building', label: 'Bina' },
      { value: 'timeshare', label: 'Devre Mülk' },
      { value: 'tourism_facility', label: 'Turistik Tesis' },
    ],
    vehicle: [
      { value: 'car', label: 'Otomobil' },
      { value: 'commercial_vehicle', label: 'Ticari Araç' },
      { value: 'suv_pickup', label: 'Arazi, SUV & Pickup' },
      { value: 'motorcycle', label: 'Motosiklet' },
      { value: 'electric', label: 'Elektrikli Araç' },
      { value: 'marine', label: 'Deniz Aracı' },
    ],
    land: [
      { value: 'zoned_land', label: 'İmarlı Arsa' },
      { value: 'field', label: 'Tarla' },
      { value: 'garden', label: 'Bahçe' },
      { value: 'commercial_land', label: 'Ticari Arsa' },
    ],
    energy: [
      { value: 'solar', label: 'Güneş' },
      { value: 'wind', label: 'Rüzgar' },
      { value: 'hydro', label: 'Hidro' },
      { value: 'biogas', label: 'Biyogaz' },
    ],
    agriculture: [
      { value: 'farm', label: 'Çiftlik' },
      { value: 'orchard', label: 'Meyvelik' },
      { value: 'greenhouse', label: 'Sera' },
      { value: 'olive_grove', label: 'Zeytinlik' },
    ],
    business: [
      { value: 'factory', label: 'Fabrika' },
      { value: 'shop', label: 'Dükkan' },
      { value: 'franchise', label: 'Franchise' },
      { value: 'company_share', label: 'Şirket Payı' },
      { value: 'office', label: 'Ofis' },
    ],
    collectible: [
      { value: 'art', label: 'Sanat Eseri' },
      { value: 'rare_vehicle', label: 'Klasik Araç' },
      { value: 'antique', label: 'Antika' },
      { value: 'luxury_watch', label: 'Lüks Saat' },
    ],
    mining: [
      { value: 'gold_mine', label: 'Altın Madeni' },
      { value: 'marble', label: 'Mermer' },
      { value: 'iron', label: 'Demir' },
      { value: 'quarry', label: 'Taş Ocağı' },
    ],
  };
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const markerMapRef = useRef<Record<string, L.Marker>>({});
  const popupCloseTimeoutRef = useRef<number | null>(null);
  const baseLayersRef = useRef<Record<string, L.TileLayer> | null>(null);

  const [rotationSeed, setRotationSeed] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('');
  const [cities, setCities] = useState<LocationItem[]>([]);
  const [districts, setDistricts] = useState<LocationItem[]>([]);
  const [neighborhoods, setNeighborhoods] = useState<LocationItem[]>([]);
  const [subCategory, setSubCategory] = useState('');
  const [listingPurpose, setListingPurpose] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedNeighborhood, setSelectedNeighborhood] = useState('');
  const [street, setStreet] = useState('');
  const [avenue, setAvenue] = useState('');
  const [buildingNo, setBuildingNo] = useState('');
  const [doorNo, setDoorNo] = useState('');
  const [resultCount, setResultCount] = useState(0);
  const [listings, setListings] = useState<ListingItem[]>([]);
  const [loadingListings, setLoadingListings] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);
  const [emptyMessage, setEmptyMessage] = useState('');
  const [errorText, setErrorText] = useState('');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [authFullName, setAuthFullName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [user, setUser] = useState<any>(null);
  const [showLogin, setShowLogin] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'filters' | 'panel' | 'favorites'>('filters');
  const subCategoryOptions = useMemo(
    () => subCategoryOptionsMap[category] ?? [],
    [category],
  );

  const shuffledListings = useMemo(() => {
    return [...listings].sort((a, b) => {
      const aVal = (a.id + rotationSeed).charCodeAt(0);
      const bVal = (b.id + rotationSeed).charCodeAt(0);
      return aVal - bVal;
    });
  }, [listings, rotationSeed]);

  const sortedListings = useMemo(() => {
    return [...shuffledListings].sort((a, b) => {
      const aPriority = getPlanPriority(a.planType);
      const bPriority = getPlanPriority(b.planType);
      return bPriority - aPriority;
    });
  }, [shuffledListings]);

  function openAuthModal(mode: AuthMode) {
    setAuthMode(mode);
    setAuthModalOpen(true);
  }

  function closeAuthModal() {
    setAuthModalOpen(false);
  }

  function handleAuthSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const payload =
      authMode === 'register'
        ? {
            fullName: authFullName,
            email: authEmail,
            password: authPassword,
          }
        : {
            email: authEmail,
            password: authPassword,
          };

    console.log('AUTH FORM SUBMIT:', authMode, payload);
    alert(
      authMode === 'register'
        ? 'Üye ol formu hazır. Backend bağlanınca gerçek kayıt işlemi yapılacak.'
        : 'Giriş yap formu hazır. Backend bağlanınca gerçek giriş işlemi yapılacak.',
    );
    closeAuthModal();
  }

  function focusListingOnMap(item: ListingItem) {
    if (!mapRef.current) return;

    const lat = Number(item.lat);
    const lng = Number(item.lng);

    if (Number.isNaN(lat) || Number.isNaN(lng) || lat === 0 || lng === 0) return;

    mapRef.current.setView([lat, lng], 16, { animate: true });

    const marker = markerMapRef.current[item.id];
    if (marker) marker.openPopup();
  }

  async function loadCities() {
    try {
      setLoadingCities(true);

      const response = await fetch('http://localhost:3000/locations/cities');
      if (!response.ok) throw new Error('Şehirler alınamadı');

      const data = (await response.json()) as Array<{ id?: string; name?: string }>;

      const normalized = Array.isArray(data)
        ? data
            .filter((item) => typeof item?.name === 'string' && item.name.trim() !== '')
            .map((item) => ({
              id: item.id ?? item.name!.trim(),
              name: item.name!.trim(),
            }))
        : [];

      setCities(sortCitiesWithPriority(normalized));
    } catch (error) {
      console.error('Şehirler yüklenemedi:', error);
      setCities([]);
    } finally {
      setLoadingCities(false);
    }
  }

  async function loadDistricts(cityName: string) {
    try {
      if (!cityName || !cityName.trim()) {
        setDistricts([]);
        setNeighborhoods([]);
        return;
      }

      const url =
        'http://localhost:3000/locations/districts?city=' +
        encodeURIComponent(cityName.trim());

      const response = await fetch(url);
      if (!response.ok) throw new Error('İlçeler alınamadı');

      const data = (await response.json()) as Array<{
        id?: string;
        name?: string;
        cityId?: string;
      }>;

      const normalized = Array.isArray(data)
        ? data
            .filter((item) => typeof item?.name === 'string' && item.name.trim() !== '')
            .map((item) => ({
              id: item.id ?? item.name!.trim(),
              name: item.name!.trim(),
              cityId: item.cityId ?? '',
            }))
            .sort((a, b) => a.name.localeCompare(b.name, 'tr'))
        : [];

      setDistricts(normalized);
      setNeighborhoods([]);
    } catch (error) {
      console.error('İlçeler yüklenemedi:', error);
      setDistricts([]);
      setNeighborhoods([]);
    }
  }

  async function loadNeighborhoods(city: string, district: string) {
    try {
      if (!city || !city.trim() || !district || !district.trim()) {
        setNeighborhoods([]);
        return;
      }

      const url =
        'http://localhost:3000/locations/neighborhoods?city=' +
        encodeURIComponent(city.trim()) +
        '&district=' +
        encodeURIComponent(district.trim());

      const response = await fetch(url);
      if (!response.ok) throw new Error('Mahalleler alınamadı');

      const data = (await response.json()) as Array<{
        id?: string;
        name?: string;
        districtId?: string;
      }>;

      const normalized = Array.isArray(data)
        ? data
            .filter((item) => typeof item?.name === 'string' && item.name.trim() !== '')
            .map((item) => ({
              id: item.id ?? item.name!.trim(),
              name: item.name!.trim(),
              districtId: item.districtId ?? '',
            }))
            .sort((a, b) => a.name.localeCompare(b.name, 'tr'))
        : [];

      setNeighborhoods(normalized);
    } catch (error) {
      console.error('Mahalleler yüklenemedi:', error);
      setNeighborhoods([]);
    }
  }

  function drawListingsOnMap(data: ListingItem[]) {
    if (!mapRef.current || !markersRef.current || !Array.isArray(data)) return;

    const safeData = data.filter(hasValidCoordinates).slice(0, 250);

    if (popupCloseTimeoutRef.current) {
      window.clearTimeout(popupCloseTimeoutRef.current);
      popupCloseTimeoutRef.current = null;
    }

    markersRef.current.clearLayers();
    markerMapRef.current = {};

    if (safeData.length === 0) return;

    const bounds: L.LatLngTuple[] = [];

    safeData.forEach((item) => {
      const lat = Number(item.lat);
      const lng = Number(item.lng);

      if (Number.isNaN(lat) || Number.isNaN(lng) || lat === 0 || lng === 0) return;

      bounds.push([lat, lng]);

      const marker = L.marker([lat, lng], {
        icon: getIcon(item),
        keyboard: false,
        riseOnHover: false,
      });

      marker.bindPopup(buildPopupHtml(item), {
        autoClose: true,
        closeButton: true,
        className: 'premium-popup-shell',
        offset: [0, -8],
        maxWidth: 280,
      });

     let hoverOpenTimeout: number | null = null;
let hoverCloseTimeout: number | null = null;

marker.on('mouseover', function () {
  const currentMarker = this;

  if (hoverCloseTimeout) {
    window.clearTimeout(hoverCloseTimeout);
    hoverCloseTimeout = null;
  }

  hoverOpenTimeout = window.setTimeout(() => {
    currentMarker.openPopup();
  }, 250);
});

marker.on('mouseout', function () {
  if (hoverOpenTimeout) {
    window.clearTimeout(hoverOpenTimeout);
    hoverOpenTimeout = null;
  }

  const currentMarker = this;

  hoverCloseTimeout = window.setTimeout(() => {
    currentMarker.closePopup();
  }, 120);
});

marker.on('popupopen', function () {
  const popupElement = this.getPopup()?.getElement();

  if (!popupElement) return;

  popupElement.addEventListener('mouseenter', () => {
    if (hoverCloseTimeout) {
      window.clearTimeout(hoverCloseTimeout);
      hoverCloseTimeout = null;
    }
  });

  popupElement.addEventListener('mouseleave', () => {
    const currentMarker = this;

    hoverCloseTimeout = window.setTimeout(() => {
      currentMarker.closePopup();
    }, 120);
  });
});

// click yine çalışsın
marker.on('click', function () {
  if (hoverOpenTimeout) {
    window.clearTimeout(hoverOpenTimeout);
    hoverOpenTimeout = null;
  }

  if (hoverCloseTimeout) {
    window.clearTimeout(hoverCloseTimeout);
    hoverCloseTimeout = null;
  }

  this.openPopup();
});

      markersRef.current?.addLayer(marker);
      markerMapRef.current[item.id] = marker;
    });

    if (bounds.length === 1) {
      mapRef.current.setView(bounds[0], 15);
    } else if (bounds.length > 1) {
      mapRef.current.fitBounds(bounds, {
        padding: [40, 40],
        maxZoom: 15,
      });
    }
  }
  function applyClientSideFilters(data: ListingItem[], selectedSearchText: string) {
    const searchText = selectedSearchText.trim().toLocaleLowerCase('tr-TR');
    const streetText = street.trim().toLocaleLowerCase('tr-TR');
    const avenueText = avenue.trim().toLocaleLowerCase('tr-TR');
    const buildingNoText = buildingNo.trim().toLocaleLowerCase('tr-TR');
    const doorNoText = doorNo.trim().toLocaleLowerCase('tr-TR');

    return data.filter((item) => {
      const haystack = getAddressSearchHaystack(item);
      const listingNo = getListingNo(item).toLocaleLowerCase('tr-TR');

      const matchesSearch = searchText
        ? haystack.includes(searchText) || listingNo.includes(searchText)
        : true;

      const matchesStreet = streetText ? haystack.includes(streetText) : true;
      const matchesAvenue = avenueText ? haystack.includes(avenueText) : true;
      const matchesBuildingNo = buildingNoText ? haystack.includes(buildingNoText) : true;
      const matchesDoorNo = doorNoText ? haystack.includes(doorNoText) : true;

      return (
        matchesSearch &&
        matchesStreet &&
        matchesAvenue &&
        matchesBuildingNo &&
        matchesDoorNo
      );
    });
  }

  async function loadListings(
    selectedCategory: string,
    selectedSubCategory: string,
    selectedListingPurpose: string,
    selectedCityText: string,
    selectedDistrictText: string,
    selectedNeighborhoodText: string,
    selectedMinPrice: string,
    selectedMaxPrice: string,
    selectedSearchText: string,
  ) {
    try {
      setLoadingListings(true);
      setEmptyMessage('');
      setErrorText('');

      const params = new URLSearchParams();

      if (selectedCategory) params.append('category', selectedCategory);
      if (selectedSubCategory) params.append('subCategory', selectedSubCategory);
      if (selectedListingPurpose) params.append('listingPurpose', selectedListingPurpose);
      if (selectedCityText) params.append('city', selectedCityText);
      if (selectedDistrictText) params.append('district', selectedDistrictText);
      if (selectedNeighborhoodText) params.append('neighborhood', selectedNeighborhoodText);
      if (selectedMinPrice) params.append('minPrice', selectedMinPrice);
      if (selectedMaxPrice) params.append('maxPrice', selectedMaxPrice);

      const url = 'http://localhost:3000/listings?' + params.toString();
      const response = await fetch(url);
      if (!response.ok) throw new Error('İlanlar alınamadı');

      const data = (await response.json()) as ListingItem[];

      const enrichedData = data.map((item, index) => {
        let planType: 'standard' | 'vitrin' | 'premium' = 'standard';

        if (index === 0 || index === 3) planType = 'premium';
        else if (index === 1 || index === 2 || index === 5) planType = 'vitrin';

        return {
          ...item,
          planType,
          isFeatured: planType !== 'standard',
        };
      });

      const filtered = applyClientSideFilters(enrichedData, selectedSearchText);
      const sorted = [...filtered].sort(
        (a, b) => getPlanPriority(b.planType) - getPlanPriority(a.planType),
      );

      setListings(sorted);
      setResultCount(sorted.length);
      setEmptyMessage(sorted.length === 0 ? t.noResults : '');
      setErrorText('');
    } catch (error) {
      console.error('İlanlar yüklenemedi:', error);
      setListings([]);
      setResultCount(0);
      setEmptyMessage('');
      setErrorText(t.loadingError);
    } finally {
      setLoadingListings(false);
    }
  }

  function handleCityChange(e: ChangeEvent<HTMLSelectElement>) {
    const cityName = e.target.value;
    setSelectedCity(cityName);
    setSelectedDistrict('');
    setSelectedNeighborhood('');
    setDistricts([]);
    setNeighborhoods([]);
  }

  function handleDistrictChange(e: ChangeEvent<HTMLSelectElement>) {
    const districtName = e.target.value;
    setSelectedDistrict(districtName);
    setSelectedNeighborhood('');
    setNeighborhoods([]);
  }

  function handleNeighborhoodChange(e: ChangeEvent<HTMLSelectElement>) {
    setSelectedNeighborhood(e.target.value);
  }

  async function handleFilter() {
    await loadListings(
      category,
      subCategory,
      listingPurpose,
      selectedCity,
      selectedDistrict,
      selectedNeighborhood,
      minPrice,
      maxPrice,
      searchQuery,
    );
  }

  function handleClear() {
    setSearchQuery('');
    setCategory('');
    setSubCategory('');
    setListingPurpose('');
    setSelectedCity('');
    setSelectedDistrict('');
    setSelectedNeighborhood('');
    setMinPrice('');
    setMaxPrice('');
    setStreet('');
    setAvenue('');
    setBuildingNo('');
    setDoorNo('');
    setDistricts([]);
    setNeighborhoods([]);
    void loadListings('', '', '', '', '', '', '', '', '');
  }

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      drawListingsOnMap(listings);
    });

    return () => window.cancelAnimationFrame(frame);
  }, [listings]);

  useEffect(() => {
    if (!selectedCity) {
      setDistricts([]);
      return;
    }
    void loadDistricts(selectedCity);
  }, [selectedCity]);

  useEffect(() => {
    if (!selectedCity || !selectedDistrict) {
      setNeighborhoods([]);
      return;
    }
    void loadNeighborhoods(selectedCity, selectedDistrict);
  }, [selectedCity, selectedDistrict]);

  useEffect(() => {
    void loadCities();
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setRotationSeed((prev) => prev + 1);
    }, 8000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    void loadListings('', '', '', '', '', '', '', '', '');
  }, [lang]);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const normalLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 20,
    });

    const darkLayer = L.tileLayer(
      'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
      {
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
        maxZoom: 20,
      },
    );

    const satelliteLayer = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'Tiles &copy; Esri',
        maxZoom: 20,
      },
    );

    const map = L.map(mapContainerRef.current, {
      center: [39.0, 35.0],
      zoom: 6,
      zoomControl: true,
      layers: [satelliteLayer],
    });

    mapRef.current = map;
    markersRef.current = L.layerGroup().addTo(map);

    L.control
      .layers(
        {
          'Koyu Tema': darkLayer,
          Normal: normalLayer,
          Uydu: satelliteLayer,
        },
        {},
        { position: 'topright' },
      )
      .addTo(map);

    baseLayersRef.current = {
      normal: normalLayer,
      dark: darkLayer,
      satellite: satelliteLayer,
    };

    window.setTimeout(() => {
      map.invalidateSize();
    }, 250);

    return () => {
      if (popupCloseTimeoutRef.current) window.clearTimeout(popupCloseTimeoutRef.current);
      markersRef.current?.clearLayers();
      map.remove();
      mapRef.current = null;
      markersRef.current = null;
      markerMapRef.current = {};
      baseLayersRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;

    const timer = window.setTimeout(() => {
      mapRef.current?.invalidateSize();
    }, 200);

    return () => window.clearTimeout(timer);
  }, [mobileFiltersOpen]);

  useEffect(() => {
    const styleId = 'rwa-map-page-styles';
    if (document.getElementById(styleId)) return;

    const styleTag = document.createElement('style');
    styleTag.id = styleId;
    styleTag.innerHTML =
      '.leaflet-container {' +
      'background:#0f172a;' +
      'font-family:Inter, Arial, sans-serif;' +
      '}' +
      '.leaflet-control-layers,.leaflet-bar {' +
      'border:1px solid rgba(255,255,255,0.08) !important;' +
      'box-shadow:0 10px 26px rgba(2,6,23,0.35) !important;' +
      'backdrop-filter:blur(10px);' +
      '}' +
      '.leaflet-control-layers {' +
      'background:rgba(15,23,42,0.88) !important;' +
      'color:#e2e8f0 !important;' +
      'border-radius:14px !important;' +
      '}' +
      '.leaflet-control-layers label,.leaflet-control-layers span {' +
      'color:#e2e8f0 !important;' +
      '}' +
      '.leaflet-bar a {' +
      'background:rgba(15,23,42,0.92) !important;' +
      'color:#f8fafc !important;' +
      'border-bottom:1px solid rgba(255,255,255,0.08) !important;' +
      '}' +
      '.leaflet-bar a:hover {' +
      'background:rgba(30,41,59,0.96) !important;' +
      '}' +
      '.premium-popup-shell .leaflet-popup-content-wrapper {' +
      'background:transparent !important;' +
      'box-shadow:none !important;' +
      'padding:0 !important;' +
      'border-radius:18px !important;' +
      '}' +
      '.premium-popup-shell .leaflet-popup-content {' +
      'margin:0 !important;' +
      '}' +
      '.premium-popup-shell .leaflet-popup-tip {' +
      'background:#111827 !important;' +
      '}' +
      '.rwa-scrollbar::-webkit-scrollbar {' +
      'width:8px;' +
      '}' +
      '.rwa-scrollbar::-webkit-scrollbar-track {' +
      'background:rgba(255,255,255,0.04);' +
      'border-radius:999px;' +
      '}' +
      '.rwa-scrollbar::-webkit-scrollbar-thumb {' +
      'background:rgba(148,163,184,0.45);' +
      'border-radius:999px;' +
      '}' +
      '@media (max-width:1100px) {' +
      '.rwa-main-grid {grid-template-columns:1fr !important;}' +
      '.rwa-sidebar {position:relative !important;top:0 !important;height:auto !important;max-height:none !important;}' +
      '}' +
      '@media (max-width:768px) {' +
      '.rwa-navbar-links {display:none !important;}' +
      '.rwa-top-actions {display:none !important;}' +
      '.rwa-mobile-filter-button {display:inline-flex !important;}' +
      '.rwa-mobile-filter-panel {display:block !important;}' +
      '.rwa-desktop-filter-panel {display:none !important;}' +
      '}' +
      '.hide-scroll::-webkit-scrollbar {display:none;}' +
      '.partners-marquee {' +
      '.news-showcase-track {' +
'display:flex;' +
'align-items:stretch;' +
'gap:18px;' +
'width:max-content;' +
'animation: newsShowcaseMarquee 80s linear infinite;' +
'}' +
'.news-showcase-track:hover {' +
'animation-play-state: paused;' +
'}' +
'@keyframes newsShowcaseMarquee {' +
'0% { transform: translateX(0); }' +
'100% { transform: translateX(-50%); }' +
'}' +
      'animation: partnersMarquee 26s linear infinite;' +
      '}' +
      '@keyframes partnersMarquee {' +
      '0% { transform: translateX(0); }' +
      '100% { transform: translateX(-50%); }' +
      '}' +
      '.bulletin-marquee {' +
      
'.news-showcase-wrapper {' +
'overflow:hidden;' +
'width:100%;' +
'position:relative;' +
'}' +
'.news-showcase-marquee {' +
'display:flex;' +
'flex-wrap:nowrap;' +
'align-items:stretch;' +
'gap:18px;' +
'width:max-content;' +
'min-width:max-content;' +
'animation: newsShowcaseMarquee 80s linear infinite;' +
'}' +
'.news-showcase-marquee:hover {' +
'animation-play-state: paused;' +
'}' +
'.news-showcase-card {' +
'min-width:320px;' +
'max-width:320px;' +
'width:320px;' +
'height:220px;' +
'flex:0 0 320px;' +
'}' +
'@keyframes newsShowcaseMarquee {' +
'0% { transform: translateX(0); }' +
'100% { transform: translateX(-50%); }' +
'}' +

      'display:flex;' +
      'align-items:stretch;' +
      'gap:18px;' +
      'width:max-content;' +
      'animation: bulletinMarquee 48s linear infinite;' +
      '}' +
      '@keyframes bulletinMarquee {' +
      '0% { transform: translateX(-50%); }' +
      '100% { transform: translateX(0); }' +
      '}';

    document.head.appendChild(styleTag);
    return () => styleTag.remove();
  }, []);

  return (
    <div
      style={{
        minHeight: '100vh',
        background:
          gradients[bgIndex] +
          ', radial-gradient(circle at top left, rgba(37,99,235,0.14), transparent 24%), radial-gradient(circle at top right, rgba(124,58,237,0.12), transparent 22%), linear-gradient(180deg, #020617 0%, #0f172a 100%)',
        color: '#e2e8f0',
        fontFamily: 'Inter, Arial, sans-serif',
      }}
    >
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 1100,
          borderBottom: '1px solid rgba(15,23,42,0.10)',
          backdropFilter: 'blur(18px)',
          background: 'linear-gradient(90deg, #dbe2f041 0%, #3e399c 100%)',
          boxShadow: '0 14px 34px rgba(15,23,42,0.10)',
        }}
      >
        <div
          style={{
            maxWidth: 1600,
            margin: '0 auto',
            padding: '14px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              minWidth: 0,
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 16,
                background: 'rgba(255,255,255,0.22)',
                padding: 3,
                boxShadow: '0 12px 28px rgba(15,23,42,0.14)',
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 14,
                  background: 'linear-gradient(135deg, #2563eb 0%, #4f46e5 60%, #7c3aed 100%)',
                  display: 'grid',
                  placeItems: 'center',
                  boxShadow: '0 12px 28px rgba(37,99,235,0.30)',
                  border: '1px solid rgba(255,255,255,0.25)',
                }}
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  style={{ filter: 'drop-shadow(0 2px 6px rgba(255,255,255,0.4))' }}
                >
                  <path
                    d="M3 10L12 3L21 10"
                    stroke="white"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M5 10V20H19V10"
                    stroke="white"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path d="M9 12H15" stroke="white" strokeWidth="2" strokeLinecap="round" />
                  <path d="M12 12V18" stroke="white" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
            </div>

            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: 20,
                  fontWeight: 900,
                  color: '#0f172a',
                  letterSpacing: 0.3,
                  whiteSpace: 'nowrap',
                }}
              >
                TapuToken Marketplace ©RWA
              </div>
              <div
                style={{
                  fontSize: 12,
                  color: '#eff1f4',
                  marginTop: 2,
                  whiteSpace: 'nowrap',
                }}
                >
                Blokzincir Destekli Gerçek Dünya Varlık Haritası
              </div>
            </div>
          </div>

          <nav
  className="rwa-navbar-links"
  style={{
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    fontSize: 18,
    fontWeight: 800,
    color: '#dfe3eb',
  }}
>
  {[
    { label: 'TapuToken', href: '#top' },
    { label: 'İlanlar', href: '#listings' },
    { label: 'Haberler', href: '#news' },
    { label: 'Topluluk', href: '#community' },
    { label: 'İletişim', href: '#contact' },
  ].map((item) => (
    <a
      key={item.label}
      href={item.href}
      style={navLinkStyle}
      onMouseEnter={(e) => {
        const arrow = e.currentTarget.querySelector('.nav-arrow') as HTMLSpanElement | null;
        e.currentTarget.style.background =
          'linear-gradient(135deg, rgba(15,23,42,0.90), rgba(30,58,138,0.88))';
        e.currentTarget.style.boxShadow = '0 10px 24px rgba(15,23,42,0.22)';
        e.currentTarget.style.transform = 'translateY(-2px)';
        if (arrow) {
          arrow.style.transform = 'translateX(2px)';
          arrow.style.color = '#60a5fa';
        }
      }}
      onMouseLeave={(e) => {
        const arrow = e.currentTarget.querySelector('.nav-arrow') as HTMLSpanElement | null;
        e.currentTarget.style.background = 'transparent';
        e.currentTarget.style.boxShadow = 'none';
        e.currentTarget.style.transform = 'translateY(0)';
        if (arrow) {
          arrow.style.transform = 'translateX(0)';
          arrow.style.color = '#ffffff';
        }
      }}
    >
      <span>{item.label}</span>
      <span
        className="nav-arrow"
        style={{
          fontSize: 13,
          color: '#ffffff',
          transition: 'all 0.22s ease',
          display: 'inline-flex',
          alignItems: 'center',
        }}
      >
        ▾
      </span>
    </a>
  ))}
</nav>

          <div
            className="rwa-top-actions"
            style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}
          >
            <button
              type="button"
              onClick={() => openAuthModal('register')}
              style={{
                height: 44,
                padding: '0 16px',
                borderRadius: 14,
                border: '1px solid rgba(15,23,42,0.10)',
                background: '#ffffff',
                color: '#0f172a',
                fontWeight: 800,
                cursor: 'pointer',
                boxShadow: '0 8px 20px rgba(15,23,42,0.08)',
                whiteSpace: 'nowrap',
              }}
            >
              {t.register}
            </button>

            <button
              type="button"
              onClick={() => openAuthModal('login')}
              style={{
                height: 44,
                padding: '0 16px',
                border: 'none',
                borderRadius: 14,
                background: 'linear-gradient(135deg, #2563eb 0%, #4f46e5 55%, #7c3aed 100%)',
                color: '#fff',
                fontWeight: 800,
                cursor: 'pointer',
                boxShadow: '0 12px 24px rgba(37,99,235,0.22)',
                whiteSpace: 'nowrap',
              }}
            >
              {t.login}
            </button>

            <div
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                height: 44,
              }}
            >
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as 'tr' | 'en' | 'ar')}
                style={{
                  height: 30,
                  minWidth: 58,
                  padding: '0 24px 0 10px',
                  borderRadius: 10,
                  border: '1px solid rgba(255,255,255,0.10)',
                  background: 'rgba(255,255,255,0.06)',
                  color: '#ffffff',
                  fontWeight: 800,
                  fontSize: 12,
                  cursor: 'pointer',
                  outline: 'none',
                  appearance: 'none',
                  WebkitAppearance: 'none',
                  MozAppearance: 'none',
                }}
              >
                <option value="tr">TR</option>
                <option value="en">EN</option>
                <option value="ar">AR</option>
              </select>

              <span
                style={{
                  position: 'absolute',
                  right: 8,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  pointerEvents: 'none',
                  color: '#ffffff',
                  fontSize: 10,
                  fontWeight: 900,
                  lineHeight: 1,
                }}
              >
                ▾
              </span>
            </div>
          </div>

          <button
            type="button"
            className="rwa-mobile-filter-button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            style={{
              display: 'none',
              alignItems: 'center',
              justifyContent: 'center',
              height: 42,
              padding: '0 14px',
              borderRadius: 12,
              border: '1px solid rgba(15,23,42,0.10)',
              background: '#ffffff26',
              color: '#0f172a',
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            {mobileFiltersOpen ? t.closePanel : t.filters}
          </button>
        </div>
      </header>

      <main
        id="map"
        style={{
          maxWidth: 1600,
          margin: '0 auto',
          padding: '18px',
        }}
      >
        <div
          className="rwa-mobile-filter-panel"
          style={{
            display: mobileFiltersOpen ? 'block' : 'none',
            marginBottom: 16,
          }}
        >
          <div style={sidebarCardStyle} className="rwa-scrollbar">
            {renderFilterPanel()}
          </div>
        </div>

        <div
          className="rwa-main-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: '300px 1fr',
            gap: 18,
            alignItems: 'start',
          }}
        >
          <aside
            className="rwa-sidebar rwa-desktop-filter-panel rwa-scrollbar hide-scroll"
            style={{
              ...sidebarCardStyle,
              position: 'sticky',
              top: 92,
              maxHeight: 'calc(100vh - 110px)',
              overflowY: 'auto',
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
            }}
          >
            {renderFilterPanel()}
          </aside>

          <section
            id="listings"
            style={{
              minWidth: 0,
            }}
          >
            <div
              style={{
                marginBottom: 14,
                display: 'grid',
                gridTemplateColumns: '1fr auto',
                gap: 14,
                alignItems: 'center',
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 24,
                    fontWeight: 900,
                    color: heroColors[heroIndex],
                    marginBottom: 10,
                    lineHeight: 1.25,
                    maxWidth: 720,
                    transition: 'color 0.6s ease',
                  }}
                >
                  {heroTexts[heroIndex].title}
                </div>

                <div
                  style={{
                    fontSize: 15,
                    color: '#cbd5e1',
                    lineHeight: 1.6,
                    maxWidth: 760,
                    fontWeight: 500,
                  }}
                >
                  {heroTexts[heroIndex].desc}
                </div>
              </div>

              <div
                style={{
                  background: 'rgba(15,23,42,0.55)',
                  borderRadius: 16,
                  border: '1px solid rgba(255,255,255,0.08)',
                  padding: '14px 16px',
                  backdropFilter: 'blur(10px)',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.25)',
                  minWidth: 220,
                }}
              >
                <div style={{ fontSize: 12, color: '#94a3b8', fontWeight: 700, marginBottom: 10 }}>
                  {t.systemStatus}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 7 }}>
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: '#22c55e',
                      boxShadow: '0 0 10px rgba(34,197,94,0.8)',
                      display: 'inline-block',
                    }}
                  />
                  <span style={{ fontSize: 15, color: '#22c55e', fontWeight: 800 }}>
                    {t.mapReady}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span>📍</span>
                  <span style={{ fontSize: 13, color: '#cbd5e1' }}>{t.locationActive}</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span>🔄</span>
                  <span style={{ fontSize: 13, color: '#cbd5e1' }}>{t.filterEngine}</span>
                </div>
              </div>
            </div>

            <div
              style={{
                position: 'relative',
                height: 'calc(100vh - 170px)',
                minHeight: 680,
                borderRadius: 26,
                overflow: 'hidden',
                border: '1px solid rgba(255,255,255,0.08)',
                boxShadow: '0 24px 70px rgba(2,6,23,0.4)',
                background: 'rgba(15,23,42,0.6)',
                backdropFilter: 'blur(12px)',
              }}
            >
              <div
                ref={mapContainerRef}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                }}
              />

              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  pointerEvents: 'none',
                  background:
                    'linear-gradient(180deg, rgba(2,6,23,0.22) 0%, rgba(2,6,23,0.04) 18%, rgba(2,6,23,0.18) 100%)',
                }}
              />

              {(loadingListings || emptyMessage || errorText) && (
                <div
                  style={{
                    position: 'absolute',
                    left: 18,
                    bottom: 18,
                    zIndex: 600,
                    maxWidth: 420,
                    pointerEvents: 'none',
                  }}
                >
                  {loadingListings && <div style={floatingMessageCardStyle}>{t.loading}</div>}
                  {!loadingListings && errorText && (
                    <div style={{ ...floatingMessageCardStyle, color: '#fecaca' }}>{errorText}</div>
                  )}
                  {!loadingListings && !errorText && emptyMessage && (
                    <div style={floatingMessageCardStyle}>{emptyMessage}</div>
                  )}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 14, marginBottom: 10 }}>
              <div
                style={{
                  padding: '6px 12px',
                  borderRadius: 999,
                  background: 'linear-gradient(135deg, #f59e0b, #f97316)',
                  color: '#fff',
                  fontSize: 12,
                  fontWeight: 800,
                }}
              >
                {t.showcase}
              </div>

              <div style={{ fontSize: 12, color: '#94a3b8' }}>{t.showcaseDesc}</div>
            </div>

            {!!sortedListings.length && (
              <div
                style={{
                  marginTop: 14,
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: 10,
                }}
              >
               {sortedListings.slice(0, 8).map((item) => (
  <button
    key={item.id}
    type="button"
    onClick={() => focusListingOnMap(item)}
    style={{
      textAlign: 'left',
      color: '#e2e8f0',
      borderRadius: 20,
      padding: 16,
      cursor: 'pointer',
      backdropFilter: 'blur(14px)',
      transition: 'transform 0.25s ease, box-shadow 0.25s ease',
      ...getPlanCardStyle(item.planType),
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = 'translateY(-4px)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = 'translateY(0)';
    }}
  >
    {item.coverImage && (
      <div
        style={{
          width: '100%',
          height: 140,
          borderRadius: 14,
          overflow: 'hidden',
          marginBottom: 12,
          border: '1px solid rgba(255,255,255,0.06)',
          background: 'rgba(255,255,255,0.03)',
        }}
      >
        <img
          src={item.coverImage}
          alt={item.title}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
      </div>
    )}

    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
        marginBottom: 12,
        flexWrap: 'wrap',
      }}
    >
      <span
        style={{
          display: 'inline-flex',
          padding: '5px 9px',
          borderRadius: 999,
          background: getCategoryColor(item),
          color: '#fff',
          fontSize: 11,
          fontWeight: 800,
        }}
      >
        {categoryLabel(item.category)}
      </span>

      <span style={getPlanBadgeStyle(item.planType)}>
        {getPlanLabel(item.planType)}
      </span>
    </div>

    <div
      style={{
        fontSize: 15,
        fontWeight: 800,
        color: '#f8fafc',
        marginBottom: 8,
        lineHeight: 1.35,
      }}
    >
      {item.title}
    </div>

    <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 8 }}>
      {item.city ?? '-'} / {item.district ?? '-'}
    </div>

    <div
      style={{
        fontSize: 18,
        fontWeight: 900,
        color: getCategoryColor(item),
      }}
    >
      {formatPrice(item.price, item.currency)}
    </div>
  </button>
))}
              </div>
            )}
          </section>
        </div>
      </main>

      {authModalOpen && (
        <div
          onClick={closeAuthModal}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 2000,
            background: 'rgba(2, 6, 23, 0.72)',
            backdropFilter: 'blur(10px)',
            display: 'grid',
            placeItems: 'center',
            padding: 18,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 520,
              borderRadius: 26,
              background:
                'linear-gradient(180deg, rgba(15,23,42,0.95) 0%, rgba(17,24,39,0.96) 100%)',
              border: '1px solid rgba(255,255,255,0.08)',
              boxShadow: '0 26px 80px rgba(2,6,23,0.5)',
              padding: 24,
              color: '#e2e8f0',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: 12,
                marginBottom: 18,
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 24,
                    fontWeight: 900,
                    color: '#f8fafc',
                    marginBottom: 6,
                  }}
                >
                  {authMode === 'login' ? t.login : t.register}
                </div>
                <div style={{ color: '#94a3b8', fontSize: 14, lineHeight: 1.6 }}>
                  {t.authDesc}
                </div>
              </div>

              <button
                type="button"
                onClick={closeAuthModal}
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 12,
                  border: '1px solid rgba(255,255,255,0.08)',
                  background: 'rgba(255,255,255,0.04)',
                  color: '#f8fafc',
                  cursor: 'pointer',
                  fontSize: 18,
                  fontWeight: 800,
                }}
              >
                ×
              </button>
            </div>

            <div
              style={{
                display: 'inline-flex',
                gap: 8,
                background: 'rgba(255,255,255,0.04)',
                padding: 6,
                borderRadius: 14,
                border: '1px solid rgba(255,255,255,0.06)',
                marginBottom: 18,
              }}
            >
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                style={{
                  ...authTabStyle,
                  background:
                    authMode === 'login'
                      ? 'linear-gradient(135deg, #2563eb, #4f46e5)'
                      : 'transparent',
                  color: '#fff',
                }}
              >
                {t.login}
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('register')}
                style={{
                  ...authTabStyle,
                  background:
                    authMode === 'register'
                      ? 'linear-gradient(135deg, #2563eb, #4f46e5)'
                      : 'transparent',
                  color: '#fff',
                }}
              >
                {t.register}
              </button>
            </div>

            <form onSubmit={handleAuthSubmit}>
              <div style={{ display: 'grid', gap: 14 }}>
                {authMode === 'register' && (
                  <div>
                    <label style={formLabelStyle}>{t.fullName}</label>
                    <input
                      value={authFullName}
                      onChange={(e) => setAuthFullName(e.target.value)}
                      placeholder={t.fullName}
                      style={modalInputStyle}
                      required={authMode === 'register'}
                    />
                  </div>
                )}

                <div>
                  <label style={formLabelStyle}>{t.email}</label>
                  <input
                    type="email"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="ornek@eposta.com"
                    style={modalInputStyle}
                    required
                  />
                </div>

                <div>
                  <label style={formLabelStyle}>{t.password}</label>
                  <input
                    type="password"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="••••••••"
                    style={modalInputStyle}
                    required
                  />
                </div>

                <button type="submit" style={{ ...primaryButtonStyle, width: '100%' }}>
                  {authMode === 'login' ? t.login : t.createAccount}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <section
        id="partners"
        style={{
          maxWidth: 1600,
          margin: '0 auto',
          padding: '0 18px 24px',
        }}
      >
        <div
          style={{
            borderRadius: 24,
            border: '1px solid rgba(255,255,255,0.08)',
            background: 'rgba(15,23,42,0.48)',
            padding: 20,
            color: '#cbd5e1',
            lineHeight: 1.8,
            backdropFilter: 'blur(12px)',
            boxShadow: '0 20px 50px rgba(2,6,23,0.24)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              fontSize: 20,
              fontWeight: 900,
              color: '#f8fafc',
              marginBottom: 10,
            }}
          >
            {t.partners}
          </div>

          <div
            style={{
              color: '#94a3b8',
              fontSize: 14,
              marginBottom: 18,
            }}
          >
            {t.partnersDesc}
          </div>

          <div
            style={{
              overflow: 'hidden',
              position: 'relative',
              width: '100%',
            }}
          >
            <div
              className="partners-marquee"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                width: 'max-content',
              }}
            >
              {[...partnerLogos, ...partnerLogos].map((partner, index) => (
                <div
                  key={partner + index}
                  style={{
                    minWidth: 170,
                    height: 76,
                    borderRadius: 18,
                    border: '1px solid rgba(255,255,255,0.08)',
                    background: 'rgba(255,255,255,0.96)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '0 18px',
                    boxShadow: '0 12px 28px rgba(2,6,23,0.18)',
                    flexShrink: 0,
                  }}
                >
                  <span
                    style={{
                      fontSize: 18,
                      fontWeight: 900,
                      color: '#0f172a',
                      letterSpacing: 0.2,
                    }}
                  >
                    {partner}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <section
            id="bulletins"
            style={{
              marginTop: 30,
              background: 'linear-gradient(180deg, rgba(15,23,42,0.78), rgba(2,6,23,0.86))',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 26,
              padding: '22px 20px',
              boxShadow: '0 24px 60px rgba(2,6,23,0.34)',
              overflow: 'hidden',
              position: 'relative',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 14,
                flexWrap: 'wrap',
                marginBottom: 18,
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 24,
                    fontWeight: 900,
                    color: '#f8fafc',
                    marginBottom: 10,
                  }}
                >
                  {t.bulletinsTitle}
                </div>

                <div
                  style={{
                    color: '#94a3b8',
                    fontSize: 14,
                    lineHeight: 1.7,
                    marginBottom: 0,
                    maxWidth: 760,
                  }}
                >
                  {t.bulletinsDesc}
                </div>
              </div>

              <div
                style={{
                  padding: '8px 12px',
                  borderRadius: 999,
                  background: 'rgba(59,130,246,0.12)',
                  border: '1px solid rgba(96,165,250,0.18)',
                  color: '#93c5fd',
                  fontWeight: 800,
                  fontSize: 12,
                }}
              >
                {t.bulletinsCount}
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: 18,
                marginTop: 18,
              }}
            >
              {bulletinCards.map((card) => (
                <div
                  key={card.id}
                  style={{
                    position: 'relative',
                    overflow: 'hidden',
                    borderRadius: 22,
                    padding: '18px 18px 16px',
                    minHeight: 220,
                    background: 'rgba(15,23,42,0.78)',
                    border: '1px solid rgba(255,255,255,0.09)',
                    backdropFilter: 'blur(16px)',
                    transition: 'transform 0.28s ease, box-shadow 0.28s ease, border-color 0.28s ease',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-6px) scale(1.012)';
                    e.currentTarget.style.boxShadow = card.glow;
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.18)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0) scale(1)';
                    e.currentTarget.style.boxShadow = 'none';
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.09)';
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      inset: 'auto -20% -35% auto',
                      width: 180,
                      height: 180,
                      borderRadius: '50%',
                      filter: 'blur(34px)',
                      opacity: 0.28,
                      pointerEvents: 'none',
                      background: card.accent,
                    }}
                  />
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '7px 12px',
                      borderRadius: 999,
                      fontSize: 12,
                      fontWeight: 800,
                      color: '#f8fafc',
                      letterSpacing: 0.2,
                      marginBottom: 14,
                      background: card.accent,
                      boxShadow: card.glow,
                    }}
                  >
                    <span style={{ fontSize: 14 }}>{card.icon}</span>
                    <span>{card.badge}</span>
                  </div>

                  <div
                    style={{
                      fontSize: 22,
                      fontWeight: 900,
                      lineHeight: 1.2,
                      color: '#f8fafc',
                      marginBottom: 10,
                    }}
                  >
                    {card.title}
                  </div>

                  <div
                    style={{
                      fontSize: 14,
                      lineHeight: 1.65,
                      color: '#dbe4f0',
                      fontWeight: 500,
                    }}
                  >
                    {card.desc}
                  </div>

                  <div
                    style={{
                      marginTop: 18,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      fontSize: 13,
                      fontWeight: 800,
                      color: '#93c5fd',
                    }}
                  >
                    <span>{t.inspect}</span>
                    <span style={{ transform: 'translateY(1px)' }}>→</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </section>

<section
  id="news"
  style={{
    maxWidth: 1600,
    margin: '26px auto 0',
    padding: '0 18px 24px',
  }}
>
  <div
    style={{
      borderRadius: 26,
      border: '1px solid rgba(255,255,255,0.08)',
      background: 'linear-gradient(180deg, rgba(10,20,40,0.82), rgba(2,6,23,0.90))',
      padding: 22,
      overflow: 'hidden',
      boxShadow: '0 24px 60px rgba(2,6,23,0.28)',
    }}
  >
    <div
      style={{
        fontSize: 24,
        fontWeight: 900,
        color: '#f8fafc',
        marginBottom: 8,
      }}
    >
      Gündem ve Haberler
    </div>

    <div
      style={{
        color: '#94a3b8',
        fontSize: 14,
        lineHeight: 1.7,
        marginBottom: 18,
      }}
    >
      Platform gelişmeleri, kurumsal entegrasyon alanları, iş birlikleri ve öne çıkan içerikler.
    </div>

    <div className="news-showcase-wrapper">
      <div
  style={{
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'nowrap',
    gap: '18px',
    width: 'max-content',
    animation: 'newsScroll 60s linear infinite',
  }}
  onMouseEnter={(e) => {
    e.currentTarget.style.animationPlayState = 'paused';
  }}
  onMouseLeave={(e) => {
    e.currentTarget.style.animationPlayState = 'running';
  }}
>

        {[...newsShowcaseCards, ...newsShowcaseCards].map((item, index) => (
          <a
            key={item.id + '-' + index}
            href={item.link}
            style={{
  width: 320,
  minWidth: 320,
  maxWidth: 320,
  height: 220,
  flex: '0 0 320px',
  borderRadius: 22,
  overflow: 'hidden',
  background: 'rgba(15,23,42,0.76)',
  border: '1px solid rgba(255,255,255,0.08)',
  boxShadow: '0 14px 34px rgba(2,6,23,0.24)',
  textDecoration: 'none',
  display: 'flex',
  flexDirection: 'column',
  backdropFilter: 'blur(12px)',
}}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 18px 40px rgba(37,99,235,0.22)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 14px 34px rgba(2,6,23,0.24)';
            }}
          >
            <div
              style={{
                height: 120,
                backgroundImage: 'url(' + item.image + ')',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                flexShrink: 0,
              }}
            />

            <div
              style={{
                padding: 14,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div
                style={{
                  fontSize: 18,
                  fontWeight: 900,
                  color: '#f8fafc',
                  lineHeight: 1.3,
                }}
              >
                {item.title}
              </div>

              <div
                style={{
                  fontSize: 13,
                  color: '#94a3b8',
                  lineHeight: 1.6,
                }}
              >
                {item.desc}
              </div>
            </div>
          </a>
        ))}
      </div>
    </div>
  </div>
</section>
  <footer
        style={{
          marginTop: 48,
          background: 'linear-gradient(180deg, rgba(6,12,24,0.96), rgba(2,6,23,0.98))',
          borderTop: '1px solid rgba(255,255,255,0.08)',
          padding: '38px 24px 18px',
          boxShadow: '0 -10px 40px rgba(0,0,0,0.18)',
        }}
      >
        <div
          style={{
            maxWidth: 1400,
            margin: '0 auto',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1.2fr 1fr 1fr 1fr 1.1fr',
              gap: 28,
              alignItems: 'start',
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 34,
                  fontWeight: 900,
                  color: '#60a5fa',
                  marginBottom: 10,
                  letterSpacing: 0.3,
                }}
              >
                TapuToken
              </div>

              <div
                style={{
                  fontSize: 14,
                  color: '#93c5fd',
                  fontWeight: 700,
                  marginBottom: 12,
                }}
              >
                Türkiye merkezli küresel fiziksel varlık ağı
              </div>

              <div
                style={{
                  fontSize: 14,
                  lineHeight: 1.75,
                  color: '#cbd5e1',
                  maxWidth: 320,
                  marginBottom: 18,
                }}
              >
                Gayrimenkul, araç, tarım, enerji ve işletme varlıklarını blokzincir destekli dijital temsillerle tek platformda buluşturan harita tabanlı veri ve analiz sistemi.
              </div>

              <div
                style={{
                  fontSize: 13,
                  color: '#64748b',
                  lineHeight: 1.8,
                }}
              >
                © 2026 TapuToken
                <br />
                Tüm hakları saklıdır.
              </div>
            </div>

            <div>
              <div
                style={{
                  fontSize: 19,
                  fontWeight: 800,
                  color: '#f8fafc',
                  marginBottom: 14,
                }}
              >
                {t.footerPlatform}
              </div>
              {[
                'Harita Görünümü',
                'İlanlar',
                'Kategoriler',
                'Vitrin İlanlar',
                'Doğrulanmış Varlıklar',
                'Yapay Zeka Analizi',
                'Favoriler',
                'Haberler',
              ].map((item) => (
                <div key={item} style={{ fontSize: 14, color: '#cbd5e1', marginBottom: 10 }}>
                  {item}
                </div>
              ))}
            </div>

            <div>
              <div
                style={{
                  fontSize: 19,
                  fontWeight: 800,
                  color: '#f8fafc',
                  marginBottom: 14,
                }}
              >
                {t.footerGuide}
              </div>
              {[
                'Tokenleşme Nedir?',
                'Gayrimenkul Tokenizasyonu',
                'Araç Varlıkları',
                'Tarım Varlıkları',
                'Enerji Projeleri',
                'Maden ve Doğal Kaynaklar',
                'İşletme Varlıkları',
                'RWA Rehberi',
              ].map((item) => (
                <div key={item} style={{ fontSize: 14, color: '#cbd5e1', marginBottom: 10 }}>
                  {item}
                </div>
              ))}
            </div>

            <div>
              <div
                style={{
                  fontSize: 19,
                  fontWeight: 800,
                  color: '#f8fafc',
                  marginBottom: 14,
                }}
              >
                {t.footerCorporate}
              </div>
              {[
                'Hakkımızda',
                'İş Ortakları',
                'Doğrulama Sistemi',
                'Veri Kaynakları',
                'API ve Entegrasyon',
                'İletişim',
                'Sık Sorulan Sorular',
                'Yasal Bilgilendirme',
              ].map((item) => (
                <div key={item} style={{ fontSize: 14, color: '#cbd5e1', marginBottom: 10 }}>
                  {item}
                </div>
              ))}
            </div>

            <div>
              <div
                style={{
                  background: 'linear-gradient(135deg, rgba(15,23,42,0.95), rgba(30,41,59,0.92))',
                  border: '1px solid rgba(96,165,250,0.2)',
                  borderRadius: 24,
                  padding: 20,
                  boxShadow: '0 18px 45px rgba(37,99,235,0.16)',
                }}
              >
                <div
                  style={{
                    fontSize: 18,
                    fontWeight: 900,
                    color: '#f8fafc',
                    marginBottom: 10,
                  }}
                >
                  {t.footerProTitle}
                </div>

                <div
                  style={{
                    fontSize: 14,
                    lineHeight: 1.75,
                    color: '#cbd5e1',
                    marginBottom: 16,
                  }}
                >
                  {t.footerProDesc}
                </div>

                <div style={{ display: 'grid', gap: 10 }}>
                  <div
                    style={{
                      background: 'rgba(59,130,246,0.16)',
                      border: '1px solid rgba(96,165,250,0.24)',
                      color: '#bfdbfe',
                      borderRadius: 14,
                      padding: '10px 12px',
                      fontSize: 13,
                      fontWeight: 700,
                    }}
                  >
                    {t.mobileSoon}
                  </div>

                  <div
                    style={{
                      background: 'rgba(16,185,129,0.14)',
                      border: '1px solid rgba(52,211,153,0.22)',
                      color: '#bbf7d0',
                      borderRadius: 14,
                      padding: '10px 12px',
                      fontSize: 13,
                      fontWeight: 700,
                    }}
                  >
                    {t.apiSoon}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );

function renderFilterPanel() {
  return (
    <>
      <div
        style={{
          display: 'flex',
          gap: 8,
          marginBottom: 14,
        }}
      >
        <button
          type="button"
          onClick={() => setActiveTab('filters')}
          style={{
            flex: 1,
            padding: '10px 8px',
            borderRadius: 10,
            border:
              activeTab === 'filters'
                ? '1px solid rgba(59,130,246,0.55)'
                : '1px solid rgba(255,255,255,0.08)',
            background:
              activeTab === 'filters'
                ? 'rgba(30,64,175,0.28)'
                : 'rgba(255,255,255,0.04)',
            color: '#f8fafc',
            fontWeight: 800,
            fontSize: 13,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
        >
          Filtreler
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('panel')}
          style={{
            flex: 1,
            padding: '10px 8px',
            borderRadius: 10,
            border:
              activeTab === 'panel'
                ? '1px solid rgba(16,185,129,0.55)'
                : '1px solid rgba(255,255,255,0.08)',
            background:
              activeTab === 'panel'
                ? 'rgba(6,95,70,0.28)'
                : 'rgba(255,255,255,0.04)',
            color: '#f8fafc',
            fontWeight: 800,
            fontSize: 13,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
        >
          Panelim
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('favorites')}
          style={{
            flex: 1,
            padding: '10px 8px',
            borderRadius: 10,
            border:
              activeTab === 'favorites'
                ? '1px solid rgba(56,189,248,0.55)'
                : '1px solid rgba(255,255,255,0.08)',
            background:
              activeTab === 'favorites'
                ? 'rgba(8,47,73,0.32)'
                : 'rgba(255,255,255,0.04)',
            color: '#f8fafc',
            fontWeight: 800,
            fontSize: 13,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
        >
          Favoriler
        </button>
      </div>

      <style>
        {`
          @keyframes newsScroll {
            0% {
              transform: translateX(-50%);
            }
            100% {
              transform: translateX(0);
            }
          }
        `}
      </style>

      {activeTab === 'filters' && (
        <>
          <div style={{ marginBottom: 18 }}>
            <div
              style={{
                fontSize: 22,
                fontWeight: 900,
                color: '#f8fafc',
                marginBottom: 8,
              }}
            >
              {t.filterPanelTitle}
            </div>
            <div style={{ color: '#94a3b8', fontSize: 13 }}>{t.filterPanelDesc}</div>
          </div>

          <div style={{ display: 'grid', gap: 14 }}>
            <div>
              <label style={formLabelStyle}>{t.listingSearch}</label>
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                style={panelInputStyle}
              />
            </div>

            <div>
              <label style={formLabelStyle}>{t.category}</label>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setSubCategory('');
                }}
                style={panelInputStyle}
              >
                <option value="">{t.all}</option>
                {categoryOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={formLabelStyle}>{t.subCategory}</label>
              <select
                value={subCategory}
                onChange={(e) => setSubCategory(e.target.value)}
                style={panelInputStyle}
                disabled={!category}
              >
                <option value="">{t.all}</option>
                {subCategoryOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={formLabelStyle}>{t.listingType}</label>
              <select
                value={listingPurpose}
                onChange={(e) => setListingPurpose(e.target.value)}
                style={panelInputStyle}
              >
                <option value="">{t.all}</option>
                {listingPurposeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={formLabelStyle}>{t.city}</label>
              <select value={selectedCity} onChange={handleCityChange} style={panelInputStyle}>
                <option value="">{t.all}</option>
                {cities.map((city) => (
                  <option key={city.id} value={city.name}>
                    {city.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={formLabelStyle}>{t.district}</label>
              <select
                value={selectedDistrict}
                onChange={handleDistrictChange}
                style={panelInputStyle}
                disabled={!selectedCity}
              >
                <option value="">{t.all}</option>
                {districts.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={formLabelStyle}>{t.neighborhood}</label>
              <select
                value={selectedNeighborhood}
                onChange={handleNeighborhoodChange}
                style={panelInputStyle}
                disabled={!selectedDistrict}
              >
                <option value="">{t.all}</option>
                {neighborhoods.map((n) => (
                  <option key={n.id} value={n.name}>
                    {n.name}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <label style={formLabelStyle}>{t.minPrice}</label>
                <input
                  type="number"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="0"
                  style={panelInputStyle}
                />
              </div>

              <div>
                <label style={formLabelStyle}>{t.maxPrice}</label>
                <input
                  type="number"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="1000000"
                  style={panelInputStyle}
                />
              </div>
            </div>

            <div
              style={{
                marginTop: 4,
                borderTop: '1px solid rgba(255,255,255,0.08)',
                paddingTop: 14,
              }}
            >
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 800,
                  color: '#cbd5e1',
                  marginBottom: 12,
                  letterSpacing: 0.2,
                }}
              >
                {t.manualAddress}
              </div>

              <div style={{ display: 'grid', gap: 10 }}>
                <div>
                  <label style={formLabelStyle}>{t.avenue}</label>
                  <input
                    value={avenue}
                    onChange={(e) => setAvenue(e.target.value)}
                    placeholder={t.avenuePlaceholder}
                    style={panelInputStyle}
                  />
                </div>

                <div>
                  <label style={formLabelStyle}>{t.street}</label>
                  <input
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder={t.streetPlaceholder}
                    style={panelInputStyle}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div>
                    <label style={formLabelStyle}>{t.buildingNo}</label>
                    <input
                      value={buildingNo}
                      onChange={(e) => setBuildingNo(e.target.value)}
                      placeholder={t.buildingNoPlaceholder}
                      style={panelInputStyle}
                    />
                  </div>

                  <div>
                    <label style={formLabelStyle}>{t.doorNo}</label>
                    <input
                      value={doorNo}
                      onChange={(e) => setDoorNo(e.target.value)}
                      placeholder={t.doorNoPlaceholder}
                      style={panelInputStyle}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 4 }}>
              <button type="button" onClick={() => void handleFilter()} style={primaryButtonStyle}>
                {t.filter}
              </button>
              <button type="button" onClick={handleClear} style={darkGhostButtonStyle}>
                {t.clear}
              </button>
            </div>

            <div
              style={{
                marginTop: 6,
                borderRadius: 16,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.06)',
                padding: '14px 14px',
              }}
            >
              <div style={{ color: '#94a3b8', fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                {t.resultCount}
              </div>
              <div style={{ color: '#f8fafc', fontWeight: 900, fontSize: 24 }}>
                {resultCount}
              </div>
            </div>
          </div>

{showLogin && (
  <div
    style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.6)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
    }}
  >
    <div
      style={{
        width: 320,
        padding: 20,
        borderRadius: 16,
        background: '#0f172a',
        border: '1px solid rgba(255,255,255,0.1)',
      }}
    >
      <div style={{ fontSize: 18, fontWeight: 900, marginBottom: 12 }}>
        Giriş Yap
      </div>

      <input
        placeholder="Email"
        style={{
          width: '100%',
          marginBottom: 10,
          padding: 10,
          borderRadius: 8,
          border: 'none',
        }}
      />

      <input
        placeholder="Şifre"
        type="password"
        style={{
          width: '100%',
          marginBottom: 12,
          padding: 10,
          borderRadius: 8,
          border: 'none',
        }}
      />

      <button
        onClick={() => {
          setUser({ name: 'Yusuf' }); // fake login
          setShowLogin(false);
        }}
        style={{
          width: '100%',
          padding: 10,
          borderRadius: 10,
          background: '#2563eb',
          color: '#fff',
          fontWeight: 800,
          border: 'none',
        }}
      >
        Giriş Yap
      </button>

      <button
        onClick={() => setShowLogin(false)}
        style={{
          marginTop: 8,
          width: '100%',
          background: 'transparent',
          color: '#94a3b8',
          border: 'none',
        }}
      >
        İptal
      </button>
    </div>
  </div>
)}

        </>
      )}

      {activeTab === 'panel' && (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
    <div
      style={{
        padding: 14,
        borderRadius: 12,
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.08)',
      }}
    >
      <div style={{ fontWeight: 900, marginBottom: 6, color: '#f8fafc' }}>
        👤 TapuToken Kullanıcı
      </div>

      <div style={{ color: '#94a3b8', fontWeight: 700 }}>
        Standart Hesap
      </div>

      <div style={{ marginTop: 6, fontSize: 12, color: '#64748b' }}>
        Doğrulama: Bekleniyor
      </div>
    </div>

    <div
      style={{
        padding: 14,
        borderRadius: 12,
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.08)',
      }}
    >
      <div style={{ fontWeight: 800, marginBottom: 6, color: '#f8fafc' }}>
        📊 İstatistik
      </div>

      <div style={{ color: '#cbd5e1', lineHeight: 1.8 }}>
        Toplam İlan: {listings.length}
      </div>

      <div style={{ color: '#cbd5e1', lineHeight: 1.8 }}>
        Haritada Gösterilen: {resultCount}
      </div>

      <div style={{ color: '#cbd5e1', lineHeight: 1.8 }}>
        Favoriler: 0
      </div>
    </div>

    <button
      type="button"
      style={{
        padding: 12,
        borderRadius: 10,
        border: 'none',
        background: '#2563eb',
        color: '#fff',
        fontWeight: 800,
        cursor: 'pointer',
      }}
    >
      Dashboard&apos;a Git
    </button>
  </div>
)}

      {activeTab === 'favorites' && (
        <div
          style={{
            color: '#94a3b8',
            fontWeight: 700,
            padding: '10px 4px',
          }}
        >
          Henüz favori yok
        </div>
      )}
    </>
  );
}
}
const primaryButtonStyle: CSSProperties = {
  height: 44,
  padding: '0 16px',
  border: 'none',
  borderRadius: 14,
  background: 'linear-gradient(135deg, #2563eb 0%, #4f46e5 55%, #7c3aed 100%)',
  color: '#fff',
  fontWeight: 800,
  cursor: 'pointer',
  boxShadow: '0 16px 32px rgba(37,99,235,0.28)',
};

const darkGhostButtonStyle: CSSProperties = {
  height: 44,
  padding: '0 16px',
  borderRadius: 14,
  border: '1px solid rgba(255,255,255,0.08)',
  background: 'rgba(255,255,255,0.04)',
  color: '#f8fafc',
  fontWeight: 800,
  cursor: 'pointer',
  backdropFilter: 'blur(8px)',
};

const navLinkStyle: CSSProperties = {
  color: '#ffffff',
  textDecoration: 'none',
  fontSize: 17,
  fontWeight: 800,
  padding: '12px 16px',
  borderRadius: 16,
  transition: 'all 0.22s ease',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  lineHeight: 1,
  whiteSpace: 'nowrap',
};

const authTabStyle: CSSProperties = {
  height: 40,
  minWidth: 118,
  padding: '0 14px',
  border: 'none',
  borderRadius: 10,
  cursor: 'pointer',
  fontWeight: 800,
};

const formLabelStyle: CSSProperties = {
  display: 'block',
  marginBottom: 8,
  color: '#cbd5e1',
  fontSize: 12,
  fontWeight: 800,
  letterSpacing: 0.2,
};

const panelInputStyle: CSSProperties = {
  width: '100%',
  height: 46,
  borderRadius: 14,
  border: '1px solid rgba(255,255,255,0.08)',
  background: 'rgba(15, 23, 42, 0.58)',
  color: '#f8fafc',
  padding: '0 14px',
  outline: 'none',
  fontSize: 14,
  fontWeight: 700,
  backdropFilter: 'blur(10px)',
  WebkitBackdropFilter: 'blur(10px)',
};

const modalInputStyle: CSSProperties = {
  width: '100%',
  height: 48,
  borderRadius: 14,
  border: '1px solid rgba(255,255,255,0.08)',
  background: 'rgba(255,255,255,0.04)',
  color: '#f8fafc',
  padding: '0 14px',
  outline: 'none',
  fontSize: 14,
};

const sidebarCardStyle: CSSProperties = {
  borderRadius: 26,
  border: '1px solid rgba(255, 255, 255, 0.28)',
  background: 'rgba(8, 14, 58, 0.28)',
  backdropFilter: 'blur(18px)',
  WebkitBackdropFilter: 'blur(18px)',
  boxShadow: '0 24px 60px rgba(8, 17, 58, 0.28)',
  padding: 18,
};

const floatingMessageCardStyle: CSSProperties = {
  padding: '12px 14px',
  borderRadius: 16,
  background: 'rgba(15,23,42,0.84)',
  color: '#e2e8f0',
  border: '1px solid rgba(255,255,255,0.08)',
  backdropFilter: 'blur(10px)',
  boxShadow: '0 16px 34px rgba(2,6,23,0.28)',
  fontWeight: 700,
};

export default MapPage;