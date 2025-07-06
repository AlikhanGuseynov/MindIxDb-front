import {ChangeDetectionStrategy, Component, EventEmitter, Input, Output} from '@angular/core';
import {NgClass, NgForOf, NgIf, NgSwitch, NgSwitchCase, NgSwitchDefault} from '@angular/common';

export interface Column {
  key: string;
  label: string;
  sortable?: boolean;
  width?: string;
}

@Component({
  selector: 'app-chat-table',
  imports: [
    NgForOf,
    NgSwitch,
    NgSwitchCase,
    NgClass,
    NgSwitchDefault,
    NgIf
  ],
  templateUrl: './chat-table.component.html',
  styleUrl: './chat-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ChatTableComponent {
  @Input() title = 'Employee Data';
  @Input() data: any[] = []
  @Input() currentPage = 1;
  @Input() pageSize = 10;

  @Output() export = new EventEmitter<void>();
  @Output() refresh = new EventEmitter<void>();
  @Output() fitContent = new EventEmitter<void>();
  @Output() filter = new EventEmitter<void>();

  showMenu = false;
  sortColumn: string | null = null;
  sortDirection: 'asc' | 'desc' | null = null;

  get totalPages(): number {
    return Math.ceil(this.data.length / this.pageSize);
  }

  get columns() {
    if (!this.data?.[0]) return [];
    let arr: {
      label: string;
      key: string;
      width?: string;
      sortable?: void;
    }[] = []
    Object.entries(this.data[0]).forEach(([key, value]) => {
      arr.push({key, label: key})
    })
    console.log(arr)
    return arr;
  }

  get paginatedData() {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    return this.data;
  }

  sort(col: string) {
    if (this.sortColumn === col) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = col;
      this.sortDirection = 'asc';
    }
    this.data.sort((a, b) => {
      const valA = a[col];
      const valB = b[col];
      return this.sortDirection === 'asc'
        ? valA.localeCompare(valB)
        : valB.localeCompare(valA);
    });
  }

  changePage(page: number) {
    if (page > 0 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  toggleMenu() {
    this.showMenu = !this.showMenu;
  }
}
