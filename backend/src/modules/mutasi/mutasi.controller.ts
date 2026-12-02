import {
  BadRequestException,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { FastifyRequest } from 'fastify';
import { PERMISSIONS } from '../../common/constants/permissions.constant';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { FindMutasiVehicleDto, LepasBanDto, PasangBanDto } from './dto/mutasi.dto';
import { MutasiService, MutasiUploadFiles } from './mutasi.service';

@ApiTags('Mutasi')
@ApiBearerAuth('token')
@Controller('')
export class MutasiController {
  constructor(private readonly mutasiService: MutasiService) {}

  @Get()
  @Permissions(PERMISSIONS.MUTASI.READ)
  findAll(@Query() query: FindMutasiVehicleDto) {
    return this.mutasiService.findAll(query);
  }

  @Get('logs/:logId/print')
  @Permissions(PERMISSIONS.MUTASI.READ)
  printLog(@Param('logId', ParseIntPipe) logId: number) {
    return this.mutasiService.printLog(logId);
  }

  @Get(':vehicleId')
  @Permissions(PERMISSIONS.MUTASI.READ)
  findOne(@Param('vehicleId', ParseIntPipe) vehicleId: number) {
    return this.mutasiService.findOne(vehicleId);
  }

  @Post(':vehicleId/pasang')
  @Permissions(PERMISSIONS.MUTASI.MOUNT)
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiBody({ type: PasangBanDto })
  async pasang(
    @Param('vehicleId', ParseIntPipe) vehicleId: number,
    @Req() req: FastifyRequest,
    @CurrentUser() user: JwtPayload,
  ) {
    const { dto, files } = await this.parseActionRequest<PasangBanDto>(req);
    return this.mutasiService.pasang(vehicleId, dto, user, files);
  }

  @Post(':vehicleId/lepas')
  @Permissions(PERMISSIONS.MUTASI.UNMOUNT)
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiBody({ type: LepasBanDto })
  async lepas(
    @Param('vehicleId', ParseIntPipe) vehicleId: number,
    @Req() req: FastifyRequest,
    @CurrentUser() user: JwtPayload,
  ) {
    const { dto, files } = await this.parseActionRequest<LepasBanDto>(req);
    return this.mutasiService.lepas(vehicleId, dto, user, files);
  }

  private async parseActionRequest<T extends object>(
    req: FastifyRequest,
  ): Promise<{ dto: T; files: MutasiUploadFiles }> {
    const contentType = String(req.headers['content-type'] ?? '');

    if (contentType.includes('application/json')) {
      return {
        dto: req.body as T,
        files: { photosBefore: [], photosAfter: [] },
      };
    }

    if (!contentType.includes('multipart/form-data')) {
      throw new BadRequestException('Expected multipart/form-data or application/json');
    }

    const files: MutasiUploadFiles = { photosBefore: [], photosAfter: [] };
    let payloadRaw: string | undefined;
    const fieldBag: Record<string, string> = {};

    const parts = req.parts();
    for await (const part of parts) {
      if (part.type === 'file') {
        const buffer = await part.toBuffer();
        const filename = part.filename || 'upload.jpg';
        if (!this.isAllowedImage(part.mimetype, filename)) {
          throw new BadRequestException(`Invalid image file: ${filename}`);
        }
        if (buffer.byteLength > 5 * 1024 * 1024) {
          throw new BadRequestException(`File too large (max 5MB): ${filename}`);
        }

        if (part.fieldname === 'photos_before' || part.fieldname.startsWith('photos_before')) {
          files.photosBefore.push({ buffer, filename });
          continue;
        }
        if (part.fieldname === 'photos_after' || part.fieldname.startsWith('photos_after')) {
          files.photosAfter.push({ buffer, filename });
          continue;
        }
        continue;
      }

      if (part.fieldname === 'payload') {
        payloadRaw = String(part.value);
      } else {
        fieldBag[part.fieldname] = String(part.value);
      }
    }

    let dto: T;
    if (payloadRaw) {
      try {
        dto = JSON.parse(payloadRaw) as T;
      } catch {
        throw new BadRequestException('Invalid JSON in payload field');
      }
    } else if (Object.keys(fieldBag).length > 0) {
      dto = this.coerceFields(fieldBag) as T;
    } else {
      throw new BadRequestException('Missing multipart payload or form fields');
    }

    return { dto, files };
  }

  private coerceFields(fields: Record<string, string>): Record<string, unknown> {
    const numericKeys = new Set([
      'inventory_ban_id',
      'mount_odometer_km',
      'unmount_odometer_km',
    ]);
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(fields)) {
      if (numericKeys.has(key)) {
        result[key] = Number(value);
      } else {
        result[key] = value;
      }
    }
    return result;
  }

  private isAllowedImage(mimetype: string | undefined, filename: string): boolean {
    if (mimetype?.startsWith('image/')) return true;
    return /\.(jpe?g|png|webp|gif)$/i.test(filename);
  }
}
