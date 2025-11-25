import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

export type StatusSeverity = 'primary' | 'secondary' | 'success' | 'info' | 'warn' | 'help' | 'danger' | 'contrast';

export interface StatusMappingConfig {
  /** Override labels for booleans */
  trueLabel?: string;
  falseLabel?: string;
  /** Explicit map for values (matched after normalization unless caseSensitive=true). For booleans, use 'true'/'false' keys. */
  map?: Record<string | number, { label?: string; severity?: StatusSeverity; icon?: string }>;
  /** When true, value keys are matched without normalization (default false) */
  caseSensitive?: boolean;
  /** Default severity when value is unknown */
  defaultSeverity?: StatusSeverity;
  /** Default icon when value is unknown */
  defaultIcon?: string;
  /** Default label fallback; when not provided, uses raw string value */
  defaultLabel?: string;
}

@Component({
  selector: 'app-status-badge',
  templateUrl: './status-badge.component.html',
  styleUrls: ['./status-badge.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class StatusBadgeComponent {
  @Input() value: any;
  @Input() config?: StatusMappingConfig;
  @Input() rounded: boolean = true;
  @Input() size: 'small' | 'normal' | 'large' | undefined = 'small';

  /** Normalize string for robust matching */
  private normalize(val: string): string {
    return (val || '')
      .toString()
      .trim()
      .toLowerCase()
      .replace(/[_-\s]+/g, '');
  }

  /** Check if a string represents a numeric value */
  private isNumericLike(val: string): boolean {
    return /^-?\d+(?:\.\d+)?$/.test((val || '').toString().trim());
  }

  /** Build a list of candidate keys to check in map */
  private buildMapCandidates(val: any, caseSensitive?: boolean): Array<string | number | boolean> {
    const candidates: Array<string | number | boolean> = [];
    if (val === null || val === undefined) return candidates;

    if (typeof val === 'string') {
      const raw = val.trim();
      const normalized = caseSensitive ? raw : this.normalize(raw);
      candidates.push(normalized);
      // Also try common raw variants for convenience
      candidates.push(raw);
      candidates.push(raw.toLowerCase());
    } else if (typeof val === 'number' || typeof val === 'boolean') {
      candidates.push(val);
      candidates.push(String(val));
    }
    return candidates;
  }

  /** Derive label, severity and icon */
  get model(): { label: string; severity: StatusSeverity; icon?: string } {
    const cfg = this.config || {};
    const defaultSeverity: StatusSeverity = cfg.defaultSeverity || 'secondary';
    const defaultIcon = cfg.defaultIcon || 'pi pi-info-circle';

    // Handle null/undefined
    if (this.value === null || this.value === undefined) {
      return { label: cfg.defaultLabel || '—', severity: defaultSeverity, icon: defaultIcon };
    }

    // Direct map match first with multiple candidate keys
    if (cfg.map) {
      const candidates = this.buildMapCandidates(this.value, cfg.caseSensitive);
      for (const key of candidates) {
        const mapped = (cfg.map as any)[key as any];
        if (mapped) {
          return {
            label: mapped.label !== undefined ? mapped.label! : this.toDisplayLabel(this.value),
            severity: mapped.severity || defaultSeverity,
            icon: mapped.icon || defaultIcon,
          };
        }
      }
    }

    // Boolean handling
    if (typeof this.value === 'boolean') {
      return this.value
        ? { label: cfg.trueLabel || 'Active', severity: 'success', icon: 'pi pi-check-circle' }
        : { label: cfg.falseLabel || 'Inactive', severity: 'danger', icon: 'pi pi-times-circle' };
    }

    // Numeric handling (1/0 common)
    if (typeof this.value === 'number') {
      if (this.value === 1) {
        return { label: cfg.trueLabel || 'Active', severity: 'success', icon: 'pi pi-check-circle' };
      }
      if (this.value === 0) {
        return { label: cfg.falseLabel || 'Inactive', severity: 'danger', icon: 'pi pi-times-circle' };
      }
    }

    // Coerce numeric-like string values (e.g., '1', '0')
    if (typeof this.value === 'string' && this.isNumericLike(this.value)) {
      const n = Number(this.value);
      if (n === 1) {
        return { label: cfg.trueLabel || 'Active', severity: 'success', icon: 'pi pi-check-circle' };
      }
      if (n === 0) {
        return { label: cfg.falseLabel || 'Inactive', severity: 'danger', icon: 'pi pi-times-circle' };
      }
    }

    // String categories
    const raw = this.value?.toString() ?? '';
    const v = this.normalize(raw);

    // Success-like keywords
    const successKeywords = [
      'success',
      'approved',
      'active',
      'completed',
      'verified',
      'pass',
      'passed',
      'ok',
      'settled',
      'enable',
      'enabled',
      'kycapproved',
    ];

    // Warning-like keywords (pending states)
    const warnKeywords = [
      'pending',
      'processing',
      'inprogress',
      'submitted',
      'review',
      'reverted',
      'awaiting',
      'queued',
      'initiated',
      'hold',
      'onhold',
      'partial',
      'retry',
    ];

    // Danger-like keywords (negative states)
    const dangerKeywords = [
      'failed',
      'reject',
      'rejected',
      'inactive',
      'blocked',
      'suspended',
      'declined',
      'cancelled',
      'canceled',
      'void',
      'expired',
      'error',
      'false',
      'bounced',
      'kycrejected',
    ];

    // Check if normalized value contains any success keyword
    if (successKeywords.some((keyword) => v.includes(keyword))) {
      return { label: this.toDisplayLabel(raw), severity: 'success', icon: 'pi pi-check-circle' };
    }

    // Check if normalized value contains any warning keyword
    if (warnKeywords.some((keyword) => v.includes(keyword))) {
      // Choose a friendlier icon for certain known states
      const icon =
        v.includes('pending') || v.includes('queued') || v.includes('initiated')
          ? 'pi pi-clock'
          : 'pi pi-exclamation-circle';
      return { label: this.toDisplayLabel(raw), severity: 'warn', icon };
    }

    // Check if normalized value contains any danger keyword
    if (dangerKeywords.some((keyword) => v.includes(keyword))) {
      const icon = v.includes('blocked') || v.includes('suspended') ? 'pi pi-ban' : 'pi pi-times-circle';
      return { label: this.toDisplayLabel(raw), severity: 'danger', icon };
    }

    // Neutral/Info defaults (draft, unknown, etc.)
    const neutralSet = new Set(['draft', 'unknown', 'na', 'n/a', 'notavailable', 'notsubmitted', 'kycnotsubmitted']);
    if (neutralSet.has(v)) {
      return { label: this.toDisplayLabel(raw), severity: 'secondary', icon: 'pi pi-info-circle' };
    }

    // Fallback
    return { label: cfg.defaultLabel || this.toDisplayLabel(raw), severity: defaultSeverity, icon: defaultIcon };
  }

  private toDisplayLabel(val: any): string {
    const s = (val ?? '').toString();
    if (!s) return '—';
    // Convert camelCase/UPPER_UNDERSCORE to Title Case
    return s
      .replace(/[_-]+/g, ' ')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/\w\S*/g, (w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
  }
}
