import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CampaignCreateStepFourComponent } from './campaign-create-step-four.component';

describe('CampaignCreateStepFourComponent', () => {
  let component: CampaignCreateStepFourComponent;
  let fixture: ComponentFixture<CampaignCreateStepFourComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CampaignCreateStepFourComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CampaignCreateStepFourComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
