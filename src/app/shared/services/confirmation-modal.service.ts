import { Injectable } from '@angular/core';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import {ConfirmationModalComponent} from '@shared/components/shared/confirmation-modal/confirmation-modal.component';

@Injectable({
  providedIn: 'root'
})
export class ConfirmationModalService {

  constructor(
    private dialogService: DialogService
  ) { }


  open() {
    this.dialogService.open(ConfirmationModalComponent, { header: 'Select a Product'});
  }


}
