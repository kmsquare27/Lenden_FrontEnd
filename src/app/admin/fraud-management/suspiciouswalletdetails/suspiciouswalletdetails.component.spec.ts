import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SuspiciouswalletdetailsComponent } from './suspiciouswalletdetails.component';

describe('SuspiciouswalletdetailsComponent', () => {
  let component: SuspiciouswalletdetailsComponent;
  let fixture: ComponentFixture<SuspiciouswalletdetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SuspiciouswalletdetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SuspiciouswalletdetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
