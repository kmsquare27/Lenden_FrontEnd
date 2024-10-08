import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CampaignCreateStepTwoComponent } from './campaign-create-step-two.component';

describe('CampaignCreateStepTwoComponent', () => {
  let component: CampaignCreateStepTwoComponent;
  let fixture: ComponentFixture<CampaignCreateStepTwoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CampaignCreateStepTwoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CampaignCreateStepTwoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
