import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkBanglaQrCodeListComponent } from './bulk-bangla-qr-code-list.component';

describe('BulkBanglaQrCodeListComponent', () => {
  let component: BulkBanglaQrCodeListComponent;
  let fixture: ComponentFixture<BulkBanglaQrCodeListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BulkBanglaQrCodeListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BulkBanglaQrCodeListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
