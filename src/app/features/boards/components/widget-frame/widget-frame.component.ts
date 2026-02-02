import {AfterViewInit, Component, computed, effect, inject, Injector, input, output, runInInjectionContext, ViewChild, ViewContainerRef} from '@angular/core';
import {BoardWidgetRes} from '@api/board-widgets/models/board-widget.res';
import {WidgetRegistryService} from '../../services/widget-registry.service';
import {CommonModule} from '@angular/common';
import {MenuModule} from 'primeng/menu';
import {MenuItem} from 'primeng/api';
import {BoardWidgetType} from '@api/board-widgets/models/board-widget-type.enum';

@Component({
  selector: 'app-widget-frame',
  standalone: true,
  imports: [CommonModule, MenuModule],
  templateUrl: './widget-frame.component.html',
  styleUrl: './widget-frame.component.scss'
})
export class WidgetFrameComponent implements AfterViewInit {
  @ViewChild('widgetContainer', {read: ViewContainerRef}) widgetContainer!: ViewContainerRef;

  widget = input.required<BoardWidgetRes>();
  editable = input<boolean>(false);
  editMode = input<boolean>(false);
  loading = input<boolean>(false);
  error = input<string | null>(null);

  onDelete = output<void>();
  onEditToggle = output<boolean>();
  onSelect = output<BoardWidgetRes>();
  onContentChange = output<{widgetId: string; textHtml: string}>();

  private widgetRegistry = inject(WidgetRegistryService);
  private injector = inject(Injector);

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

  ngAfterViewInit(): void {
    runInInjectionContext(this.injector, () => {
      effect(() => {
        this.widget();
        this.editMode();
        if (this.widgetContainer) {
          this.loadWidget();
        }
      });
    });
  }

  private loadWidget(): void {
    if (!this.widgetContainer) return;
    const config = this.widgetRegistry.getConfig(this.widget().type);
    if (!config) {
      return;
    }

    this.widgetContainer.clear();
    const componentRef = this.widgetContainer.createComponent(config.component);
    componentRef.setInput('widget', this.widget());
    if (this.widget().type !== BoardWidgetType.Text) {
      componentRef.setInput('tableData', this.widget().dataJson);
    }
    componentRef.setInput('editMode', this.editMode());
    if (this.widget().type === BoardWidgetType.Text && 'onContentChange' in componentRef.instance) {
      (componentRef.instance as {onContentChange: {subscribe: (handler: (html: string) => void) => void}})
        .onContentChange
        .subscribe(html => {
          const widgetId = this.widget().id;
          if (widgetId) {
            this.onContentChange.emit({widgetId, textHtml: html});
          }
        });
    }
  }
}
