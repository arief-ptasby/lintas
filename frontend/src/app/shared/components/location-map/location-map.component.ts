import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  ViewChild,
  inject,
} from '@angular/core';
import * as L from 'leaflet';
// Side-effect import required to register Leaflet.Draw on global Leaflet namespace.
// eslint-disable-next-line import/no-unassigned-import
import 'leaflet-draw';

import {
  DEFAULT_MAP_CENTER,
  DEFAULT_MAP_ZOOM,
  GeoJsonGeometry,
  LocationMapValue,
} from './location-map.types';

@Component({
  selector: 'lintas-location-map',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div #mapHost class="location-map" [style.height]="height"></div>`,
  styles: [
    `
      :host {
        display: block;
      }

      .location-map {
        width: 100%;
        border-radius: 4px;
        border: 1px solid #d9d9d9;
      }
    `,
  ],
})
export class LintasLocationMapComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('mapHost', { static: true }) private readonly mapHost!: ElementRef<HTMLDivElement>;

  @Input() latitude: number | null = null;
  @Input() longitude: number | null = null;
  @Input() polygon: GeoJsonGeometry | null = null;
  @Input() readonly = false;
  @Input() height = '320px';

  @Output() readonly locationChange = new EventEmitter<LocationMapValue>();

  private readonly cdr = inject(ChangeDetectorRef);

  private map?: L.Map;
  private marker?: L.Marker;
  private featureGroup?: L.FeatureGroup;
  private drawControl?: L.Control.Draw;
  private ready = false;
  private syncing = false;

  ngAfterViewInit(): void {
    this.fixDefaultIcons();
    this.initMap();
    this.ready = true;
    this.syncFromInputs();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.ready) {
      return;
    }

    if (changes['latitude'] || changes['longitude'] || changes['polygon'] || changes['readonly']) {
      this.syncFromInputs();
    }
  }

  ngOnDestroy(): void {
    this.map?.remove();
    this.map = undefined;
  }

  private fixDefaultIcons(): void {
    // Leaflet default marker assets are not bundled by Angular; use CDN paths.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    });
  }

  private initMap(): void {
    const center = this.resolveCenter();

    this.map = L.map(this.mapHost.nativeElement, {
      center,
      zoom: this.hasCoordinates() ? 15 : DEFAULT_MAP_ZOOM,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(this.map);

    this.featureGroup = new L.FeatureGroup();
    this.map.addLayer(this.featureGroup);

    if (!this.readonly) {
      this.drawControl = new L.Control.Draw({
        draw: {
          marker: false,
          circle: false,
          circlemarker: false,
          polyline: false,
          rectangle: false,
          polygon: {
            allowIntersection: false,
            showArea: true,
          },
        },
        edit: {
          featureGroup: this.featureGroup,
          remove: true,
        },
      });
      this.map.addControl(this.drawControl);

      this.map.on(L.Draw.Event.CREATED, (event: L.LeafletEvent) => {
        const createdEvent = event as L.DrawEvents.Created;
        // `leaflet-draw` created event exposes `layer`; typings mark base member deprecated.
        // eslint-disable-next-line @typescript-eslint/no-deprecated
        const layer = createdEvent.layer as L.Layer;
        this.featureGroup?.addLayer(layer);
        this.emitChange();
      });

      this.map.on(L.Draw.Event.EDITED, () => this.emitChange());
      this.map.on(L.Draw.Event.DELETED, () => this.emitChange());

      this.map.on('click', (event: L.LeafletMouseEvent) => {
        this.setMarker(event.latlng.lat, event.latlng.lng, true);
      });
    }
  }

  private syncFromInputs(): void {
    if (!this.map || this.syncing) {
      return;
    }

    this.syncing = true;

    if (this.hasCoordinates()) {
      this.setMarker(this.latitude!, this.longitude!, false);
      this.map.setView([this.latitude!, this.longitude!], 15);
    } else if (!this.marker) {
      this.map.setView(DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM);
    }

    this.renderPolygon(this.polygon);
    this.updateDrawControl();
    this.syncing = false;
    this.cdr.markForCheck();
  }

  private setMarker(lat: number, lng: number, emit: boolean): void {
    if (!this.map) {
      return;
    }

    const latlng: L.LatLngExpression = [lat, lng];

    if (this.marker) {
      this.marker.setLatLng(latlng);
    } else {
      this.marker = L.marker(latlng, { draggable: !this.readonly });
      this.marker.addTo(this.map);

      if (!this.readonly) {
        this.marker.on('dragend', () => {
          const position = this.marker?.getLatLng();
          if (position) {
            this.emitChange(position.lat, position.lng);
          }
        });
      }
    }

    if (emit) {
      this.emitChange(lat, lng);
    }
  }

  private renderPolygon(geometry: GeoJsonGeometry | null): void {
    if (!this.featureGroup) {
      return;
    }

    this.featureGroup.clearLayers();

    if (geometry) {
      const layer = L.geoJSON({ type: 'Feature', geometry, properties: {} } as GeoJSON.Feature);
      layer.eachLayer((child) => this.featureGroup?.addLayer(child));
    }
  }

  private updateDrawControl(): void {
    if (!this.drawControl || !this.map) {
      return;
    }

    if (this.readonly) {
      this.map.removeControl(this.drawControl);
    } else if (!this.map.hasLayer(this.drawControl as unknown as L.Layer)) {
      this.map.addControl(this.drawControl);
    }
  }

  private emitChange(lat?: number, lng?: number): void {
    if (this.syncing) {
      return;
    }

    const position = this.marker?.getLatLng();
    const latitude = lat ?? position?.lat ?? this.latitude;
    const longitude = lng ?? position?.lng ?? this.longitude;

    this.locationChange.emit({
      latitude: latitude ?? null,
      longitude: longitude ?? null,
      polygon: this.extractPolygon(),
    });
  }

  private extractPolygon(): GeoJsonGeometry | null {
    if (!this.featureGroup) {
      return null;
    }

    let geometry: GeoJsonGeometry | null = null;

    this.featureGroup.eachLayer((layer) => {
      if ('toGeoJSON' in layer) {
        const geo = (layer as L.Polygon).toGeoJSON() as GeoJSON.Feature;
        if (geo.geometry?.type === 'Polygon' || geo.geometry?.type === 'MultiPolygon') {
          geometry = geo.geometry as GeoJsonGeometry;
        }
      }
    });

    return geometry;
  }

  private resolveCenter(): L.LatLngExpression {
    if (this.hasCoordinates()) {
      return [this.latitude!, this.longitude!];
    }
    return DEFAULT_MAP_CENTER;
  }

  private hasCoordinates(): boolean {
    return this.latitude != null && this.longitude != null;
  }
}
