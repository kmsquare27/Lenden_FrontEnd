import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CogConfigDetailsComponent } from './cog-config-details.component';

describe('CogConfigDetailsComponent', () => {
  let component: CogConfigDetailsComponent;
  let fixture: ComponentFixture<CogConfigDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CogConfigDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CogConfigDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
