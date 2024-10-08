import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SliderBannerDetailsComponent } from './slider-banner-details.component';

describe('SliderBannerDetailsComponent', () => {
  let component: SliderBannerDetailsComponent;
  let fixture: ComponentFixture<SliderBannerDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SliderBannerDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SliderBannerDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
