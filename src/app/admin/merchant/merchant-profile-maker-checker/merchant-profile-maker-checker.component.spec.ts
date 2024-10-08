import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MerchantProfileMakerCheckerComponent } from './merchant-profile-maker-checker.component';

describe('MerchantProfileMakerCheckerComponent', () => {
  let component: MerchantProfileMakerCheckerComponent;
  let fixture: ComponentFixture<MerchantProfileMakerCheckerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MerchantProfileMakerCheckerComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MerchantProfileMakerCheckerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
