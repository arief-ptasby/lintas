import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  Output,
  SimpleChanges,
  inject,
  OnChanges,
} from '@angular/core';
import { PermissionTreeNode } from '@core';
import { SHARED_IMPORTS } from '@shared';
import { NzTreeNodeOptions } from 'ng-zorro-antd/tree';

@Component({
  selector: 'app-permission-tree-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS],
  templateUrl: './permission-tree-panel.component.html',
  styleUrls: ['./permission-tree-panel.component.less'],
})
export class PermissionTreePanelComponent implements OnChanges {
  private readonly cdr = inject(ChangeDetectorRef);

  @Input({ required: true }) roleId: number | null = null;
  @Input({ required: true }) roleName: string | null = null;
  @Input({ required: true }) roleSelected = false;
  @Input({ required: true }) tree: PermissionTreeNode[] = [];
  @Input({ required: true }) savedCheckedKeys: string[] = [];
  @Input() loading = false;
  @Input() saving = false;
  @Input() readonly = false;

  @Output() readonly save = new EventEmitter<Array<string | number>>();

  searchValue = '';
  draftCheckedKeys: string[] = [];
  treeNodes: NzTreeNodeOptions[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['tree']) {
      this.treeNodes = this.toTreeNodes(this.applySearch(this.tree, this.searchValue));
    }

    if (changes['roleId'] && !changes['roleId'].firstChange) {
      this.resetDraftFromSaved();
      return;
    }

    if (changes['savedCheckedKeys']) {
      if (changes['savedCheckedKeys'].firstChange || changes['roleId']?.firstChange) {
        this.resetDraftFromSaved();
        return;
      }

      if (!this.isDirty && !this.sameKeys(this.draftCheckedKeys, this.savedCheckedKeys)) {
        this.draftCheckedKeys = [...this.savedCheckedKeys];
        this.cdr.markForCheck();
      }
    }
  }

  get isDirty(): boolean {
    return !this.sameKeys(this.draftCheckedKeys, this.savedCheckedKeys);
  }

  get canSave(): boolean {
    return this.roleSelected && this.isDirty && !this.readonly && !this.saving;
  }

  get selectAllChecked(): boolean {
    const leaves = this.collectLeafKeys(this.tree);
    if (!leaves.length) return false;
    const checked = new Set(this.draftCheckedKeys);
    return leaves.every((key) => checked.has(key));
  }

  onSearchInput(value: string): void {
    this.searchValue = value;
    this.treeNodes = this.toTreeNodes(this.applySearch(this.tree, value));
    this.cdr.markForCheck();
  }

  onCheckedKeysChange(keys: Array<string | number>): void {
    if (this.readonly) return;
    this.draftCheckedKeys = keys.map(String);
    this.cdr.markForCheck();
  }

  onToggleSelectAll(checked: boolean): void {
    if (this.readonly) return;
    this.draftCheckedKeys = checked ? this.collectLeafKeys(this.tree) : [];
    this.cdr.markForCheck();
  }

  onReset(): void {
    this.resetDraftFromSaved();
  }

  onSave(): void {
    if (!this.canSave) {
      return;
    }
    this.save.emit([...this.draftCheckedKeys]);
  }

  private resetDraftFromSaved(): void {
    this.searchValue = '';
    this.draftCheckedKeys = [...this.savedCheckedKeys];
    this.treeNodes = this.toTreeNodes(this.tree);
    this.cdr.markForCheck();
  }

  private toTreeNodes(nodes: PermissionTreeNode[]): NzTreeNodeOptions[] {
    return nodes.map((node) => ({
      key: String(node.id),
      title: node.display_name || node.name,
      expanded: true,
      children: this.toTreeNodes(node.children ?? []),
      isLeaf: !node.children?.length,
    }));
  }

  private applySearch(nodes: PermissionTreeNode[], term: string): PermissionTreeNode[] {
    const q = term.trim().toLowerCase();
    if (!q) return nodes;

    const filtered: PermissionTreeNode[] = [];
    for (const node of nodes) {
      const children = this.applySearch(node.children ?? [], q);
      const ownMatch = (node.display_name || node.name).toLowerCase().includes(q);
      if (ownMatch || children.length > 0) {
        filtered.push({ ...node, children });
      }
    }
    return filtered;
  }

  private collectLeafKeys(nodes: PermissionTreeNode[]): string[] {
    const keys: string[] = [];
    const walk = (list: PermissionTreeNode[]) => {
      for (const node of list) {
        if (!node.children?.length) {
          keys.push(String(node.id));
          continue;
        }
        walk(node.children);
      }
    };
    walk(nodes);
    return keys;
  }

  private sameKeys(a: string[], b: string[]): boolean {
    if (a.length !== b.length) return false;
    const as = [...a].sort();
    const bs = [...b].sort();
    return as.every((value, index) => value === bs[index]);
  }
}
