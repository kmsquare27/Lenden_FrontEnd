import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SliderBannerListComponent } from './slider-banner-list.component';

describe('SliderBannerListComponent', () => {
  let component: SliderBannerListComponent;
  let fixture: ComponentFixture<SliderBannerListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SliderBannerListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SliderBannerListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
