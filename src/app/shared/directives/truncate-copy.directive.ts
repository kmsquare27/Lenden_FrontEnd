import {
  Directive,
  ElementRef,
  Input,
  Renderer2,
  AfterViewInit,
  OnDestroy,
  ChangeDetectorRef,
} from '@angular/core';
import { ClipboardService } from 'ngx-clipboard';
import { Subject, timer } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Directive({
  selector: '[appTruncateCopy]',
})
export class TruncateCopyDirective implements AfterViewInit, OnDestroy {
  @Input('appTruncateCopy') text!: string;
  @Input() truncateLength: number = 20;
  @Input() copyIconColor: string = 'text-muted';
  @Input() successIconColor: string = 'text-success';

  private destroy$ = new Subject<void>();
  private textSpan: HTMLSpanElement;
  private copyIcon: HTMLElement;
  private successIcon: HTMLElement;
  private iconWrapper: HTMLElement;
  private copiedText: HTMLElement;
  private isCopied = false;
  private eventListeners: (() => void)[] = [];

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
    this.copiedText = this.renderer.createElement('span');

    // Create wrapper for icons with fixed width to prevent layout shift
    this.iconWrapper = this.renderer.createElement('span');
    this.renderer.addClass(this.iconWrapper, 'inline-flex');
    this.renderer.addClass(this.iconWrapper, 'items-center');
    this.renderer.addClass(this.iconWrapper, 'ml-2');
    this.renderer.addClass(this.iconWrapper, 'min-w-[4rem]'); // Fixed min-width to accommodate icon + text
    this.renderer.addClass(this.iconWrapper, 'justify-start');

    // Setup copy icon
    this.renderer.addClass(this.copyIcon, 'pi');
    this.renderer.addClass(this.copyIcon, 'pi-copy');
    this.renderer.addClass(this.copyIcon, 'cursor-pointer');
    this.renderer.addClass(this.copyIcon, 'text-sm');
    this.renderer.addClass(this.copyIcon, this.copyIconColor);
    this.renderer.addClass(this.copyIcon, 'transition-opacity');
    this.renderer.addClass(this.copyIcon, 'duration-200');
    this.renderer.addClass(this.copyIcon, 'ease-in-out');
    this.renderer.setAttribute(
      this.copyIcon,
      'aria-label',
      'Copy to clipboard'
    );
    this.renderer.setAttribute(this.copyIcon, 'role', 'button');

    // Setup success icon
    this.renderer.addClass(this.successIcon, 'pi');
    this.renderer.addClass(this.successIcon, 'pi-check-circle');
    this.renderer.addClass(this.successIcon, 'text-sm');
    this.renderer.addClass(this.successIcon, this.successIconColor);
    this.renderer.addClass(this.successIcon, 'transition-opacity');
    this.renderer.addClass(this.successIcon, 'duration-200');
    this.renderer.addClass(this.successIcon, 'ease-in-out');

    // Setup copied text
    this.renderer.addClass(this.copiedText, 'text-xs');
    this.renderer.addClass(this.copiedText, this.successIconColor);
    this.renderer.addClass(this.copiedText, 'font-medium');
    this.renderer.addClass(this.copiedText, 'ml-1');
    this.renderer.addClass(this.copiedText, 'transition-opacity');
    this.renderer.addClass(this.copiedText, 'duration-200');
    this.renderer.addClass(this.copiedText, 'ease-in-out');
    const copiedTextNode = this.renderer.createText('Copied!');
    this.renderer.appendChild(this.copiedText, copiedTextNode);

    // Start with only copy icon in DOM
    this.renderer.appendChild(this.iconWrapper, this.copyIcon);

    // Handle copy icon hover and click effects - store listeners for cleanup
    this.eventListeners.push(
      this.renderer.listen(this.copyIcon, 'mouseenter', () => {
        if (!this.isCopied) {
          this.renderer.setStyle(this.copyIcon, 'transform', 'scale(1.1)');
        }
      })
    );
    this.eventListeners.push(
      this.renderer.listen(this.copyIcon, 'mouseleave', () => {
        if (!this.isCopied) {
          this.renderer.setStyle(this.copyIcon, 'transform', 'scale(1)');
        }
      })
    );
    this.eventListeners.push(
      this.renderer.listen(this.copyIcon, 'click', () => this.handleCopy())
    );
  }

  ngAfterViewInit(): void {
    if (!this.text) {
      const container = this.renderer.createElement('span');
      this.renderer.addClass(container, 'inline-flex');
      this.renderer.addClass(container, 'items-center');
      this.renderer.appendChild(this.el.nativeElement, container);

      const textNode = this.renderer.createText('--');
      this.renderer.addClass(this.textSpan, 'text-muted');
      this.renderer.appendChild(this.textSpan, textNode);
      this.renderer.appendChild(container, this.textSpan);
      return;
    }

    this.el.nativeElement.innerHTML = '';

    // Create container with flex layout
    const container = this.renderer.createElement('span');
    this.renderer.addClass(container, 'inline-flex');
    this.renderer.addClass(container, 'items-center');
    this.renderer.appendChild(this.el.nativeElement, container);

    // Add text content
    const truncated =
      this.text.length > this.truncateLength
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
    // Prevent multiple simultaneous copy operations
    if (this.isCopied) {
      return;
    }

    this.clipboard.copy(this.text);
    this.isCopied = true;

    // Fade out copy icon
    this.renderer.addClass(this.copyIcon, 'opacity-0');

    // After fade completes, replace with success elements
    timer(200)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        // Remove copy icon and add success elements
        this.renderer.removeChild(this.iconWrapper, this.copyIcon);

        // Add success elements with initial opacity 0
        this.renderer.addClass(this.successIcon, 'opacity-0');
        this.renderer.addClass(this.copiedText, 'opacity-0');
        this.renderer.appendChild(this.iconWrapper, this.successIcon);
        this.renderer.appendChild(this.iconWrapper, this.copiedText);

        // Use timer instead of setTimeout for better cleanup
        timer(10)
          .pipe(takeUntil(this.destroy$))
          .subscribe(() => {
            this.renderer.removeClass(this.successIcon, 'opacity-0');
            this.renderer.removeClass(this.copiedText, 'opacity-0');
            this.renderer.addClass(this.successIcon, 'opacity-100');
            this.renderer.addClass(this.copiedText, 'opacity-100');
          });
      });

    // Reset to copy icon after 2 seconds
    timer(2000)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.isCopied = false;

        // Fade out success elements
        this.renderer.removeClass(this.successIcon, 'opacity-100');
        this.renderer.removeClass(this.copiedText, 'opacity-100');
        this.renderer.addClass(this.successIcon, 'opacity-0');
        this.renderer.addClass(this.copiedText, 'opacity-0');

        // After fade completes, replace with copy icon
        timer(200)
          .pipe(takeUntil(this.destroy$))
          .subscribe(() => {
            // Remove success elements and add copy icon
            this.renderer.removeChild(this.iconWrapper, this.successIcon);
            this.renderer.removeChild(this.iconWrapper, this.copiedText);

            // Add copy icon with initial opacity 0
            this.renderer.addClass(this.copyIcon, 'opacity-0');
            this.renderer.appendChild(this.iconWrapper, this.copyIcon);

            // Use timer instead of setTimeout for better cleanup
            timer(10)
              .pipe(takeUntil(this.destroy$))
              .subscribe(() => {
                this.renderer.removeClass(this.copyIcon, 'opacity-0');
                this.renderer.addClass(this.copyIcon, 'opacity-100');
              });
          });

        this.cdr.markForCheck();
      });
  }

  ngOnDestroy(): void {
    // Clean up all event listeners
    this.eventListeners.forEach((unsubscribe) => unsubscribe());
    this.eventListeners = [];

    // Complete the destroy subject to cancel all timers
    this.destroy$.next();
    this.destroy$.complete();
  }
}
