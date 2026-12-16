import React from 'react';
import { Shield, MapPin } from 'lucide-react';
import { CourtNodeData, getCourtName, getCourtShortName } from '../../data/sudTjData';
import { useLanguage } from '../../context/LanguageContext';

interface CourtNodeProps {
  court: CourtNodeData;
  colorHex: string;
  isHighlighted?: boolean;
  isSelected?: boolean;
  onSelect: (court: CourtNodeData) => void;
  compact?: boolean;
}

export const CourtNode: React.FC<CourtNodeProps> = ({
  court,
  colorHex,
  isHighlighted = false,
  isSelected = false,
  onSelect,
  compact = false,
}) => {
  const { language } = useLanguage();
  const courtName = getCourtName(court, language);
  const shortName = getCourtShortName(court, language);

  return (
    <button
      type="button"
      aria-label={courtName}
      onClick={() => onSelect(court)}
      style={{
        borderColor: isSelected
          ? colorHex
          : isHighlighted
          ? colorHex
          : undefined,
        boxShadow: isSelected
          ? `0 0 20px ${colorHex}35`
          : isHighlighted
          ? `0 0 15px ${colorHex}25`
          : undefined,
      }}
      className={`group relative w-full text-center p-3 surface surface-chip hover:border-theme-borderHover focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold transition-all duration-200 cursor-pointer flex flex-col items-center justify-between select-none ${
        isSelected ? 'ring-1' : ''
      }`}
    >
      <div className="flex items-center justify-center gap-2 w-full">
        <div className="flex items-center justify-center gap-1.5 min-w-0">
          <span
            style={{ backgroundColor: colorHex }}
            className="w-1.5 h-1.5 rounded-full shrink-0 shadow-xs"
          />
          <span className="font-mono text-2xs text-theme-textMuted break-all text-center">
            {court.domain}
          </span>
        </div>

        {court.type === 'military' && (
          <Shield size={12} className="text-theme-gold shrink-0" />
        )}
      </div>

      <div className="mt-1.5 w-full text-center">
        <h5
          className={`w-full text-center font-medium text-theme-text group-hover:text-theme-goldText transition-colors leading-tight break-words ${
            compact ? 'text-xs' : 'text-sm'
          }`}
          title={courtName}
        >
          {shortName}
        </h5>
      </div>

      {!compact && (
        <div className="mt-2 pt-1.5 border-t border-theme-border w-full flex flex-col items-center justify-center gap-1 text-2xs font-mono text-theme-textMuted text-center">
          <span className="flex items-center justify-center gap-1 text-center">
            <MapPin size={10} className="shrink-0" />
            <span className="break-words text-center">{court.addressRu}</span>
          </span>
          <span className="text-theme-gold">SUD.TJ</span>
        </div>
      )}
    </button>
  );
};
