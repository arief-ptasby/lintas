import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { API_PATHS } from '../../common/constants/api-paths.constant';
import { PrismaPaginationService } from '../../core/prisma/prisma-pagination.service';
import { PrismaService } from '../../core/prisma/prisma.service';
import { VehiclesService } from '../vehicles/vehicles.service';
import {
  CreateVehicleDocumentDto,
  FindVehicleDocumentDto,
  UpdateVehicleDocumentDto,
} from './dto/vehicle-document.dto';
import { VehicleDocument, VehicleDocumentDetail } from './entities/vehicle-document.entity';

@Injectable()
export class VehicleDocumentsService {
  private readonly documentSelect = {
    id: true,
    vehicle_id: true,
    brand: true,
    year: true,
    vehicle_type: true,
    tank_manufacture_year: true,
    chassis_number: true,
    engine_number: true,
    fuel_type: true,
    hazmat_permit_number: true,
    pressure_vessel_certificate: true,
    psv_certificate: true,
    stnk_expires_at: true,
    tank_keur_expires_at: true,
    head_keur_expires_at: true,
    tank_disnaker_expires_at: true,
    tank_expires_at: true,
    tank_coi_expires_at: true,
    hazmat_expires_at: true,
    migas_expires_at: true,
    psv_expires_at: true,
    psv_coi_expires_at: true,
    head_truck_expires_at: true,
    is_active: true,
    created_at: true,
    updated_at: true,
  } satisfies Prisma.VehicleDocumentSelect;

  private readonly documentDetailSelect = {
    ...this.documentSelect,
    vehicle: {
      select: {
        id: true,
        fleet_code: true,
        plate_number: true,
        current_plate_number: true,
        regional_id: true,
        terminal_id: true,
        status: true,
      },
    },
  } satisfies Prisma.VehicleDocumentSelect;

  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PrismaPaginationService,
    private readonly vehiclesService: VehiclesService,
  ) {}

  findAll(query: FindVehicleDocumentDto) {
    const where: Prisma.VehicleDocumentWhereInput = {
      is_active: true,
      ...(query.q
        ? {
            OR: [
              { brand: { contains: query.q, mode: 'insensitive' } },
              { chassis_number: { contains: query.q, mode: 'insensitive' } },
              { engine_number: { contains: query.q, mode: 'insensitive' } },
              {
                vehicle: {
                  OR: [
                    { fleet_code: { contains: query.q, mode: 'insensitive' } },
                    { plate_number: { contains: query.q, mode: 'insensitive' } },
                  ],
                },
              },
            ],
          }
        : {}),
    };

    return this.pagination.paginate(
      this.prisma.vehicleDocument,
      {
        where,
        orderBy: { created_at: 'desc' },
        select: this.documentSelect,
      },
      {
        page: query.page,
        perPage: query.per_page,
        path: API_PATHS.VEHICLE_DOCUMENTS,
        entity: VehicleDocument,
      },
      query as Record<string, unknown>,
    );
  }

  findAvailableVehicles() {
    return this.vehiclesService.findAvailableForDocuments();
  }

  async findOne(id: number) {
    const document = await this.prisma.vehicleDocument.findUnique({
      where: { id },
      select: this.documentDetailSelect,
    });

    if (!document) {
      throw new NotFoundException('Vehicle document not found');
    }

    return document satisfies VehicleDocumentDetail;
  }

  async create(dto: CreateVehicleDocumentDto) {
    await this.assertVehicleAvailable(dto.vehicle_id);

    return this.prisma.vehicleDocument.create({
      data: this.buildCreateData(dto),
      select: this.documentDetailSelect,
    });
  }

  async update(id: number, dto: UpdateVehicleDocumentDto) {
    await this.findOne(id);

    if (dto.vehicle_id !== undefined) {
      throw new BadRequestException('vehicle_id cannot be changed');
    }

    return this.prisma.vehicleDocument.update({
      where: { id },
      data: this.buildUpdateData(dto),
      select: this.documentDetailSelect,
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    await this.prisma.vehicleDocument.delete({ where: { id } });
    return { msg: 'ok' };
  }

  private async assertVehicleAvailable(vehicleId: number) {
    const vehicle = await this.prisma.vehicle.findUnique({
      where: { id: vehicleId },
      select: {
        is_active: true,
        status: true,
        vehicleDocument: { select: { id: true } },
      },
    });

    if (!vehicle || !vehicle.is_active || vehicle.status !== 'ACTIVE') {
      throw new ConflictException('Vehicle not found or not active');
    }

    if (vehicle.vehicleDocument) {
      throw new ConflictException('Vehicle already has a document record');
    }
  }

  private buildCreateData(dto: CreateVehicleDocumentDto): Prisma.VehicleDocumentCreateInput {
    return {
      vehicle: { connect: { id: dto.vehicle_id } },
      brand: this.trimOptional(dto.brand),
      year: this.trimOptional(dto.year),
      vehicle_type: this.trimOptional(dto.vehicle_type),
      tank_manufacture_year: this.trimOptional(dto.tank_manufacture_year),
      chassis_number: this.trimOptional(dto.chassis_number),
      engine_number: this.trimOptional(dto.engine_number),
      fuel_type: this.trimOptional(dto.fuel_type),
      hazmat_permit_number: this.trimOptional(dto.hazmat_permit_number),
      pressure_vessel_certificate: this.trimOptional(dto.pressure_vessel_certificate),
      psv_certificate: this.trimOptional(dto.psv_certificate),
      stnk_expires_at: this.parseDate(dto.stnk_expires_at),
      tank_keur_expires_at: this.parseDate(dto.tank_keur_expires_at),
      head_keur_expires_at: this.parseDate(dto.head_keur_expires_at),
      tank_disnaker_expires_at: this.parseDate(dto.tank_disnaker_expires_at),
      tank_expires_at: this.parseDate(dto.tank_expires_at),
      tank_coi_expires_at: this.parseDate(dto.tank_coi_expires_at),
      hazmat_expires_at: this.parseDate(dto.hazmat_expires_at),
      migas_expires_at: this.parseDate(dto.migas_expires_at),
      psv_expires_at: this.parseDate(dto.psv_expires_at),
      psv_coi_expires_at: this.parseDate(dto.psv_coi_expires_at),
      head_truck_expires_at: this.parseDate(dto.head_truck_expires_at),
      is_active: dto.is_active ?? true,
    };
  }

  private buildUpdateData(dto: UpdateVehicleDocumentDto): Prisma.VehicleDocumentUpdateInput {
    const data: Prisma.VehicleDocumentUpdateInput = {};

    if (dto.brand !== undefined) data.brand = this.trimOptional(dto.brand);
    if (dto.year !== undefined) data.year = this.trimOptional(dto.year);
    if (dto.vehicle_type !== undefined) data.vehicle_type = this.trimOptional(dto.vehicle_type);
    if (dto.tank_manufacture_year !== undefined) {
      data.tank_manufacture_year = this.trimOptional(dto.tank_manufacture_year);
    }
    if (dto.chassis_number !== undefined) data.chassis_number = this.trimOptional(dto.chassis_number);
    if (dto.engine_number !== undefined) data.engine_number = this.trimOptional(dto.engine_number);
    if (dto.fuel_type !== undefined) data.fuel_type = this.trimOptional(dto.fuel_type);
    if (dto.hazmat_permit_number !== undefined) {
      data.hazmat_permit_number = this.trimOptional(dto.hazmat_permit_number);
    }
    if (dto.pressure_vessel_certificate !== undefined) {
      data.pressure_vessel_certificate = this.trimOptional(dto.pressure_vessel_certificate);
    }
    if (dto.psv_certificate !== undefined) data.psv_certificate = this.trimOptional(dto.psv_certificate);
    if (dto.stnk_expires_at !== undefined) data.stnk_expires_at = this.parseDate(dto.stnk_expires_at);
    if (dto.tank_keur_expires_at !== undefined) {
      data.tank_keur_expires_at = this.parseDate(dto.tank_keur_expires_at);
    }
    if (dto.head_keur_expires_at !== undefined) {
      data.head_keur_expires_at = this.parseDate(dto.head_keur_expires_at);
    }
    if (dto.tank_disnaker_expires_at !== undefined) {
      data.tank_disnaker_expires_at = this.parseDate(dto.tank_disnaker_expires_at);
    }
    if (dto.tank_expires_at !== undefined) data.tank_expires_at = this.parseDate(dto.tank_expires_at);
    if (dto.tank_coi_expires_at !== undefined) {
      data.tank_coi_expires_at = this.parseDate(dto.tank_coi_expires_at);
    }
    if (dto.hazmat_expires_at !== undefined) data.hazmat_expires_at = this.parseDate(dto.hazmat_expires_at);
    if (dto.migas_expires_at !== undefined) data.migas_expires_at = this.parseDate(dto.migas_expires_at);
    if (dto.psv_expires_at !== undefined) data.psv_expires_at = this.parseDate(dto.psv_expires_at);
    if (dto.psv_coi_expires_at !== undefined) {
      data.psv_coi_expires_at = this.parseDate(dto.psv_coi_expires_at);
    }
    if (dto.head_truck_expires_at !== undefined) {
      data.head_truck_expires_at = this.parseDate(dto.head_truck_expires_at);
    }
    if (dto.is_active !== undefined) data.is_active = dto.is_active;

    return data;
  }

  private trimOptional(value?: string): string | null {
    if (value === undefined) return null;
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  private parseDate(value?: string): Date | null {
    return value ? new Date(value) : null;
  }
}
