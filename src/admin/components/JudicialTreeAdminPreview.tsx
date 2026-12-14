import React from 'react';
import { REGIONAL_CLUSTERS } from '../../data/sudTjData';
import { Landmark, Shield, Sparkles } from 'lucide-react';
import { previewThemeVars } from '../../theme/previewVars';

interface JudicialTreeAdminPreviewProps {
  courtName?: string;
  regionId?: string;
  courtType?: string;
}

export const JudicialTreeAdminPreview: React.FC<JudicialTreeAdminPreviewProps> = ({
  courtName = 'Новый суд',
  regionId = 'dushanbe_rrp',
  courtType = 'district',
}) => {
  return (
    <div
      style={previewThemeVars('dark')}
      className="w-full rounded-xl border border-theme-border bg-theme-bg p-4 text-left text-theme-text shadow-inner"
    >
      <div className="flex items-center justify-between pb-2 mb-3 border-b border-theme-border">
        <div className="flex items-center gap-2 text-theme-gold">
          <Sparkles size={14} />
          <span className="font-mono text-2xs font-bold uppercase tracking-wider">
            Интерактивное превью в судебном дереве
          </span>
        </div>
        <span className="font-mono text-2xs text-theme-textMuted uppercase">
          LIVE MAP REF
        </span>
      </div>

      {/* Supreme Court Top Axis */}
      <div className="w-full flex justify-center mb-3">
        <div className="px-3 py-1 rounded-lg border border-theme-gold/40 bg-theme-gold/10 text-theme-goldText font-serif text-2xs font-bold flex items-center gap-1.5 shadow-sm">
          <Landmark size={12} />
          СУДИ ОЛИИ ҶТ
        </div>
      </div>

      {/* 4 Regional Mini Columns */}
      <div className="grid grid-cols-4 gap-2">
        {REGIONAL_CLUSTERS.map((cluster) => {
          const isSelectedRegion = cluster.id === regionId;
          return (
            <div
              key={cluster.id}
              className={`
                rounded-lg p-2 flex flex-col items-center text-center transition-all duration-200 border
                ${
                  isSelectedRegion
                    ? 'border-theme-gold bg-theme-surface shadow-md shadow-theme-gold/10'
                    : 'border-theme-border bg-theme-surface/60 opacity-50'
                }
              `}
            >
              {/* Region Pill */}
              <span
                className="font-mono text-2xs font-bold truncate max-w-full block"
                style={{ color: cluster.colorHex }}
              >
                {cluster.shortNameRu}
              </span>

              {/* Regional Court */}
              <div
                className={`
                  w-full mt-1.5 py-1 px-1 rounded text-2xs font-medium truncate border
                  ${
                    isSelectedRegion && courtType === 'regional'
                      ? 'border-white bg-theme-gold text-theme-bg font-bold animate-pulse'
                      : 'border-theme-border bg-theme-surface text-theme-textSec'
                  }
                `}
              >
                {isSelectedRegion && courtType === 'regional' ? courtName : 'Облсуд'}
              </div>

              {/* District Node Preview */}
              <div
                className={`
                  w-full mt-1 py-1 px-1 rounded text-2xs truncate border
                  ${
                    isSelectedRegion && courtType !== 'regional' && courtType !== 'military'
                      ? 'border-white bg-theme-gold text-theme-bg font-bold animate-pulse'
                      : 'border-theme-border bg-theme-surface/60 text-theme-textMuted'
                  }
                `}
              >
                {isSelectedRegion && courtType !== 'regional' && courtType !== 'military'
                  ? courtName
                  : 'Гор/Райсуды'}
              </div>

              {/* Military Node */}
              <div
                className={`
                  w-full mt-1 py-0.5 px-1 rounded text-[7px] flex items-center justify-center gap-1 border
                  ${
                    isSelectedRegion && courtType === 'military'
                      ? 'border-white bg-theme-gold text-theme-bg font-bold animate-pulse'
                      : 'border-theme-border bg-theme-surface/60 text-theme-textMuted'
                  }
                `}
              >
                <Shield size={8} />
                Гарнизон
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
