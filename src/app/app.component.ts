import {
  AfterViewInit,
  Component,
  ElementRef,
  OnInit,
  ViewChild,
} from '@angular/core';
import lottie from 'lottie-web';
import { PrimeNGConfig } from 'primeng/api';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit, AfterViewInit {
  title = 'telecash-admin-mfs';

  @ViewChild('lottieContainer', { static: false }) lottieContainer!: ElementRef;
  private lottieAnimation: any = null;

  constructor(private primengConfig: PrimeNGConfig) {}

  ngOnInit(): void {
    this.primengConfig.ripple = true;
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
