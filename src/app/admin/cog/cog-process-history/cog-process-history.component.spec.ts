import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CogProcessHistoryComponent } from './cog-process-history.component';

describe('CogProcessHistoryComponent', () => {
  let component: CogProcessHistoryComponent;
  let fixture: ComponentFixture<CogProcessHistoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CogProcessHistoryComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CogProcessHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
