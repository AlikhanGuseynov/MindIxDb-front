import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  Input, OnInit,
  Renderer2, signal,
  ViewChild
} from '@angular/core';
import {NgClass, NgForOf, NgIf} from '@angular/common';
import {MessagePartRes, MessagePartResTablePayload} from '@api/chat/models/message-part.res';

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
    NgClass,
    NgIf
  ],
  templateUrl: './chat-table.component.html',
  styleUrl: './chat-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ChatTableComponent implements OnInit {
  @Input() data: any[] = [];
  @Input() some: MessagePartResTablePayload | undefined;

  @ViewChild('containerRef', {static: true}) containerRef!: ElementRef;

  originalData: any[] = [];
  dataRows: any[] = [];

  currentPage = 1;
  itemsPerPage = 10;
  totalItems = 0;

  sortColumn: string | null = null;
  sortDirection: 'asc' | 'desc' = 'asc';
  showMenu = false;

  tableWidth = signal<number>(600);
  minWidth = 400;
  maxWidth = 1200;
  isResizing = false;

  constructor(
    private renderer: Renderer2,
    private _cdr: ChangeDetectorRef,
  ) {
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
    return arr;
  }

  get currentData() {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    return this.dataRows.slice(start, start + this.itemsPerPage);
  }

  ngOnInit() {
    this.data = this.some?.tableRef.preview as any[]

    this.originalData = [...this.data];
    this.dataRows = [...this.data];
    this.totalItems = 10;
    this.itemsPerPage = 10;

    // Пример задержки для отрисовки resize
    setTimeout(() => this.attachResizeListener());
  }

  toggleMenu() {
    this.showMenu = !this.showMenu;
  }

  goToPage(page: number) {
    const totalPages = Math.ceil(this.dataRows.length / this.itemsPerPage);
    if (page >= 1 && page <= totalPages) {
      this.currentPage = page;
    }
  }

  generatePageNumbers(): number[] {
    const pages: number[] = [];
    const totalPages = Math.ceil(this.dataRows.length / this.itemsPerPage);
    const maxVisible = 5;
    const start = Math.max(1, this.currentPage - 2);
    const end = Math.min(totalPages, start + maxVisible - 1);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  }

  sortBy(column: string) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }

    this.dataRows.sort((a, b) => {
      let aVal = a[column];
      let bVal = b[column];

      if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      }

      if (column === 'salary') {
        aVal = parseInt(aVal.replace(/[$,]/g, ''));
        bVal = parseInt(bVal.replace(/[$,]/g, ''));
      }

      if (column === 'joined') {
        aVal = new Date(aVal);
        bVal = new Date(bVal);
      }

      if (aVal < bVal) return this.sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    this.currentPage = 1;
  }

  refreshData() {
    this.dataRows = [...this.originalData];
    this.sortColumn = null;
    this.sortDirection = 'asc';
    this.currentPage = 1;
    this.showMenu = false;
  }

  exportData() {
    const headers = this.columns.map(col => col.label).join(',');
    const rows = this.dataRows.map(row =>
      this.columns.map(col => `"${row[col.key]}"`).join(',')
    ).join('\n');
    const csv = headers + '\n' + rows;

    const blob = new Blob([csv], {type: 'text/csv'});
    const a = document.createElement('a');
    const url = window.URL.createObjectURL(blob);

    a.href = url;
    a.download = 'employee-data.csv';
    a.click();

    window.URL.revokeObjectURL(url);
    this.showMenu = false;
  }

  showFilterDialog() {
    alert('Filter functionality would open a dialog here');
    this.showMenu = false;
  }

  fitContent() {
    const temp = document.createElement('table');
    temp.className = 'data-table';
    temp.style.visibility = 'hidden';
    temp.style.position = 'absolute';
    temp.style.whiteSpace = 'nowrap';

    const header = document.createElement('tr');
    this.columns.forEach(col => {
      const th = document.createElement('th');
      th.textContent = col.label;
      header.appendChild(th);
    });
    temp.appendChild(header);

    this.dataRows.slice(0, 3).forEach(row => {
      const tr = document.createElement('tr');
      this.columns.forEach(col => {
        const td = document.createElement('td');
        td.textContent = row[col.key];
        tr.appendChild(td);
      });
      temp.appendChild(tr);
    });

    document.body.appendChild(temp);
    const newWidth = Math.min(this.maxWidth, Math.max(this.minWidth, temp.offsetWidth));
    document.body.removeChild(temp);

    this.tableWidth.set(newWidth);
    this.showMenu = false;
  }

  fitContent2() {
    const tempTable = document.createElement('table');
    tempTable.style.visibility = 'hidden';
    tempTable.style.position = 'absolute';
    tempTable.style.whiteSpace = 'nowrap';
    tempTable.className = 'data-table';

    // Add header row
    const headerRow = document.createElement('tr');
    this.columns.forEach(col => {
      const th = document.createElement('th');
      th.textContent = col.label;
      th.style.padding = '8px 10px';
      headerRow.appendChild(th);
    });
    tempTable.appendChild(headerRow);

    // Add a few data rows for measurement
    this.dataRows.slice(0, 3).forEach(row => {
      const tr = document.createElement('tr');
      this.columns.forEach(col => {
        const td = document.createElement('td');
        td.textContent = String(row[col.key]);
        td.style.padding = '6px 10px';
        tr.appendChild(td);
      });
      tempTable.appendChild(tr);
    });

    document.body.appendChild(tempTable);
    const measuredWidth = tempTable.offsetWidth + 40;
    document.body.removeChild(tempTable);

    const parentWidth = this.containerRef.nativeElement.parentElement.offsetWidth;
    const optimalWidth = Math.min(this.maxWidth, Math.max(this.minWidth, measuredWidth, parentWidth));

    this.tableWidth.set(optimalWidth);
    this.showMenu = false;
  }

  attachResizeListener() {
    const handle = this.containerRef.nativeElement.querySelector('.resize-handle');
    this.renderer.listen(handle, 'mousedown', (e: MouseEvent) => {
      this.isResizing = true;
      const startX = e.clientX;
      const startWidth = this.tableWidth();

      const move = (event: MouseEvent) => {
        if (!this.isResizing) return;
        const delta = event.clientX - startX;
        this.tableWidth.update(() => Math.max(this.minWidth, Math.min(this.maxWidth, startWidth + delta)));
        this._cdr.detectChanges();
      };

      const up = () => {
        this.isResizing = false;
        document.removeEventListener('mousemove', move);
        document.removeEventListener('mouseup', up);
      };

      document.addEventListener('mousemove', move);
      document.addEventListener('mouseup', up);
    });
  }
}
