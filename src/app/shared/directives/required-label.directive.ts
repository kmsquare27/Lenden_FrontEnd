import { Directive, ElementRef } from '@angular/core';

@Directive({
  selector: '[requiredLabel]',
  standalone: false
})
export class RequiredLabelDirective {
  constructor(private el: ElementRef) {
    this.el.nativeElement.classList.add('required');
  }
}
