import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { FastifyRequest } from 'fastify';
import { PERMISSIONS } from '../../common/constants/permissions.constant';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import {
  ApproveRotasiDto,
  CancelRotasiDto,
  CreateRotasiDto,
  FindEligibleVehicleDto,
  FindRotasiDto,
  RejectRotasiDto,
  UpdateRotasiDto,
} from './dto/rotasi.dto';
import { CreateRotasiFiles, RotasiService } from './rotasi.service';

@ApiTags('Rotasi Ban')
@ApiBearerAuth('token')
@Controller('')
export class RotasiController {
  constructor(private readonly rotasiService: RotasiService) {}

  @Get()
  @Permissions(PERMISSIONS.ROTASI.READ)
  findAll(@Query() query: FindRotasiDto) {
    return this.rotasiService.findAll(query);
  }

  @Get('vehicles-eligible')
  @Permissions(PERMISSIONS.ROTASI.CREATE)
  findEligibleVehicles(@Query() query: FindEligibleVehicleDto) {
    return this.rotasiService.findEligibleVehicles(query);
  }

  @Get('load-vehicle-data/:vehicleId')
  @Permissions(PERMISSIONS.ROTASI.CREATE)
  loadVehicleData(@Param('vehicleId', ParseIntPipe) vehicleId: number) {
    return this.rotasiService.loadVehicleData(vehicleId);
  }

  @Get(':id')
  @Permissions(PERMISSIONS.ROTASI.READ)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.rotasiService.findOne(id);
  }

  @Post()
  @Permissions(PERMISSIONS.ROTASI.CREATE)
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiBody({ type: CreateRotasiDto })
  async create(@Req() req: FastifyRequest, @CurrentUser() user: JwtPayload) {
    const { dto, files } = await this.parseCreateRequest(req);
    return this.rotasiService.create(dto, user, files);
  }

  @Put(':id')
  @Permissions(PERMISSIONS.ROTASI.UPDATE)
  @ApiBody({ type: UpdateRotasiDto })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRotasiDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.rotasiService.update(id, dto, user);
  }

  @Post(':id/approve')
  @Permissions(PERMISSIONS.ROTASI.APPROVE)
  approve(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ApproveRotasiDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.rotasiService.approve(id, dto, user);
  }

  @Post(':id/reject')
  @Permissions(PERMISSIONS.ROTASI.APPROVE)
  reject(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: RejectRotasiDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.rotasiService.reject(id, dto, user);
  }

  @Post(':id/cancel')
  @Permissions(PERMISSIONS.ROTASI.CANCEL)
  cancel(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CancelRotasiDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.rotasiService.cancel(id, dto, user);
  }

  private async parseCreateRequest(
    req: FastifyRequest,
  ): Promise<{ dto: CreateRotasiDto; files: CreateRotasiFiles }> {
    const contentType = String(req.headers['content-type'] ?? '');

    if (contentType.includes('application/json')) {
      return {
        dto: req.body as CreateRotasiDto,
        files: { photosBefore: [], photosAfter: [] },
      };
    }

    if (!contentType.includes('multipart/form-data')) {
      throw new BadRequestException('Expected multipart/form-data or application/json');
    }

    const files: CreateRotasiFiles = { photosBefore: [], photosAfter: [] };
    let payloadRaw: string | undefined;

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
      }
    }

    if (!payloadRaw) {
      throw new BadRequestException('Missing multipart field "payload" (JSON string)');
    }

    let dto: CreateRotasiDto;
    try {
      dto = JSON.parse(payloadRaw) as CreateRotasiDto;
    } catch {
      throw new BadRequestException('Invalid JSON in payload field');
    }

    return { dto, files };
  }

  private isAllowedImage(mimetype: string | undefined, filename: string): boolean {
    if (mimetype?.startsWith('image/')) return true;
    return /\.(jpe?g|png|webp|gif)$/i.test(filename);
  }
}
