import { Directive, HostListener } from '@angular/core';

@Directive({
  selector: '[enterSubmit]'
})
export class EnterSubmitDirective {
  @HostListener('keydown.enter', ['$event'])
  handleEnter(event: KeyboardEvent) {
    const target = event.target as HTMLElement;

    // Skip textarea
    if (target.tagName === 'TEXTAREA') return;

    // Find the container with enterSubmit directive first, fallback to nearest parent container
    let container = target.closest('[enterSubmit]') || target.closest('form, div, section');

    if (container) {
      const submitBtn = container.querySelector<HTMLButtonElement>(
        'button[type="submit"]:not([disabled])'
      );
      if (submitBtn) {
        event.preventDefault();
        submitBtn.click();
      }
    }
  }
}
