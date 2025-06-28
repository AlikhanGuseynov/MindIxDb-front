import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrganizaionByIdHeaderComponent } from './organizaion-by-id-header.component';

describe('OrganizaionByIdHeaderComponent', () => {
  let component: OrganizaionByIdHeaderComponent;
  let fixture: ComponentFixture<OrganizaionByIdHeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrganizaionByIdHeaderComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OrganizaionByIdHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
