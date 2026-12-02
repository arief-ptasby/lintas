import { Body, Controller, Get, Param, ParseIntPipe, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '../../common/constants/permissions.constant';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import {
  ApproveAlihSupplyDto,
  CancelAlihSupplyDto,
  CreateAlihSupplyDto,
  FindAlihSupplyDto,
  FindEligibleVehicleDto,
  FinishAlihSupplyDto,
  RejectAlihSupplyDto,
} from './dto/alih-supply.dto';
import { AlihSupplyService } from './alih-supply.service';

@ApiTags('Alih Supply MT')
@ApiBearerAuth('token')
@Controller('')
export class AlihSupplyController {
  constructor(private readonly alihSupplyService: AlihSupplyService) {}

  @Get()
  @Permissions(PERMISSIONS.ALIH_SUPPLY.READ)
  findAll(@Query() query: FindAlihSupplyDto) {
    return this.alihSupplyService.findAll(query);
  }

  @Get('vehicles-eligible')
  @Permissions(PERMISSIONS.ALIH_SUPPLY.CREATE)
  findEligibleVehicles(@Query() query: FindEligibleVehicleDto) {
    return this.alihSupplyService.findEligibleVehicles(query);
  }

  @Get(':id')
  @Permissions(PERMISSIONS.ALIH_SUPPLY.READ)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.alihSupplyService.findOne(id);
  }

  @Post()
  @Permissions(PERMISSIONS.ALIH_SUPPLY.CREATE)
  @ApiBody({ type: CreateAlihSupplyDto })
  create(@Body() dto: CreateAlihSupplyDto, @CurrentUser() user: JwtPayload) {
    return this.alihSupplyService.create(dto, user);
  }

  @Post(':id/approve')
  @Permissions(PERMISSIONS.ALIH_SUPPLY.APPROVE)
  @ApiBody({ type: ApproveAlihSupplyDto })
  approve(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ApproveAlihSupplyDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.alihSupplyService.approve(id, dto, user);
  }

  @Post(':id/reject')
  @Permissions(PERMISSIONS.ALIH_SUPPLY.APPROVE)
  @ApiBody({ type: RejectAlihSupplyDto })
  reject(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: RejectAlihSupplyDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.alihSupplyService.reject(id, dto, user);
  }

  @Post(':id/cancel')
  @Permissions(PERMISSIONS.ALIH_SUPPLY.CANCEL)
  @ApiBody({ type: CancelAlihSupplyDto })
  cancel(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CancelAlihSupplyDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.alihSupplyService.cancel(id, dto, user);
  }

  @Post(':id/finish')
  @Permissions(PERMISSIONS.ALIH_SUPPLY.FINISH)
  @ApiBody({ type: FinishAlihSupplyDto })
  finish(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: FinishAlihSupplyDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.alihSupplyService.finish(id, dto, user);
  }
}
