import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkBanglaQrCodeFormComponent } from './bulk-bangla-qr-code-form.component';

describe('BulkBanglaQrCodeFormComponent', () => {
  let component: BulkBanglaQrCodeFormComponent;
  let fixture: ComponentFixture<BulkBanglaQrCodeFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BulkBanglaQrCodeFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BulkBanglaQrCodeFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
