import { useEffect, useMemo, useState, type CSSProperties } from 'react';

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
  images?: string[] | null;
  sourcePlatform: string | null;
  sourceUrl: string | null;
  sourceType?: string | null;
  isTokenized: boolean | null;
  blockchain: string | null;
  tokenSymbol: string | null;
  contractAddress: string | null;
  explorerUrl: string | null;
  verificationStatus: string | null;
  verificationNotes?: string | null;
  aiRiskScore: number | null;
  aiSummary?: string | null;
  warnings?: string[] | null;
  attributes: Record<string, any> | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  lastSourceCheckedAt?: string | null;
};

function formatPrice(value: string | number | null, currency: string | null) {
  if (value === null || value === undefined || value === '') {
    return '-';
  }

  const numericValue = Number(value);

  if (!Number.isNaN(numericValue)) {
    return numericValue.toLocaleString('tr-TR') + ' ' + (currency ?? '');
  }

  return String(value) + ' ' + (currency ?? '');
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

function subCategoryLabel(value: string | null) {
  if (!value) {
    return '-';
  }

  return value
    .split('_')
    .map(function (part) {
      return part.charAt(0).toUpperCase() + part.slice(1);
    })
    .join(' ');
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

function riskLabel(score: number | null) {
  if (score === null || score === undefined) {
    return 'Belirsiz';
  }
  if (score <= 30) {
    return 'Düşük Risk';
  }
  if (score <= 70) {
    return 'Orta Risk';
  }
  return 'Yüksek Risk';
}

function formatDate(value?: string | null) {
  if (!value) {
    return '-';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '-';
  }

  return date.toLocaleString('tr-TR');
}

function getListingNo(item: ListingItem) {
  return (
    item.listingNo ??
    (item.attributes?.listingNo
      ? String(item.attributes.listingNo)
      : 'RWA-' + item.id.slice(0, 8).toUpperCase())
  );
}

function isValidHttpUrl(value: string | null | undefined) {
  if (!value) {
    return false;
  }

  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function featureValue(value: unknown) {
  if (value === null || value === undefined || value === '') {
    return '-';
  }

  if (typeof value === 'boolean') {
    return value ? 'Evet' : 'Hayır';
  }

  return String(value);
}

function buildGalleryImages(listing: ListingItem | null): string[] {
  if (!listing) {
    return [];
  }

  const result: string[] = [];

  if (listing.coverImage && String(listing.coverImage).trim() !== '') {
    result.push(String(listing.coverImage).trim());
  }

  if (Array.isArray(listing.images)) {
    listing.images.forEach(function (img) {
      if (typeof img === 'string') {
        const clean = img.trim();
        if (clean !== '' && !result.includes(clean)) {
          result.push(clean);
        }
      }
    });
  }

  if (result.length === 0) {
    result.push('https://via.placeholder.com/1200x700/0f172a/e2e8f0?text=TapuToken+Listing');
  }

  return result;
}

export default function ListingDetailPage(props: { listingId: string }) {
  const listingId = props.listingId;

  const [listing, setListing] = useState<ListingItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorText, setErrorText] = useState('');
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [detailUser, setDetailUser] = useState<any>(null);
  const [showDetailLogin, setShowDetailLogin] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  useEffect(
    function () {
      async function loadListingDetail() {
        try {
          setLoading(true);
          setErrorText('');

          const response = await fetch('http://localhost:3000/listings/' + listingId);

          if (response.status === 404) {
            throw new Error('İlan bulunamadı.');
          }

          if (!response.ok) {
            throw new Error('İlan detayı alınamadı.');
          }

          const data = (await response.json()) as ListingItem;
          setListing(data);
        } catch (error) {
          console.error(error);

          if (error instanceof Error) {
            setErrorText(error.message);
          } else {
            setErrorText('İlan detayı yüklenemedi.');
          }
        } finally {
          setLoading(false);
        }
      }

      void loadListingDetail();
    },
    [listingId],
  );

  const normalizedWarnings = useMemo(
    function () {
      if (!listing?.warnings || !Array.isArray(listing.warnings)) {
        return [];
      }

      return listing.warnings.filter(function (item) {
        return typeof item === 'string' && item.trim() !== '';
      });
    },
    [listing],
  );

  const normalizedAttributes = useMemo(
    function () {
      if (!listing?.attributes) {
        return [];
      }

      return Object.entries(listing.attributes);
    },
    [listing],
  );

  const galleryImages = useMemo(
    function () {
      return buildGalleryImages(listing);
    },
    [listing],
  );

  useEffect(
    function () {
      setSelectedImageIndex(0);
    },
    [listing?.id],
  );

  if (loading) {
    return (
      <div style={detailLoadingPageStyle}>
        <div style={detailLoadingCardStyle}>İlan detayı yükleniyor...</div>
      </div>
    );
  }

  if (errorText) {
    return (
      <div style={detailLoadingPageStyle}>
        <div style={{ ...detailLoadingCardStyle, color: '#f87171' }}>{errorText}</div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div style={detailLoadingPageStyle}>
        <div style={detailLoadingCardStyle}>İlan bulunamadı.</div>
      </div>
    );
  }

  const listingNo = getListingNo(listing);
  const heroImage = galleryImages[selectedImageIndex] ?? galleryImages[0];

  const verificationColor =
    listing.verificationStatus === 'verified'
      ? '#065f46'
      : listing.verificationStatus === 'pending'
        ? '#92400e'
        : '#6b7280';

  const verificationBg =
    listing.verificationStatus === 'verified'
      ? '#d1fae5'
      : listing.verificationStatus === 'pending'
        ? '#fef3c7'
        : '#e5e7eb';

  const trustPercent = Math.max(0, Math.min(100, 100 - (listing.aiRiskScore ?? 0)));

  return (
    <div
      style={{
        minHeight: '100vh',
        background:
          'radial-gradient(circle at top left, rgba(30,41,59,0.55), transparent 35%), linear-gradient(180deg, #020617 0%, #0f172a 100%)',
        fontFamily: 'Inter, Arial, sans-serif',
        color: '#e2e8f0',
      }}
    >
      <div style={{ maxWidth: 1360, margin: '0 auto', padding: 24 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
            marginBottom: 18,
          }}
        >
          <button
            onClick={function () {
              window.location.href = '/';
            }}
            style={darkGhostButtonStyle}
          >
            ← Haritaya Dön
          </button>

          <div style={{ fontSize: 13, color: '#94a3b8', fontWeight: 700 }}>
            İlan No: {listingNo}
          </div>
        </div>

        <div
          style={{
            background: 'rgba(15, 23, 42, 0.75)',
            borderRadius: 24,
            overflow: 'hidden',
            boxShadow: '0 24px 60px rgba(2,6,23,0.45)',
            border: '1px solid rgba(255,255,255,0.08)',
            marginBottom: 20,
            backdropFilter: 'blur(12px)',
          }}
        >
          <div style={{ width: '100%', height: 440, background: '#1e293b' }}>
            <img
              src={heroImage}
              alt={listing.title ?? 'İlan'}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          </div>

          {galleryImages.length > 1 && (
            <div
              style={{
                display: 'flex',
                gap: 12,
                padding: '14px 16px 0 16px',
                overflowX: 'auto',
                background: 'rgba(2,6,23,0.22)',
              }}
            >
              {galleryImages.map(function (img, index) {
                const isActive = index === selectedImageIndex;

                return (
                  <button
                    key={img + '-' + String(index)}
                    type="button"
                    onClick={function () {
                      setSelectedImageIndex(index);
                    }}
                    style={{
                      ...thumbnailButtonStyle,
                      border: isActive
                        ? '2px solid #38bdf8'
                        : '1px solid rgba(255,255,255,0.08)',
                      boxShadow: isActive ? '0 0 0 2px rgba(56,189,248,0.18)' : 'none',
                    }}
                  >
                    <img
                      src={img}
                      alt={(listing.title ?? 'İlan') + ' ' + String(index + 1)}
                      style={thumbnailImageStyle}
                    />
                  </button>
                );
              })}
            </div>
          )}

          <div style={{ padding: 24 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: 20,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ flex: 1, minWidth: 320 }}>
                <h1
                  style={{
                    margin: 0,
                    fontSize: 36,
                    lineHeight: 1.12,
                    color: '#f8fafc',
                  }}
                >
                  {listing.title ?? 'İlan Detayı'}
                </h1>

                <div style={{ marginTop: 10, color: '#94a3b8', fontSize: 16 }}>
                  {listing.country ?? '-'} / {listing.city ?? '-'} / {listing.district ?? '-'} /{' '}
                  {listing.neighborhood ?? '-'}
                </div>

                <div
                  style={{
                    marginTop: 14,
                    display: 'flex',
                    gap: 10,
                    flexWrap: 'wrap',
                  }}
                >
                  <span style={detailBadgeBlue}>{categoryLabel(listing.category)}</span>
                  <span style={detailBadgeGray}>{purposeLabel(listing.listingPurpose)}</span>
                  <span style={detailBadgeGray}>{subCategoryLabel(listing.subCategory)}</span>
                  <span
                    style={{
                      padding: '8px 12px',
                      borderRadius: 999,
                      background: verificationBg,
                      color: verificationColor,
                      fontWeight: 700,
                      fontSize: 13,
                    }}
                  >
                    Doğrulama: {listing.verificationStatus ?? 'none'}
                  </span>
                </div>
              </div>

              <div
                style={{
                  minWidth: 300,
                  background: 'rgba(255,255,255,0.04)',
                  borderRadius: 18,
                  padding: 20,
                  border: '1px solid rgba(255,255,255,0.08)',
                }}
              >
                <div style={{ fontSize: 14, color: '#94a3b8', marginBottom: 8 }}>Fiyat</div>

                <div
                  style={{
                    fontSize: 34,
                    fontWeight: 900,
                    color: '#f8fafc',
                    marginBottom: 18,
                  }}
                >
                  {formatPrice(listing.price, listing.currency)}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!detailUser) {
                      setAuthMode('login');
setShowDetailLogin(true);
                      return;
                    }

                    alert('İletişim başlatıldı');
                  }}
                  style={primaryButtonStyle}
                >
                  İletişime Geç
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!detailUser) {
                      setAuthMode('login');
setShowDetailLogin(true);
                      return;
                    }

                    alert('Favorilere eklendi');
                  }}
                  style={{ ...darkGhostButtonStyle, width: '100%', marginTop: 10 }}
                >
                  Favorilere Ekle
                </button>
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '2fr 1fr',
            gap: 20,
            alignItems: 'start',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={detailSectionCardStyle}>
              <h2 style={detailSectionTitleStyle}>Açıklama</h2>
              <div style={{ color: '#cbd5e1', lineHeight: 1.8, fontSize: 15 }}>
                {listing.description && listing.description.trim() !== ''
                  ? listing.description
                  : 'Açıklama bulunmuyor.'}
              </div>
            </div>

            <div style={detailSectionCardStyle}>
              <h2 style={detailSectionTitleStyle}>Temel Bilgiler</h2>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: 14,
                }}
              >
                <div style={detailFeatureBoxStyle}>
                  <div style={detailFeatureLabelStyle}>Kategori</div>
                  <div style={detailFeatureValueStyle}>{categoryLabel(listing.category)}</div>
                </div>

                <div style={detailFeatureBoxStyle}>
                  <div style={detailFeatureLabelStyle}>İşlem Türü</div>
                  <div style={detailFeatureValueStyle}>{purposeLabel(listing.listingPurpose)}</div>
                </div>

                <div style={detailFeatureBoxStyle}>
                  <div style={detailFeatureLabelStyle}>Alt Kategori</div>
                  <div style={detailFeatureValueStyle}>{subCategoryLabel(listing.subCategory)}</div>
                </div>

                <div style={detailFeatureBoxStyle}>
                  <div style={detailFeatureLabelStyle}>Durum</div>
                  <div style={detailFeatureValueStyle}>{featureValue(listing.status)}</div>
                </div>

                <div style={detailFeatureBoxStyle}>
                  <div style={detailFeatureLabelStyle}>Tokenize</div>
                  <div style={detailFeatureValueStyle}>
                    {listing.isTokenized ? 'Evet' : 'Hayır'}
                  </div>
                </div>

                <div style={detailFeatureBoxStyle}>
                  <div style={detailFeatureLabelStyle}>AI Risk Skoru</div>
                  <div style={{ ...detailFeatureValueStyle, color: riskColor(listing.aiRiskScore) }}>
                    {listing.aiRiskScore ?? '-'} ({riskLabel(listing.aiRiskScore)})
                  </div>
                </div>
              </div>
            </div>

            <div style={detailSectionCardStyle}>
              <h2 style={detailSectionTitleStyle}>AI Analizi</h2>

              <div
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  borderRadius: 14,
                  padding: 16,
                  border: '1px solid rgba(255,255,255,0.06)',
                  marginBottom: 16,
                }}
              >
                <div style={{ fontSize: 13, color: '#94a3b8', marginBottom: 8 }}>AI Özeti</div>
                <div style={{ color: '#e2e8f0', lineHeight: 1.8 }}>
                  {listing.aiSummary && listing.aiSummary.trim() !== ''
                    ? listing.aiSummary
                    : 'Henüz AI özeti oluşturulmadı.'}
                </div>
              </div>

              <div>
                <div style={{ fontSize: 13, color: '#94a3b8', marginBottom: 8 }}>AI Uyarıları</div>
                {normalizedWarnings.length > 0 ? (
                  <div style={{ display: 'grid', gap: 10 }}>
                    {normalizedWarnings.map(function (warning, index) {
                      return (
                        <div
                          key={warning + '-' + String(index)}
                          style={{
                            borderRadius: 12,
                            padding: '12px 14px',
                            background: 'rgba(245,158,11,0.12)',
                            border: '1px solid rgba(245,158,11,0.2)',
                            color: '#fde68a',
                            lineHeight: 1.6,
                          }}
                        >
                          {warning}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div style={{ color: '#cbd5e1' }}>Uyarı bulunmuyor.</div>
                )}
              </div>
            </div>

            <div style={detailSectionCardStyle}>
              <h2 style={detailSectionTitleStyle}>Ek Özellikler</h2>

              {normalizedAttributes.length > 0 ? (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: 14,
                  }}
                >
                {normalizedAttributes.map(function (entry) {
                    const key = entry[0];
                    const value = entry[1];

                    return (
                      <div key={key} style={detailFeatureBoxStyle}>
                        <div style={detailFeatureLabelStyle}>{key}</div>
                        <div style={detailFeatureValueStyle}>{featureValue(value)}</div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div style={{ color: '#cbd5e1' }}>Ek özellik bulunmuyor.</div>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={detailSectionCardStyle}>
              <h2 style={detailSectionTitleStyle}>Konum Bilgileri</h2>

              <div style={{ display: 'grid', gap: 12, color: '#cbd5e1' }}>
                <div>
                  <strong>Ülke:</strong> {listing.country ?? '-'}
                </div>
                <div>
                  <strong>Şehir:</strong> {listing.city ?? '-'}
                </div>
                <div>
                  <strong>İlçe:</strong> {listing.district ?? '-'}
                </div>
                <div>
                  <strong>Mahalle:</strong> {listing.neighborhood ?? '-'}
                </div>
                <div>
                  <strong>Enlem:</strong> {featureValue(listing.lat)}
                </div>
                <div>
                  <strong>Boylam:</strong> {featureValue(listing.lng)}
                </div>
              </div>
            </div>

            <div style={detailSectionCardStyle}>
              <h2 style={detailSectionTitleStyle}>Kaynak ve Zincir</h2>

              <div style={{ display: 'grid', gap: 12, color: '#cbd5e1' }}>
                <div>
                  <strong>Kaynak Platform:</strong> {featureValue(listing.sourcePlatform)}
                </div>
                <div>
                  <strong>Kaynak Tipi:</strong> {featureValue(listing.sourceType)}
                </div>
                <div>
                  <strong>Kaynak URL:</strong>{' '}
                  {isValidHttpUrl(listing.sourceUrl) ? (
                    <a
                      href={listing.sourceUrl as string}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={detailLinkStyle}
                    >
                      Kaynağa Git
                    </a>
                  ) : (
                    '-'
                  )}
                </div>
                <div>
                  <strong>Blockchain:</strong> {featureValue(listing.blockchain)}
                </div>
                <div>
                  <strong>Token Sembolü:</strong> {featureValue(listing.tokenSymbol)}
                </div>
                <div>
                  <strong>Contract Address:</strong> {featureValue(listing.contractAddress)}
                </div>
                <div>
                  <strong>Explorer URL:</strong>{' '}
                  {isValidHttpUrl(listing.explorerUrl) ? (
                    <a
                      href={listing.explorerUrl as string}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={detailLinkStyle}
                    >
                      Explorer Aç
                    </a>
                  ) : (
                    '-'
                  )}
                </div>
              </div>
            </div>

            <div style={detailSectionCardStyle}>
              <h2 style={detailSectionTitleStyle}>Doğrulama ve Güven</h2>

              <div
                style={{
                  width: '100%',
                  height: 12,
                  background: 'rgba(255,255,255,0.08)',
                  borderRadius: 999,
                  overflow: 'hidden',
                  marginBottom: 10,
                }}
              >
                <div
                  style={{
                    width: String(trustPercent) + '%',
                    height: '100%',
                    background:
                      (listing.aiRiskScore ?? 0) <= 30
                        ? '#16a34a'
                        : (listing.aiRiskScore ?? 0) <= 70
                          ? '#d97706'
                          : '#dc2626',
                  }}
                />
              </div>

              <div style={{ color: '#cbd5e1', lineHeight: 1.7, marginBottom: 14 }}>
                Bu skor; doğrulama seviyesi, kaynak güveni ve AI analizine göre hesaplanan özet
                göstergedir.
              </div>

              <div style={{ display: 'grid', gap: 10, color: '#cbd5e1' }}>
                <div>
                  <strong>Doğrulama Durumu:</strong> {featureValue(listing.verificationStatus)}
                </div>
                <div>
                  <strong>Doğrulama Notu:</strong> {featureValue(listing.verificationNotes)}
                </div>
              </div>
            </div>

            <div style={detailSectionCardStyle}>
              <h2 style={detailSectionTitleStyle}>Kayıt Bilgileri</h2>

              <div style={{ display: 'grid', gap: 12, color: '#cbd5e1' }}>
                <div>
                  <strong>Oluşturulma:</strong> {formatDate(listing.createdAt)}
                </div>
                <div>
                  <strong>Güncellenme:</strong> {formatDate(listing.updatedAt)}
                </div>
                <div>
                  <strong>Son Kaynak Kontrolü:</strong> {formatDate(listing.lastSourceCheckedAt)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showDetailLogin && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.66)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: 20,
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: 380,
              borderRadius: 20,
              background: 'linear-gradient(180deg, #0f172a 0%, #111827 100%)',
              border: '1px solid rgba(255,255,255,0.08)',
              boxShadow: '0 24px 60px rgba(2,6,23,0.45)',
              padding: 22,
            }}
          >

{authMode === 'register' && (
  <input
    type="text"
    placeholder="Ad Soyad"
    style={{
      width: '100%',
      height: 46,
      marginBottom: 10,
      padding: '0 14px',
      borderRadius: 12,
      border: '1px solid rgba(255,255,255,0.08)',
      background: 'rgba(255,255,255,0.04)',
      color: '#f8fafc',
      outline: 'none',
    }}
  />
)}

            <div
  style={{
    fontSize: 22,
    fontWeight: 900,
    color: '#f8fafc',
    marginBottom: 8,
  }}
>
  {authMode === 'login' ? 'Giriş Yap' : 'Üye Ol'}
</div>

            <div
  style={{
    color: '#94a3b8',
    fontSize: 13,
    marginBottom: 16,
    lineHeight: 1.6,
  }}
>
  {authMode === 'login'
    ? 'Favorilere eklemek ve ilan sahibiyle iletişime geçmek için giriş yapmalısın.'
    : 'Yeni hesap oluşturarak favorilere ekleyebilir ve ilan sahibiyle iletişime geçebilirsin.'}
</div>

            <input
              type="email"
              placeholder="E-posta"
              style={{
                width: '100%',
                height: 46,
                marginBottom: 10,
                padding: '0 14px',
                borderRadius: 12,
                border: '1px solid rgba(255,255,255,0.08)',
                background: 'rgba(255,255,255,0.04)',
                color: '#f8fafc',
                outline: 'none',
              }}
            />

            <input
              type="password"
              placeholder="Şifre"
              style={{
                width: '100%',
                height: 46,
                marginBottom: 14,
                padding: '0 14px',
                borderRadius: 12,
                border: '1px solid rgba(255,255,255,0.08)',
                background: 'rgba(255,255,255,0.04)',
                color: '#f8fafc',
                outline: 'none',
              }}
            />

            <button
  type="button"
  onClick={() => {
    setDetailUser({ name: 'Demo Kullanıcı' });
    setShowDetailLogin(false);
    setAuthMode('login');
  }}
  style={{
    width: '100%',
    height: 46,
    border: 'none',
    borderRadius: 14,
    background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
    color: '#fff',
    fontWeight: 800,
    cursor: 'pointer',
    boxShadow: '0 16px 32px rgba(37,99,235,0.28)',
  }}
>
  {authMode === 'login' ? 'Giriş Yap' : 'Üye Ol'}
</button>

<button
  type="button"
  onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
  style={{
    width: '100%',
    height: 42,
    marginTop: 8,
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 12,
    background: 'rgba(255,255,255,0.04)',
    color: '#60a5fa',
    fontWeight: 700,
    cursor: 'pointer',
  }}
>
  {authMode === 'login' ? 'Hesabın yok mu? Üye Ol' : 'Zaten hesabın var mı? Giriş Yap'}
</button>

            <button
  type="button"
  onClick={() => {
    setShowDetailLogin(false);
    setAuthMode('login');
  }}
  style={{
    width: '100%',
    height: 42,
    marginTop: 8,
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 12,
    background: 'rgba(255,255,255,0.04)',
    color: '#cbd5e1',
    fontWeight: 700,
    cursor: 'pointer',
  }}
>
  İptal
</button>
          </div>
        </div>
      )}
    </div>
  );
}

const primaryButtonStyle: CSSProperties = {
  height: 46,
  width: '100%',
  padding: '0 16px',
  border: 'none',
  borderRadius: 14,
  background: 'linear-gradient(135deg, #0ea5e9 0%, #1e3a8a 100%)',
  color: '#fff',
  fontWeight: 800,
  cursor: 'pointer',
  boxShadow: '0 16px 32px rgba(37,99,235,0.24)',
};

const darkGhostButtonStyle: CSSProperties = {
  height: 46,
  padding: '0 16px',
  borderRadius: 14,
  border: '1px solid rgba(255,255,255,0.08)',
  background: 'rgba(255,255,255,0.04)',
  color: '#f8fafc',
  fontWeight: 800,
  cursor: 'pointer',
  backdropFilter: 'blur(8px)',
};

const detailLoadingPageStyle: CSSProperties = {
  minHeight: '100vh',
  display: 'grid',
  placeItems: 'center',
  fontFamily: 'Inter, Arial, sans-serif',
  background:
    'radial-gradient(circle at top left, rgba(30,41,59,0.55), transparent 35%), linear-gradient(180deg, #020617 0%, #0f172a 100%)',
};

const detailLoadingCardStyle: CSSProperties = {
  background: 'rgba(15, 23, 42, 0.75)',
  padding: 24,
  borderRadius: 18,
  boxShadow: '0 18px 50px rgba(2,6,23,0.4)',
  fontWeight: 800,
  color: '#f8fafc',
  border: '1px solid rgba(255,255,255,0.08)',
};

const detailSectionCardStyle: CSSProperties = {
  background: 'rgba(15, 23, 42, 0.75)',
  borderRadius: 18,
  padding: 24,
  boxShadow: '0 14px 40px rgba(2,6,23,0.26)',
  border: '1px solid rgba(255,255,255,0.08)',
};

const detailSectionTitleStyle: CSSProperties = {
  marginTop: 0,
  marginBottom: 16,
  fontSize: 22,
  color: '#f8fafc',
};

const detailFeatureBoxStyle: CSSProperties = {
  background: 'rgba(255,255,255,0.04)',
  borderRadius: 14,
  padding: 14,
  border: '1px solid rgba(255,255,255,0.06)',
};

const detailFeatureLabelStyle: CSSProperties = {
  color: '#94a3b8',
  fontSize: 13,
};

const detailFeatureValueStyle: CSSProperties = {
  marginTop: 6,
  fontWeight: 700,
  color: '#f8fafc',
};

const detailBadgeBlue: CSSProperties = {
  padding: '8px 12px',
  borderRadius: 999,
  background: '#dbeafe',
  color: '#1d4ed8',
  fontWeight: 700,
  fontSize: 13,
};

const detailBadgeGray: CSSProperties = {
  padding: '8px 12px',
  borderRadius: 999,
  background: '#e5e7eb',
  color: '#111827',
  fontWeight: 700,
  fontSize: 13,
};

const detailLinkStyle: CSSProperties = {
  color: '#60a5fa',
  textDecoration: 'none',
  fontWeight: 700,
};

const thumbnailButtonStyle: CSSProperties = {
  width: 96,
  minWidth: 96,
  height: 72,
  padding: 0,
  overflow: 'hidden',
  borderRadius: 12,
  background: '#0f172a',
  cursor: 'pointer',
  flexShrink: 0,
};

const thumbnailImageStyle: CSSProperties = {
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  display: 'block',
};