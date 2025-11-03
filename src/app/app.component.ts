import {
  AfterViewInit,
  Component,
  ElementRef,
  OnInit,
  ViewChild,
} from '@angular/core';
import lottie from 'lottie-web';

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

  constructor() {}

  ngOnInit(): void {
    // Custom Aura theme preset (#44355B primary) is applied via providePrimeNG in app.module.ts
    console.log('Application initialized with custom Aura theme preset');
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
