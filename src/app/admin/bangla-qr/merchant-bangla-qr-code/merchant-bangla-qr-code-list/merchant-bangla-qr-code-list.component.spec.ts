import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MerchantBanglaQrCodeListComponent } from './merchant-bangla-qr-code-list.component';

describe('MerchantBanglaQrCodeListComponent', () => {
  let component: MerchantBanglaQrCodeListComponent;
  let fixture: ComponentFixture<MerchantBanglaQrCodeListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MerchantBanglaQrCodeListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MerchantBanglaQrCodeListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
