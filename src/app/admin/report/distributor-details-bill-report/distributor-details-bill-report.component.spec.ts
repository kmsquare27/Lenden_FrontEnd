import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DistributorDetailsBillReportComponent } from './distributor-details-bill-report.component';

describe('DistributorDetailsBillReportComponent', () => {
  let component: DistributorDetailsBillReportComponent;
  let fixture: ComponentFixture<DistributorDetailsBillReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DistributorDetailsBillReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DistributorDetailsBillReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
