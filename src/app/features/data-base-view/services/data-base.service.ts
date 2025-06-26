import {Injectable} from '@angular/core';
import {AddNode} from '../models/add-node';
import Drawflow from 'drawflow';

@Injectable({
  providedIn: 'root'
})
export class DataBaseService {
  private editor!: Drawflow;

  constructor() {
  }

  initDrawFlow(nativeElement: HTMLDivElement) {
    this.editor = new Drawflow(nativeElement);
    this.editor.start();
  }

  import(data: any) {
    this.editor.import({})
  }

  getEditor() {
    return this.editor;
  }

  addNode(node: AddNode) {
    node.html = this.generateNodeUi(node)
  }

  generateNodeUi(node: AddNode) {
    const rows = node.data.columns.map(col => `
    <div class="flex items-center justify-between px-3 py-2">
      <div class="text-blue-800 truncate">${col.name}</div>
      <div class="text-gray-500">${col.type}</div>
    </div>
  `).join('');

    return `
    <div class="w-[220px] rounded-xl border border-blue-200 bg-blue-50 shadow-sm text-sm text-blue-900 font-medium overflow-hidden">
      <div class="flex items-center justify-between bg-blue-100 px-3 py-2 border-b border-blue-200">
        <span class="truncate font-semibold text-sm">${node.data.tableName}</span>
        <span class="text-xs text-blue-600">${node.data.columns.length} полей</span>
      </div>
      <div class="divide-y divide-blue-100 text-xs">
        ${rows}
      </div>
      <div class="absolute top-2 left-[-10px] w-4 h-4 rounded-full bg-blue-500 drawflow-input"></div>
      <div class="absolute top-2 right-[-10px] w-4 h-4 rounded-full bg-blue-500 drawflow-output"></div>
    </div>
  `;
  }


}
