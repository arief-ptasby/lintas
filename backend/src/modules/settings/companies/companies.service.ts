import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { API_PATHS } from '../../../common/constants/api-paths.constant';
import { PrismaPaginationService } from '../../../core/prisma/prisma-pagination.service';
import { PrismaService } from '../../../core/prisma/prisma.service';
import { CreateCompanyDto, FindCompanyDto, UpdateCompanyDto } from './dto/company.dto';
import { Company, CompanyDetail } from './entities/company.entity';

@Injectable()
export class CompaniesService {
  private readonly companySelect = {
    id: true,
    code: true,
    name: true,
    ownership_type: true,
    is_active: true,
    created_at: true,
    updated_at: true,
  } satisfies Prisma.CompanySelect;

  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PrismaPaginationService,
  ) {}

  findAll(query: FindCompanyDto) {
    const where: Prisma.CompanyWhereInput = {
      is_active: true,
      ...(query.ownership_type ? { ownership_type: query.ownership_type } : {}),
      ...(query.q
        ? {
            OR: [
              { code: { contains: query.q, mode: 'insensitive' } },
              { name: { contains: query.q, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    return this.pagination.paginate(
      this.prisma.company,
      {
        where,
        orderBy: { created_at: 'desc' },
        select: this.companySelect,
      },
      {
        page: query.page,
        perPage: query.per_page,
        path: API_PATHS.SETTINGS.COMPANIES,
        entity: Company,
      },
      query as Record<string, unknown>,
    );
  }

  async findOne(id: number) {
    const company = await this.prisma.company.findUnique({
      where: { id },
      select: this.companySelect,
    });

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    const vehicleCount = await this.prisma.vehicle.count({ where: { company_id: id } });

    return { ...company, vehicle_count: vehicleCount } satisfies CompanyDetail;
  }

  async create(dto: CreateCompanyDto) {
    await this.assertCodeUnique(dto.code.trim().toUpperCase());

    return this.prisma.company.create({
      data: {
        code: dto.code.trim().toUpperCase(),
        name: dto.name.trim(),
        ownership_type: dto.ownership_type,
        is_active: dto.is_active ?? true,
      },
      select: this.companySelect,
    });
  }

  async update(id: number, dto: UpdateCompanyDto) {
    const current = await this.findOne(id);

    if (dto.code !== undefined) {
      const code = dto.code.trim().toUpperCase();
      if (code !== current.code) {
        await this.assertCodeUnique(code, id);
      }
    }

    const data: Prisma.CompanyUpdateInput = {};
    if (dto.code !== undefined) data.code = dto.code.trim().toUpperCase();
    if (dto.name !== undefined) data.name = dto.name.trim();
    if (dto.ownership_type !== undefined) data.ownership_type = dto.ownership_type;
    if (dto.is_active !== undefined) data.is_active = dto.is_active;

    return this.prisma.company.update({
      where: { id },
      data,
      select: this.companySelect,
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    const vehicleCount = await this.prisma.vehicle.count({ where: { company_id: id } });
    if (vehicleCount > 0) {
      throw new ConflictException('Company is assigned to vehicles');
    }

    await this.prisma.company.delete({ where: { id } });
    return { msg: 'ok' };
  }

  private async assertCodeUnique(code: string, excludeId?: number) {
    const existing = await this.prisma.company.findUnique({
      where: { code },
      select: { id: true },
    });

    if (existing && existing.id !== excludeId) {
      throw new ConflictException('Company code already exists');
    }
  }
}
