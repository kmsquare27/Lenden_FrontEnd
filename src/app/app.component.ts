import {
  AfterViewInit,
  Component,
  ElementRef,
  OnInit,
  ViewChild,
} from '@angular/core';
import lottie from 'lottie-web';
import { ThemeCustomizationService } from './core/services/theme-customization.service';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
    standalone: false
})
export class AppComponent implements OnInit, AfterViewInit {
  title = 'telecash-admin-mfs';

  @ViewChild('lottieContainer', { static: false }) lottieContainer!: ElementRef;
  private lottieAnimation: any = null;

  constructor(private themeService: ThemeCustomizationService) {}

  async setCustomTheme(): Promise<void> {
    try {
      await this.themeService.updateBrandColor('blue'); // Set brand color to blue
      console.log('Custom theme applied successfully');
    } catch (error) {
      console.error('Failed to apply custom theme:', error);
    }
  }

  ngOnInit(): void {
    this.setCustomTheme();
  }

  ngAfterViewInit(): void {
    this.loadLottieAnimation();
  }

  private loadLottieAnimation(): void {
    if (this.lottieContainer) {
      this.lottieAnimation = lottie.loadAnimation({
        container: this.lottieContainer.nativeElement,
        renderer: 'svg',
        loop: true,
        autoplay: true,
        path: '/assets/loader/loader.json',
      });
    }
  }
}
