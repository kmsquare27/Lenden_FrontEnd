import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PsdReportSectionBComponent } from './psd-report-section-b.component';

describe('PsdReportSectionBComponent', () => {
  let component: PsdReportSectionBComponent;
  let fixture: ComponentFixture<PsdReportSectionBComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PsdReportSectionBComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PsdReportSectionBComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
