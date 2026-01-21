import {Component, computed, input, output, ViewChild, ViewContainerRef, OnInit, effect, inject} from '@angular/core';
import {BoardWidgetRes} from '@api/board-widgets/models/board-widget.res';
import {WidgetRegistryService} from '../../services/widget-registry.service';
import {CommonModule} from '@angular/common';
import {MenuModule} from 'primeng/menu';
import {MenuItem} from 'primeng/api';

@Component({
  selector: 'app-widget-frame',
  standalone: true,
  imports: [CommonModule, MenuModule],
  template: `
    <div class="widget-frame rounded-2xl border border-gray-300 bg-white flex flex-col h-full">
      <div class="widget-header border-b border-gray-300 px-4 py-3 flex items-center justify-between">
        <h3 class="text-sm font-semibold text-gray-900 truncate">{{ widget().title || 'Untitled' }}</h3>
        @if (editable()) {
          <button
            class="text-gray-700 hover:text-gray-900 text-sm p-1"
            (click)="menu.toggle($event)"
            type="button">
            <i class="pi pi-ellipsis-v"></i>
          </button>
          <p-menu #menu [model]="menuItems()" [popup]="true"></p-menu>
        }
      </div>
      <div class="widget-content flex-1 overflow-auto p-4">
        @if (loading()) {
          <div class="flex items-center justify-center h-full">
            <i class="pi pi-spin pi-spinner text-blue-500 text-xl"></i>
          </div>
        } @else if (error()) {
          <div class="flex items-center justify-center h-full text-center">
            <div>
              <i class="pi pi-exclamation-circle text-rose-500 text-2xl mb-2"></i>
              <p class="text-sm text-gray-700">{{ error() }}</p>
            </div>
          </div>
        } @else {
          <div #widgetContainer></div>
        }
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      height: 100%;
    }
  `]
})
export class WidgetFrameComponent implements OnInit {
  @ViewChild('widgetContainer', {read: ViewContainerRef}) widgetContainer!: ViewContainerRef;

  widget = input.required<BoardWidgetRes>();
  editable = input<boolean>(false);
  editMode = input<boolean>(false);
  loading = input<boolean>(false);
  error = input<string | null>(null);

  onDelete = output<void>();
  onEditToggle = output<boolean>();

  private widgetRegistry = inject(WidgetRegistryService);

  menuItems = computed<MenuItem[]>(() => {
    const items: MenuItem[] = [];
    const config = this.widgetRegistry.getConfig(this.widget().type);

    if (config?.supportsEdit) {
      items.push({
        label: this.editMode() ? 'View' : 'Edit',
        icon: this.editMode() ? 'pi pi-eye' : 'pi pi-pencil',
        command: () => this.onEditToggle.emit(!this.editMode())
      });
    }

    items.push({
      label: 'Delete',
      icon: 'pi pi-trash',
      command: () => this.onDelete.emit()
    });

    return items;
  });

  constructor() {
    effect(() => {
      const widget = this.widget();
      const editMode = this.editMode();
      if (widget && this.widgetContainer) {
        this.loadWidget();
      }
    });
  }

  ngOnInit(): void {
    setTimeout(() => this.loadWidget(), 0);
  }

  private loadWidget(): void {
    if (!this.widgetContainer) return;

    const config = this.widgetRegistry.getConfig(this.widget().type);
    if (!config) {
      return;
    }

    this.widgetContainer.clear();
    const componentRef = this.widgetContainer.createComponent(config.component);
    (componentRef.instance as any).widget = this.widget();
    (componentRef.instance as any).editMode = this.editMode();
  }
}
