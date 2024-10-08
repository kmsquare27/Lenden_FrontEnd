import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CampaignManagementCheckerListComponent } from './campaign-management-checker-list.component';

describe('CampaignManagementCheckerListComponent', () => {
  let component: CampaignManagementCheckerListComponent;
  let fixture: ComponentFixture<CampaignManagementCheckerListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CampaignManagementCheckerListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CampaignManagementCheckerListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
