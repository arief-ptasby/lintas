import {
  BadRequestException,
  Body,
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
import { MutasiUploadFiles } from '../mutasi/mutasi.service';
import {
  ApproveTireVisualCheckDto,
  CancelTireVisualCheckDto,
  CreateTireVisualCheckDto,
  FindEligibleVehicleDto,
  FindTireVisualCheckDto,
  RejectTireVisualCheckDto,
} from './dto/tire-visual-check.dto';
import { ExecuteTvcFollowUpDto } from './dto/tvc-follow-up.dto';
import {
  CreateTireVisualCheckFiles,
  TireVisualCheckService,
} from './tire-visual-check.service';
import { TvcFollowUpService } from './tvc-follow-up.service';

@ApiTags('Tire Visual Check')
@ApiBearerAuth('token')
@Controller('')
export class TireVisualCheckController {
  constructor(
    private readonly tireVisualCheckService: TireVisualCheckService,
    private readonly tvcFollowUpService: TvcFollowUpService,
  ) {}

  @Get()
  @Permissions(PERMISSIONS.TIRE_VISUAL_CHECK.READ)
  findAll(@Query() query: FindTireVisualCheckDto) {
    return this.tireVisualCheckService.findAll(query);
  }

  @Get('vehicles-eligible')
  @Permissions(PERMISSIONS.TIRE_VISUAL_CHECK.CREATE)
  findEligibleVehicles(@Query() query: FindEligibleVehicleDto) {
    return this.tireVisualCheckService.findEligibleVehicles(query);
  }

  @Get('load-vehicle-data/:vehicleId')
  @Permissions(PERMISSIONS.TIRE_VISUAL_CHECK.CREATE)
  loadVehicleData(@Param('vehicleId', ParseIntPipe) vehicleId: number) {
    return this.tireVisualCheckService.loadVehicleData(vehicleId);
  }

  @Get(':id/follow-ups')
  @Permissions(PERMISSIONS.TIRE_VISUAL_CHECK.FOLLOW_UP_READ)
  listFollowUps(@Param('id', ParseIntPipe) id: number) {
    return this.tvcFollowUpService.listByTvc(id);
  }

  @Get(':id/follow-ups/:position/options')
  @Permissions(PERMISSIONS.TIRE_VISUAL_CHECK.FOLLOW_UP_READ)
  followUpOptions(
    @Param('id', ParseIntPipe) id: number,
    @Param('position') position: string,
  ) {
    return this.tvcFollowUpService.getOptions(id, decodeURIComponent(position));
  }

  @Post(':id/follow-ups/:position/execute')
  @Permissions(PERMISSIONS.TIRE_VISUAL_CHECK.FOLLOW_UP_EXECUTE)
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiBody({ type: ExecuteTvcFollowUpDto })
  async executeFollowUp(
    @Param('id', ParseIntPipe) id: number,
    @Param('position') position: string,
    @Req() req: FastifyRequest,
    @CurrentUser() user: JwtPayload,
  ) {
    const { dto, files } = await this.parseExecuteRequest(req);
    return this.tvcFollowUpService.execute(
      id,
      decodeURIComponent(position),
      dto,
      user,
      files,
    );
  }

  @Get(':id')
  @Permissions(PERMISSIONS.TIRE_VISUAL_CHECK.READ)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.tireVisualCheckService.findOne(id);
  }

  @Post()
  @Permissions(PERMISSIONS.TIRE_VISUAL_CHECK.CREATE)
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiBody({ type: CreateTireVisualCheckDto })
  async create(@Req() req: FastifyRequest, @CurrentUser() user: JwtPayload) {
    const { dto, files } = await this.parseCreateRequest(req);
    return this.tireVisualCheckService.create(dto, user, files);
  }

  @Post(':id/approve')
  @Permissions(PERMISSIONS.TIRE_VISUAL_CHECK.APPROVE)
  approve(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ApproveTireVisualCheckDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.tireVisualCheckService.approve(id, dto, user);
  }

  @Post(':id/reject')
  @Permissions(PERMISSIONS.TIRE_VISUAL_CHECK.APPROVE)
  reject(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: RejectTireVisualCheckDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.tireVisualCheckService.reject(id, dto, user);
  }

  @Post(':id/cancel')
  @Permissions(PERMISSIONS.TIRE_VISUAL_CHECK.CANCEL)
  cancel(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CancelTireVisualCheckDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.tireVisualCheckService.cancel(id, dto, user);
  }

  private async parseExecuteRequest(
    req: FastifyRequest,
  ): Promise<{ dto: ExecuteTvcFollowUpDto; files: MutasiUploadFiles }> {
    const contentType = String(req.headers['content-type'] ?? '');

    if (contentType.includes('application/json')) {
      return {
        dto: req.body as ExecuteTvcFollowUpDto,
        files: { photosBefore: [], photosAfter: [] },
      };
    }

    if (!contentType.includes('multipart/form-data')) {
      throw new BadRequestException('Expected multipart/form-data or application/json');
    }

    const files: MutasiUploadFiles = { photosBefore: [], photosAfter: [] };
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
        if (part.fieldname.startsWith('photos_before')) {
          files.photosBefore.push({ buffer, filename });
        } else if (part.fieldname.startsWith('photos_after')) {
          files.photosAfter.push({ buffer, filename });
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

    let dto: ExecuteTvcFollowUpDto;
    try {
      dto = JSON.parse(payloadRaw) as ExecuteTvcFollowUpDto;
    } catch {
      throw new BadRequestException('Invalid JSON in payload field');
    }
    return { dto, files };
  }

  private async parseCreateRequest(
    req: FastifyRequest,
  ): Promise<{ dto: CreateTireVisualCheckDto; files: CreateTireVisualCheckFiles }> {
    const contentType = String(req.headers['content-type'] ?? '');

    if (contentType.includes('application/json')) {
      return {
        dto: req.body as CreateTireVisualCheckDto,
        files: { fotoBan: new Map(), photosUmum: [] },
      };
    }

    if (!contentType.includes('multipart/form-data')) {
      throw new BadRequestException('Expected multipart/form-data or application/json');
    }

    const files: CreateTireVisualCheckFiles = {
      fotoBan: new Map(),
      photosUmum: [],
    };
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

        if (part.fieldname === 'photos_umum' || part.fieldname.startsWith('photos_umum')) {
          files.photosUmum.push({ buffer, filename });
          continue;
        }

        const match = /^foto_ban\[(.+)\]$/.exec(part.fieldname);
        if (match) {
          files.fotoBan.set(match[1], { buffer, filename });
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

    let dto: CreateTireVisualCheckDto;
    try {
      dto = JSON.parse(payloadRaw) as CreateTireVisualCheckDto;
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
