import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SliderBannerFormComponent } from './slider-banner-form.component';

describe('SliderBannerFormComponent', () => {
  let component: SliderBannerFormComponent;
  let fixture: ComponentFixture<SliderBannerFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SliderBannerFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SliderBannerFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
