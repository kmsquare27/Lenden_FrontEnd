import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CogListComponent } from './cog-list.component';

describe('CogListComponent', () => {
  let component: CogListComponent;
  let fixture: ComponentFixture<CogListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CogListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CogListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
