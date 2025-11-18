import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DistributorCommissionReportComponent } from './distributor-commission-report.component';
import { GenerateReportService } from '../../../shared/services/generate-report.service';

describe('DistributorCommissionReportComponent', () => {
  let component: DistributorCommissionReportComponent;
  let fixture: ComponentFixture<DistributorCommissionReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DistributorCommissionReportComponent],
      imports: [HttpClientTestingModule],
      providers: [GenerateReportService],
    }).compileComponents();

    fixture = TestBed.createComponent(DistributorCommissionReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have correct report code', () => {
    expect(component.reportCode).toBe('R-DISTRIBUTOR-COMMISSION-REPORT');
  });
});
