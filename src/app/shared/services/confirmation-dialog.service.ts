import { Injectable, inject } from '@angular/core';
import { ConfirmationService } from 'primeng/api';

/**
 * Wrapper service for PrimeNG ConfirmationService with guaranteed global defaults
 * 
 * This service ensures all confirmation dialogs have consistent global configuration
 * by explicitly merging defaults with user-provided options.
 * 
 * Global defaults applied automatically:
 * - acceptButtonStyleClass: 'p-button-danger' (red accept button)
 * - rejectButtonStyleClass: 'p-button-secondary' (secondary reject button)
 * - acceptIcon: 'pi pi-check' (check icon on accept)
 * - rejectIcon: 'pi pi-times' (X icon on reject)
 * - blockScroll: true (prevent page scrolling during dialog)
 * 
 * Usage:
 * constructor(private confirmationDialogService: ConfirmationDialogService) {}
 * 
 * this.confirmationDialogService.confirm({
 *   message: 'Are you sure?',
 *   header: 'Confirm',
 *   icon: 'pi pi-exclamation-triangle',
 *   accept: () => {
 *     console.log('Accepted');
 *   },
 *   reject: () => {
 *     console.log('Rejected');
 *   }
 * });
 */
@Injectable({
  providedIn: 'root',
})
export class ConfirmationDialogService {
  private confirmationService = inject(ConfirmationService);

  /**
   * Global defaults for all confirmation dialogs
   * These are explicitly merged to ensure they always apply
   */
  private readonly GLOBAL_DEFAULTS = {
    acceptButtonStyleClass: 'p-button-danger',
    rejectButtonStyleClass: 'p-button-secondary',
    acceptIcon: 'pi pi-check',
    rejectIcon: 'pi pi-times',
    blockScroll: true,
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
   *   icon: 'pi pi-exclamation-triangle',
   *   accept: () => {
   *     this.deleteItem();
   *   },
   *   reject: () => {
   *     console.log('Delete cancelled');
   *   }
   * });
   */
  confirm(options: any = {}): void {
    // ✅ Explicitly merge global defaults with provided options
    // User-provided options take precedence over global defaults
    const mergedOptions = {
      ...this.GLOBAL_DEFAULTS,
      ...options,
    };

    this.confirmationService.confirm(mergedOptions);
  }
}
