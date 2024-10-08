import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MakerCheckerRequestDetailsComponent } from './maker-checker-request-details.component';

describe('MakerCheckerRequestDetailsComponent', () => {
  let component: MakerCheckerRequestDetailsComponent;
  let fixture: ComponentFixture<MakerCheckerRequestDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MakerCheckerRequestDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MakerCheckerRequestDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
