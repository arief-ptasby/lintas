import { NgClass, NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
  ViewEncapsulation,
  computed,
  signal,
} from '@angular/core';
import { AxleType, TirePosition } from '@core';
import { NzTooltipModule } from 'ng-zorro-antd/tooltip';

import {
  ChassisAxleLayout,
  ChassisTireLayout,
  buildChassisLayout,
  tireTooltipLabel,
} from './axle-chassis-layout.util';
import { FrameArtElement, FrameArtLayer, buildFrameArt } from './chassis-frame-art.util';
import { buildSpareHub, buildSpareRings, buildTireInnerLines } from './chassis-tire-render.util';
import { ChassisPositionStatusMap, ChassisTireStatus } from './chassis-tire-status';

@Component({
  selector: 'lintas-axle-chassis-visual',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'lintas-axle-chassis-visual' },
  imports: [NzTooltipModule, NgTemplateOutlet, NgClass],
  templateUrl: './lintas-axle-chassis-visual.component.html',
  styleUrls: ['./lintas-axle-chassis-visual.component.less'],
})
export class LintasAxleChassisVisualComponent {
  @Input({ required: true }) axleTypes!: AxleType[];
  @Input({ required: true }) tirePositions!: TirePosition[];
  @Input() code = '';
  @Input() highlightedPosition: string | null = null;
  @Input() selectedPosition: string | null = null;
  /** Per-position inspection state for TVC (and similar). */
  @Input() positionStatus: ChassisPositionStatusMap | null = null;
  @Input() interactive = false;

  @Output() readonly positionSelect = new EventEmitter<string>();

  readonly hoveredPosition = signal<string | null>(null);
  readonly tireTooltipLabel = tireTooltipLabel;
  readonly buildTireInnerLines = buildTireInnerLines;
  readonly buildSpareRings = buildSpareRings;
  readonly buildSpareHub = buildSpareHub;

  readonly layout = computed(() =>
    buildChassisLayout(this.axleTypes ?? [], this.tirePositions ?? []),
  );
  readonly frameArt = computed(() => buildFrameArt(this.layout()));

  readonly ariaLabel = computed(
    () => `Diagram top-view konfigurasi sumbu${this.code ? ` ${this.code}` : ''}`,
  );

  isHighlighted(name: string): boolean {
    return (
      this.highlightedPosition === name ||
      this.selectedPosition === name ||
      this.hoveredPosition() === name
    );
  }

  tireStatus(name: string): ChassisTireStatus | null {
    return this.positionStatus?.[name] ?? null;
  }

  tireStatusClass(name: string): string {
    const status = this.tireStatus(name);
    return status ? `lintas-axle-chassis-visual__tire-group--${status}` : '';
  }

  onTireEnter(name: string): void {
    this.hoveredPosition.set(name);
  }

  onTireLeave(): void {
    this.hoveredPosition.set(null);
  }

  onTireClick(name: string, event: Event): void {
    if (!this.interactive) return;
    event.stopPropagation();
    this.positionSelect.emit(name);
  }

  trackTire(_index: number, tire: ChassisTireLayout): string {
    return tire.name;
  }

  trackAxle(_index: number, axle: ChassisAxleLayout): number {
    return axle.axleIndex;
  }

  trackLayer(_index: number, layer: FrameArtLayer): string {
    return layer.id;
  }

  trackPart(_index: number, part: FrameArtElement): string {
    return part.id;
  }

  trackIndex(index: number): number {
    return index;
  }
}
