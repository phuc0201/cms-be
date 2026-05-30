import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe, Post,
  Put,
  UseGuards
} from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CreatePolicyDto } from './dto/create-policy.dto';
import { UpdatePolicyDto } from './dto/update-policy.dto';
import { PolicyService } from './policy.service';

@Controller()
export class PolicyController {
  constructor(private readonly policyService: PolicyService) { }

  @Get('policies')
  findAll() {
    return this.policyService.findAll();
  }

  @Get('policies/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.policyService.findOne(id);
  }

  @Post('admin/policies')
  @UseGuards(JwtAuthGuard)
  create(@Body() dto: CreatePolicyDto) {
    return this.policyService.create(dto);
  }

  @Get('admin/policies')
  @UseGuards(JwtAuthGuard)
  findAllAdmin() {
    return this.policyService.findAll();
  }

  @Get('admin/policies/:id')
  @UseGuards(JwtAuthGuard)
  findOneAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.policyService.findOne(id);
  }

  @Put('admin/policies/:id')
  @UseGuards(JwtAuthGuard)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePolicyDto) {
    return this.policyService.update(id, dto);
  }

  @Delete('admin/policies/:id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.policyService.remove(id);
  }
}
