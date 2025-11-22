import { Injectable, inject } from '@angular/core';
import { DialogService, DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';

/**
 * Wrapper service for PrimeNG DynamicDialog with guaranteed global defaults
 * 
 * This service ensures all dynamic dialogs have consistent global configuration
 * by explicitly merging defaults with user-provided options.
 * 
 * Global defaults applied automatically:
 * - closable: true (X close button)
 * - dismissableMask: true (close by clicking outside)
 * - modal: true (block interaction outside)
 * - maximizable: true (maximize/minimize button)
 * - breakpoints: { '960px': '75vw', '640px': '90vw' } (responsive)
 * - styleClass: 'custom-dynamic-dialog' (custom styling)
 * - appendTo: 'body' (ensures dialog is appended to body)
 * 
 * Usage:
 * constructor(private dynamicDialogService: DynamicDialogService) {}
 * 
 * this.ref = this.dynamicDialogService.open(MyComponent, {
 *   data: { ... },
 *   header: 'Title',
 *   width: '60%'  // Override defaults as needed
 * });
 */
@Injectable({
  providedIn: 'root',
})
export class DynamicDialogService {
  private dialogService = inject(DialogService);

  /**
   * Global defaults for all dynamic dialogs
   * These are explicitly merged to ensure they always apply
   */
  private readonly GLOBAL_DEFAULTS: Partial<DynamicDialogConfig> = {
    closable: true,
    dismissableMask: true,
    modal: true,
    maximizable: true,
    appendTo: 'body',
    breakpoints: { '960px': '75vw', '640px': '90vw' },
    width: '50%',
    styleClass: 'custom-dynamic-dialog',
  };

  /**
   * Opens a dynamic dialog with global defaults applied
   * 
   * @param component - The component to display in the dialog
   * @param options - Dialog options (will be merged with global defaults)
   * @returns DynamicDialogRef reference to the dialog
   * 
   * @example
   * this.ref = this.dynamicDialogService.open(RemarksDetailsComponent, {
   *   data: { remarks: content },
   *   header: 'Remarks',
   *   width: '60%'
   * });
   */
  open<T = any>(component: any, options: Partial<DynamicDialogConfig> = {}): DynamicDialogRef<T> {
    // ✅ Explicitly merge global defaults with provided options
    // User-provided options take precedence over global defaults
    const mergedOptions: DynamicDialogConfig = {
      ...this.GLOBAL_DEFAULTS,
      ...options,
    } as DynamicDialogConfig;

    return this.dialogService.open(component, mergedOptions);
  }
}


