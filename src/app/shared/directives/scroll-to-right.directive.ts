import {
    AfterViewInit,
    Directive,
    ElementRef,
    Input,
    OnChanges,
    OnDestroy,
    SimpleChanges,
} from '@angular/core';
import { Subject } from 'rxjs';
import { debounceTime, takeUntil } from 'rxjs/operators';

@Directive({
    selector: '[appScrollToRight]',
})
export class ScrollToRightDirective implements AfterViewInit, OnChanges, OnDestroy {
    @Input() appScrollToRight: any; // Trigger scroll when this value changes
    @Input() scrollDelay: number = 100; // Delay in ms before scrolling
    @Input() scrollTarget: 'body' | 'wrapper' | 'auto' = 'auto'; // Which element to scroll

    private destroy$ = new Subject<void>();
    private scrollTrigger$ = new Subject<void>();

    constructor(private el: ElementRef<HTMLElement>) {
        // Debounce scroll triggers to avoid excessive scrolling
        this.scrollTrigger$
            .pipe(debounceTime(50), takeUntil(this.destroy$))
            .subscribe(() => {
                this.performScroll();
            });
    }

    ngAfterViewInit(): void {
        // Initial scroll after view init
        setTimeout(() => {
            this.performScroll();
        }, this.scrollDelay);
    }

    ngOnChanges(changes: SimpleChanges): void {
        // Trigger scroll when the input value changes (e.g., when data loads)
        if (changes['appScrollToRight'] && !changes['appScrollToRight'].firstChange) {
            this.scrollTrigger$.next();
        }
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
        this.scrollTrigger$.complete();
    }

    private performScroll(): void {
        const element = this.el.nativeElement;
        if (!element) return;

        setTimeout(() => {
            let scrollableElement: HTMLElement | null = null;

            // Find the scrollable container based on scrollTarget
            switch (this.scrollTarget) {
                case 'body':
                    scrollableElement =
                        element.querySelector('.p-datatable-scrollable-body') ||
                        element.querySelector('[class*="scrollable-body"]');
                    break;
                case 'wrapper':
                    scrollableElement =
                        element.querySelector('.p-datatable-wrapper') ||
                        element.querySelector('[class*="wrapper"]');
                    break;
                case 'auto':
                default:
                    // Auto-detect: try common PrimeNG table scrollable containers
                    scrollableElement =
                        element.querySelector('.p-datatable-scrollable-body') ||
                        element.querySelector('.p-datatable-wrapper') ||
                        element.querySelector('[class*="scrollable"]') ||
                        element.querySelector('[class*="scrollable-body"]');
                    break;
            }

            // If no specific scrollable element found, try the element itself
            if (!scrollableElement) {
                scrollableElement = element;
            }

            // Perform the scroll
            if (scrollableElement && scrollableElement.scrollWidth > scrollableElement.clientWidth) {
                scrollableElement.scrollLeft = scrollableElement.scrollWidth;
            }
        }, this.scrollDelay);
    }
}

