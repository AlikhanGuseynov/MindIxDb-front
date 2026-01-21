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
  templateUrl: './widget-frame.component.html',
  styleUrl: './widget-frame.component.scss'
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
