import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmoneyReportListComponent } from './emoney-report-list.component';

describe('EmoneyReportListComponent', () => {
  let component: EmoneyReportListComponent;
  let fixture: ComponentFixture<EmoneyReportListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EmoneyReportListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmoneyReportListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
