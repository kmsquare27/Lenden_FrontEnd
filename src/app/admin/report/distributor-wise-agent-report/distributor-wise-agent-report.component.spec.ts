import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DistributorWiseAgentReportComponent } from './distributor-wise-agent-report.component';

describe('DistributorWiseAgentReportComponent', () => {
  let component: DistributorWiseAgentReportComponent;
  let fixture: ComponentFixture<DistributorWiseAgentReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DistributorWiseAgentReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DistributorWiseAgentReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
