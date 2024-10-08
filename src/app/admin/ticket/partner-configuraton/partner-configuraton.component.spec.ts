import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PartnerConfiguratonComponent } from './partner-configuraton.component';

describe('PartnerConfiguratonComponent', () => {
  let component: PartnerConfiguratonComponent;
  let fixture: ComponentFixture<PartnerConfiguratonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PartnerConfiguratonComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PartnerConfiguratonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
