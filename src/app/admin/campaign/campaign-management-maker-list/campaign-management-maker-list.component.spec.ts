import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CampaignManagementMakerListComponent } from './campaign-management-maker-list.component';

describe('CampaignManagementMakerListComponent', () => {
  let component: CampaignManagementMakerListComponent;
  let fixture: ComponentFixture<CampaignManagementMakerListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CampaignManagementMakerListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CampaignManagementMakerListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
