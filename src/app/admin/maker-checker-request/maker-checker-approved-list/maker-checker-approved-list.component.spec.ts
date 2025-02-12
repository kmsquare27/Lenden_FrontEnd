import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MakerCheckerApprovedListComponent } from './maker-checker-approved-list.component';

describe('MakerCheckerApprovedListComponent', () => {
  let component: MakerCheckerApprovedListComponent;
  let fixture: ComponentFixture<MakerCheckerApprovedListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MakerCheckerApprovedListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MakerCheckerApprovedListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
