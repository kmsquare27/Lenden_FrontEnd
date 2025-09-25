import { Directive, ElementRef, Input, Renderer2, AfterViewInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { ClipboardService } from 'ngx-clipboard';
import { Subject, timer } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Directive({
  selector: '[appTruncateCopy]'
})
export class TruncateCopyDirective implements AfterViewInit, OnDestroy {
  @Input('appTruncateCopy') text!: string;
  @Input() truncateLength: number = 20;

  private destroy$ = new Subject<void>();
  private textSpan: HTMLSpanElement;
  private copyIcon: HTMLElement;
  private successIcon: HTMLElement;
  private iconWrapper: HTMLElement;
  private isCopied = false;

  constructor(
    private el: ElementRef<HTMLElement>,
    private renderer: Renderer2,
    private clipboard: ClipboardService,
    private cdr: ChangeDetectorRef
  ) {
    // Pre-create elements
    this.textSpan = this.renderer.createElement('span');
    this.copyIcon = this.renderer.createElement('i');
    this.successIcon = this.renderer.createElement('i');

    // Create wrapper for icons
    this.iconWrapper = this.renderer.createElement('span');
    this.renderer.setStyle(this.iconWrapper, 'display', 'inline-block');
    this.renderer.setStyle(this.iconWrapper, 'position', 'relative');
    this.renderer.setStyle(this.iconWrapper, 'width', '20px');
    this.renderer.setStyle(this.iconWrapper, 'height', '1em');
    this.renderer.setStyle(this.iconWrapper, 'margin-left', '8px');
    this.renderer.setStyle(this.iconWrapper, 'vertical-align', 'middle');

    // Setup copy icon
    this.renderer.addClass(this.copyIcon, 'pi');
    this.renderer.addClass(this.copyIcon, 'pi-copy');
    this.renderer.setStyle(this.copyIcon, 'cursor', 'pointer');
    this.renderer.setStyle(this.copyIcon, 'font-size', '0.9rem');
    this.renderer.setStyle(this.copyIcon, 'color', '#007ad9');
    this.renderer.setStyle(this.copyIcon, 'transition', 'all 0.15s ease-out');
    this.renderer.setStyle(this.copyIcon, 'position', 'absolute');
    this.renderer.setStyle(this.copyIcon, 'left', '0');
    this.renderer.setStyle(this.copyIcon, 'top', '0');
    this.renderer.setStyle(this.copyIcon, 'z-index', '1');
    this.renderer.setStyle(this.copyIcon, 'pointer-events', 'auto');
    this.renderer.setAttribute(this.copyIcon, 'aria-label', 'Copy to clipboard');
    this.renderer.setAttribute(this.copyIcon, 'role', 'button');

    // Setup success icon
    this.renderer.addClass(this.successIcon, 'pi');
    this.renderer.addClass(this.successIcon, 'pi-check-circle');
    this.renderer.setStyle(this.successIcon, 'font-size', '0.9rem');
    this.renderer.setStyle(this.successIcon, 'color', '#4caf50');
    this.renderer.setStyle(this.successIcon, 'transition', 'all 0.15s ease-out');
    this.renderer.setStyle(this.successIcon, 'position', 'absolute');
    this.renderer.setStyle(this.successIcon, 'left', '0');
    this.renderer.setStyle(this.successIcon, 'top', '0');
    this.renderer.setStyle(this.successIcon, 'z-index', '0');
    this.renderer.setStyle(this.successIcon, 'pointer-events', 'none');
    this.renderer.setStyle(this.successIcon, 'opacity', '0');

    // Add icons to wrapper
    this.renderer.appendChild(this.iconWrapper, this.copyIcon);
    this.renderer.appendChild(this.iconWrapper, this.successIcon);

    // Handle copy icon hover and click effects
    this.renderer.listen(this.copyIcon, 'mouseenter', () => {
      this.renderer.setStyle(this.copyIcon, 'transform', 'scale(1.1)');
    });
    this.renderer.listen(this.copyIcon, 'mouseleave', () => {
      if (!this.isCopied) {
        this.renderer.setStyle(this.copyIcon, 'transform', 'scale(1)');
      }
    });
    this.renderer.listen(this.copyIcon, 'click', () => this.handleCopy());
  }

  ngAfterViewInit(): void {
    if (!this.text) {
      const container = this.renderer.createElement('span');
      this.renderer.setStyle(container, 'display', 'inline-flex');
      this.renderer.setStyle(container, 'align-items', 'center');
      this.renderer.appendChild(this.el.nativeElement, container);

      const textNode = this.renderer.createText('--');
      this.renderer.appendChild(this.textSpan, textNode);
      this.renderer.appendChild(container, this.textSpan);
      return;
    }

    this.el.nativeElement.innerHTML = '';

    // Create container with flex layout
    const container = this.renderer.createElement('span');
    this.renderer.setStyle(container, 'display', 'inline-flex');
    this.renderer.setStyle(container, 'align-items', 'center');
    this.renderer.appendChild(this.el.nativeElement, container);

    // Add text content
    const truncated = this.text.length > this.truncateLength
      ? this.text.substring(0, this.truncateLength) + '...'
      : this.text;

    const textNode = this.renderer.createText(truncated);
    this.renderer.appendChild(this.textSpan, textNode);
    this.renderer.appendChild(container, this.textSpan);

    // Add icon wrapper if text is truncated
    // if (this.text.length > this.truncateLength) {
      this.renderer.appendChild(container, this.iconWrapper);
    // }
  }

  private handleCopy(): void {
    this.clipboard.copy(this.text);
    this.isCopied = true;

    // Animate out copy icon and in success icon
    this.renderer.setStyle(this.copyIcon, 'z-index', '0');
    this.renderer.setStyle(this.copyIcon, 'pointer-events', 'none');
    this.renderer.setStyle(this.copyIcon, 'opacity', '0');
    this.renderer.setStyle(this.copyIcon, 'transform', 'scale(0.8)');

    this.renderer.setStyle(this.successIcon, 'z-index', '1');
    this.renderer.setStyle(this.successIcon, 'opacity', '1');
    this.renderer.setStyle(this.successIcon, 'transform', 'scale(1)');    // Reset copy state after 2 seconds
    timer(2000)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.isCopied = false;

        // Restore copy icon
        this.renderer.setStyle(this.copyIcon, 'z-index', '1');
        this.renderer.setStyle(this.copyIcon, 'pointer-events', 'auto');
        this.renderer.setStyle(this.copyIcon, 'opacity', '1');
        this.renderer.setStyle(this.copyIcon, 'transform', 'scale(1)');

        // Hide success icon
        this.renderer.setStyle(this.successIcon, 'z-index', '0');
        this.renderer.setStyle(this.successIcon, 'pointer-events', 'none');
        this.renderer.setStyle(this.successIcon, 'opacity', '0');
        this.renderer.setStyle(this.successIcon, 'transform', 'scale(0.8)');

        this.cdr.markForCheck();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
