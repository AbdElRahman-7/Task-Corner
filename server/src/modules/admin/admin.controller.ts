import { Body, Controller, Delete, Get, Param, Post, Put, Req, Res, UseGuards } from '@nestjs/common';
import { type Response } from 'express';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AdminGuard } from '../../common/guards/admin.guard';
import { AdminService } from './admin.service';
import {
  AdminBulkDeleteUsersDto,
  AdminCreateUserDto,
  AdminSendInviteDto,
  AdminUpdateUserBoardRoleDto,
  AdminUpdateUserDto,
} from './dto/admin.dto';

@Controller('admin')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('users')
  async listUsers() {
    return this.adminService.listUsers();
  }

  @Post('users')
  async createUser(@Body() body: AdminCreateUserDto) {
    return this.adminService.createUser(body);
  }

  @Post('invite')
  async sendInvite(@Body() body: AdminSendInviteDto, @Req() req: any, @Res() res: Response) {
    const origin = req.get('origin');
    const result = await this.adminService.sendInvite(body.email, origin);
    // Existing invitations return 200; newly created invitations return 201.
    const status = result.alreadyExists ? 200 : 201;
    return res.status(status).json(result);
  }

  // Register the bulk route before the parameterized user route.
  @Delete('users/bulk')
  async bulkDeleteUsers(@Body() body: AdminBulkDeleteUsersDto) {
    return this.adminService.bulkDeleteUsers(body.ids);
  }

  @Delete('users/:id')
  async deleteUser(@Param('id') id: string) {
    return this.adminService.deleteUser(id);
  }

  @Put('users/:id')
  async updateUser(@Param('id') id: string, @Body() body: AdminUpdateUserDto) {
    return this.adminService.updateUser(id, body);
  }

  @Get('users/:id/boards')
  async getUserBoards(@Param('id') id: string) {
    return this.adminService.getUserBoards(id);
  }

  @Put('users/:id/boards/:boardId/role')
  async updateUserBoardRole(
    @Param('id') id: string,
    @Param('boardId') boardId: string,
    @Body() body: AdminUpdateUserBoardRoleDto,
  ) {
    return this.adminService.updateUserBoardRole(id, boardId, body.role);
  }
}
