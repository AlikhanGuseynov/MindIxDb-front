import {ChangeDetectionStrategy, Component} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {ButtonModule} from 'primeng/button';
import {DialogModule} from 'primeng/dialog';
import {DropdownModule} from 'primeng/dropdown';
import {InputTextModule} from 'primeng/inputtext';
import {TableModule} from 'primeng/table';
import {TabViewModule} from 'primeng/tabview';
import {ToastModule} from 'primeng/toast';
import {MessageService} from 'primeng/api';

interface SandboxRow {
  name: string;
  status: string;
  updated: string;
}

@Component({
  selector: 'app-ui-sandbox',
  imports: [
    FormsModule,
    ButtonModule,
    DialogModule,
    DropdownModule,
    InputTextModule,
    TableModule,
    TabViewModule,
    ToastModule
  ],
  templateUrl: './ui-sandbox.component.html',
  styleUrl: './ui-sandbox.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true
})
export class UiSandboxComponent {
  dialogVisible = false;
  inputValue = '';
  dropdownValue: string | null = null;

  dropdownOptions = [
    {label: 'Option A', value: 'A'},
    {label: 'Option B', value: 'B'},
    {label: 'Option C', value: 'C'}
  ];

  rows: SandboxRow[] = [
    {name: 'Daily Revenue', status: 'Active', updated: 'Today 12:15'},
    {name: 'Pipeline Health', status: 'Paused', updated: 'Yesterday 09:40'},
    {name: 'Top Customers', status: 'Active', updated: '2 days ago'}
  ];

  constructor(private messageService: MessageService) {}

  showToast() {
    this.messageService.add({
      severity: 'success',
      summary: 'Saved',
      detail: 'Your changes have been saved.'
    });
  }
}
