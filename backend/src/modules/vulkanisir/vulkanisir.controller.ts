import { Body, Controller, Get, Param, ParseIntPipe, Post, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '../../common/constants/permissions.constant';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import {
  CancelVulkanisirDto,
  CreateVulkanisirDto,
  FindEligibleBanDto,
  FindVulkanisirDto,
  FinishVulkanisirDto,
  UpdateVulkanisirDto,
} from './dto/vulkanisir.dto';
import { VulkanisirService } from './vulkanisir.service';

@ApiTags('Vulkanisir')
@ApiBearerAuth('token')
@Controller('')
export class VulkanisirController {
  constructor(private readonly vulkanisirService: VulkanisirService) {}

  @Get()
  @Permissions(PERMISSIONS.VULKANISIR.READ)
  findAll(@Query() query: FindVulkanisirDto) {
    return this.vulkanisirService.findAll(query);
  }

  @Get('bans-eligible')
  @Permissions(PERMISSIONS.VULKANISIR.CREATE)
  findEligibleBans(@Query() query: FindEligibleBanDto) {
    return this.vulkanisirService.findEligibleBans(query);
  }

  @Get(':id')
  @Permissions(PERMISSIONS.VULKANISIR.READ)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.vulkanisirService.findOne(id);
  }

  @Post()
  @Permissions(PERMISSIONS.VULKANISIR.CREATE)
  @ApiBody({ type: CreateVulkanisirDto })
  create(@Body() dto: CreateVulkanisirDto, @CurrentUser() user: JwtPayload) {
    return this.vulkanisirService.create(dto, user);
  }

  @Put(':id')
  @Permissions(PERMISSIONS.VULKANISIR.UPDATE)
  @ApiBody({ type: UpdateVulkanisirDto })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateVulkanisirDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.vulkanisirService.update(id, dto, user);
  }

  @Post(':id/finish')
  @Permissions(PERMISSIONS.VULKANISIR.FINISH)
  @ApiBody({ type: FinishVulkanisirDto })
  finish(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: FinishVulkanisirDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.vulkanisirService.finish(id, dto, user);
  }

  @Post(':id/cancel')
  @Permissions(PERMISSIONS.VULKANISIR.CANCEL)
  @ApiBody({ type: CancelVulkanisirDto })
  cancel(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CancelVulkanisirDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.vulkanisirService.cancel(id, dto, user);
  }
}
