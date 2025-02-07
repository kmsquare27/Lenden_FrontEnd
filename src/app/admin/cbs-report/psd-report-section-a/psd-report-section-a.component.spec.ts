import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PsdReportSectionAComponent } from './psd-report-section-a.component';

describe('PsdReportSectionAComponent', () => {
  let component: PsdReportSectionAComponent;
  let fixture: ComponentFixture<PsdReportSectionAComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PsdReportSectionAComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PsdReportSectionAComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
