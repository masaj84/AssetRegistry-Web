import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Badge } from '../../components/ui/Badge';
import { AssetQrCard } from '../../components/AssetQrCard';
import { assetsService } from '../../services/assetsService';
import { getErrorMessage } from '../../services/authService';
import { useLanguage } from '../../context/LanguageContext';
import type { Asset, AssetVersionResponse } from '../../types';

const statusVariants: Record<string, 'default' | 'success' | 'warning'> = {
  DRAFT: 'default',
  VERIFIED: 'warning',
  MINTED: 'success',
};

function Row({ label, value }: { label: string; value?: string | number | null }) {
  if (!value && value !== 0) return null;
  return (
    <div className="flex justify-between py-3 border-b border-border/50 last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-right max-w-xs">{value}</span>
    </div>
  );
}

export function AssetDetailPage() {
  const { t } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const [asset, setAsset] = useState<Asset | null>(null);
  const [versions, setVersions] = useState<AssetVersionResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    const assetId = parseInt(id);
    assetsService.getById(assetId)
      .then((a) => {
        setAsset(a);
        return assetsService.getVersions(assetId);
      })
      .then(setVersions)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setIsLoading(false));
  }, [id]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center gap-3 text-muted-foreground">
          <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          {t('common.loading')}
        </div>
      </div>
    );
  }

  if (error || !asset) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">{error || t('common.notFound')}</p>
      </div>
    );
  }

  const meta = asset.metadata;

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          to="/app/assets"
          className="w-10 h-10 border border-border dark:border-border/50 hover:border-foreground dark:hover:border-orange/60 flex items-center justify-center text-muted-foreground hover:text-foreground dark:hover:text-orange transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
            <path d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-light">{meta.name || `Asset #${asset.id}`}</h1>
            <Badge variant={statusVariants[asset.status] ?? 'default'}>{asset.status}</Badge>
            {asset.versionNumber && asset.versionNumber > 0 && (
              <span className="text-xs font-mono px-2 py-0.5 border border-border dark:border-border/50 text-muted-foreground">
                v{asset.versionNumber}
              </span>
            )}
            {asset.isAnchored && (
              <span className="flex items-center gap-1 text-xs text-emerald-500 font-medium">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />
                </svg>
                {t('assets.anchored')}
              </span>
            )}
          </div>
          {meta.brand && (
            <p className="text-muted-foreground mt-0.5">{meta.brand} {meta.model}</p>
          )}
        </div>
        <Link to={`/app/assets/${asset.id}`}>
          <button className="h-9 px-4 border border-border dark:border-border/50 hover:border-foreground dark:hover:border-orange/60 text-sm text-muted-foreground hover:text-foreground dark:hover:text-orange transition-colors">
            {t('common.edit')}
          </button>
        </Link>
      </div>

      {/* QR Card */}
      <AssetQrCard
        recordHash={asset.recordHash || ''}
        assetName={meta.name || `Asset ${asset.id}`}
        assetId={String(asset.id)}
      />

      {/* Basic Info */}
      <div className="border border-border dark:border-border/50">
        <div className="px-6 py-4 border-b border-border dark:border-border/50">
          <h2 className="font-medium">{t('asset.basicInfo')}</h2>
        </div>
        <div className="px-6 py-2">
          <Row label={t('asset.name')} value={meta.name} />
          <Row label={t('asset.type')} value={t(`assetType.${asset.type.toLowerCase()}`) || asset.type} />
          <Row label={t('asset.brand')} value={meta.brand} />
          <Row label={t('asset.model')} value={meta.model} />
          <Row label={t('asset.serialNumber')} value={meta.serialNumber} />
          <Row label={t('asset.description')} value={meta.description} />
        </div>
      </div>

      {/* Purchase Details */}
      <div className="border border-border dark:border-border/50">
        <div className="px-6 py-4 border-b border-border dark:border-border/50">
          <h2 className="font-medium">{t('asset.purchaseDetails')}</h2>
        </div>
        <div className="px-6 py-2">
          <Row label={t('asset.year')} value={meta.year} />
          <Row label={t('asset.purchaseDate')} value={meta.purchaseDate} />
          <Row
            label={t('asset.purchasePrice')}
            value={meta.purchasePrice ? `${meta.purchasePrice} ${meta.purchaseCurrency || ''}` : undefined}
          />
        </div>
      </div>

      {/* Documents */}
      {asset.documents && asset.documents.length > 0 && (
        <div className="border border-border dark:border-border/50">
          <div className="px-6 py-4 border-b border-border dark:border-border/50">
            <h2 className="font-medium">{t('documents.title')}</h2>
          </div>
          <div className="p-6 space-y-3">
            {asset.documents.map((doc) => (
              <div key={doc.id} className="p-3 border border-border dark:border-border/50">
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                    <path d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                  </svg>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{doc.originalFileName}</p>
                    <p className="text-xs text-muted-foreground font-mono mt-1 truncate">
                      {t('documents.hash')}: {doc.fileHash.slice(0, 10)}…{doc.fileHash.slice(-8)}
                    </p>
                  </div>
                  <button
                    onClick={() => assetsService.downloadDocument(doc.id)}
                    className="h-8 px-3 text-xs border border-border dark:border-border/50 hover:border-foreground dark:hover:border-orange/40 text-muted-foreground hover:text-foreground transition-colors flex-shrink-0"
                  >
                    {t('documents.download')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Version History */}
      {versions.length > 0 && (
        <div className="border border-border dark:border-border/50">
          <div className="px-6 py-4 border-b border-border dark:border-border/50">
            <h2 className="font-medium">{t('asset.versionHistory')}</h2>
          </div>
          <div className="divide-y divide-border">
            {versions.map((v) => (
              <div key={v.id} className="px-6 py-4 flex items-start gap-4">
                <span className="text-xs font-mono px-2 py-0.5 border border-border dark:border-border/50 text-muted-foreground flex-shrink-0 mt-0.5">
                  v{v.versionNumber}
                </span>
                <div className="flex-1 min-w-0 space-y-1">
                  <p className="text-sm text-muted-foreground">
                    {v.anchoredAt
                      ? `${t('asset.anchoredOn')}: ${new Date(v.anchoredAt).toLocaleString()}`
                      : `${t('asset.createdAt') || 'Utworzono'}: ${new Date(v.createdAt).toLocaleString()}`}
                  </p>
                  {v.recordHash && (
                    <p className="text-xs font-mono text-muted-foreground break-all">
                      {v.recordHash}
                    </p>
                  )}
                </div>
                <span className={`text-xs flex-shrink-0 ${v.isAnchored ? 'text-emerald-500' : 'text-muted-foreground'}`}>
                  {v.isAnchored ? t('assets.anchored') : '—'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Blockchain Record */}
      <div className={`border p-6 ${asset.isAnchored ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-border dark:border-purple/30 bg-foreground/[0.02] dark:bg-purple/5'}`}>
        <div className="flex items-start gap-4">
          <div className={`w-10 h-10 border flex items-center justify-center flex-shrink-0 ${asset.isAnchored ? 'border-emerald-500/40' : 'border-border dark:border-purple/40'}`}>
            <svg className={`w-5 h-5 ${asset.isAnchored ? 'text-emerald-500' : 'text-muted-foreground'}`} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <p className={`font-medium ${asset.isAnchored ? 'text-emerald-600 dark:text-emerald-400' : 'dark:text-purple-light'}`}>
              {t('asset.blockchainRecord')}
            </p>
            {asset.isAnchored && asset.recordHash ? (
              <div className="mt-2 space-y-1">
                {asset.anchoredAt && (
                  <p className="text-xs text-muted-foreground">
                    {t('asset.anchoredOn')}: <span className="font-medium">{new Date(asset.anchoredAt).toLocaleString()}</span>
                  </p>
                )}
                <p className="text-xs text-muted-foreground font-mono break-all">{asset.recordHash}</p>
                {asset.versionNumber && asset.versionNumber > 1 && (
                  <p className="text-xs text-muted-foreground">
                    {t('asset.versionWillBe').replace('Po zapisaniu asset otrzyma wersję', 'Wersja').replace('After saving, this asset will become version', 'Version')}: <span className="font-medium">v{asset.versionNumber}</span>
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground mt-1">{t('asset.blockchainRecordDesc')}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AssetDetailPage;
