import { Directive, ElementRef, Input, Renderer2, AfterViewInit } from '@angular/core';
import { ClipboardService } from 'ngx-clipboard';
import { AlertService } from '../services/alert.service';

@Directive({
  selector: '[appTruncateCopy]'
})
export class TruncateCopyDirective implements AfterViewInit {

  @Input('appTruncateCopy') text!: string;
  @Input() truncateLength: number = 20;

  constructor(
    private el: ElementRef,
    private renderer: Renderer2,
    private clipboard: ClipboardService,
    private alertService: AlertService
  ) {}

  ngAfterViewInit(): void {
    if (!this.text) return;

    this.el.nativeElement.innerHTML = '';

    const truncated = this.text.length > this.truncateLength
      ? this.text.substring(0, this.truncateLength) + '...'
      : this.text;

    const textSpan = this.renderer.createElement('span');
    const textNode = this.renderer.createText(truncated);
    this.renderer.appendChild(textSpan, textNode);
    this.renderer.appendChild(this.el.nativeElement, textSpan);

    if (this.text.length > this.truncateLength) {
      const icon = this.renderer.createElement('i');
      this.renderer.addClass(icon, 'pi');
      this.renderer.addClass(icon, 'pi-copy');
      this.renderer.setStyle(icon, 'cursor', 'pointer');
      this.renderer.setStyle(icon, 'margin-left', '8px');
      this.renderer.setStyle(icon, 'font-size', '0.9rem');
      this.renderer.setStyle(icon, 'color', '#007ad9');

      this.renderer.listen(icon, 'click', () => {
        this.clipboard.copy(this.text);

        this.alertService.showSuccessMessage('Copied to clipboard ' + this.text);
      });

      this.renderer.appendChild(this.el.nativeElement, icon);
    }
  }
}
