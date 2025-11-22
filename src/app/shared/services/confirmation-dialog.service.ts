import { Injectable, inject } from '@angular/core';
import { ConfirmationService } from 'primeng/api';

/**
 * Wrapper service for PrimeNG ConfirmationService with guaranteed global defaults
 *
 * This service ensures all confirmation dialogs have consistent global configuration
 * by explicitly merging defaults with user-provided options.
 *
 * Global defaults applied automatically:
 * - acceptButtonProps: Primary severity, small size
 * - rejectButtonProps: Danger severity, outlined variant, small size
 * - icon: 'pi pi-exclamation-triangle' (warning triangle)
 * - defaultFocus: 'reject' (focuses reject button by default)
 *
 * Usage:
 * constructor(private confirmationDialogService: ConfirmationDialogService) {}
 *
 * this.confirmationDialogService.confirm({
 *   message: 'Are you sure?',
 *   header: 'Confirm',
 *   accept: () => {
 *     console.log('Accepted');
 *   }
 * });
 */
@Injectable()
export class ConfirmationDialogService {
  private confirmationService = inject(ConfirmationService);

  /**
   * Global defaults for all confirmation dialogs (PrimeNG v19 API)
   * These are explicitly merged to ensure they always apply
   */
  private readonly GLOBAL_DEFAULTS = {
    icon: 'pi pi-exclamation-triangle',
    defaultFocus: 'reject',
    acceptButtonProps: {
      label: 'Yes',
      severity: 'primary',
      size: 'small',
    },
    rejectButtonProps: {
      label: 'No',
      severity: 'danger',
      outlined: true,
      size: 'small',
    },
  };

  /**
   * Shows a confirmation dialog with global defaults applied
   *
   * @param options - Confirmation dialog options (will be merged with global defaults)
   *
   * @example
   * this.confirmationDialogService.confirm({
   *   message: 'Delete this item?',
   *   header: 'Delete Confirmation',
   *   accept: () => {
   *     this.deleteItem();
   *   }
   * });
   */
  confirm(options: any = {}): void {
    // ✅ Explicitly merge global defaults with provided options
    // Deep merge button props to allow partial overrides
    const mergedOptions = {
      ...this.GLOBAL_DEFAULTS,
      ...options,
      acceptButtonProps: {
        ...this.GLOBAL_DEFAULTS.acceptButtonProps,
        ...(options.acceptButtonProps || {}),
      },
      rejectButtonProps: {
        ...this.GLOBAL_DEFAULTS.rejectButtonProps,
        ...(options.rejectButtonProps || {}),
      },
    };

    this.confirmationService.confirm(mergedOptions);
  }
}
