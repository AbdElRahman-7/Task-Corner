import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { createHash, randomBytes } from 'crypto';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Board, BoardDocument } from '../boards/schemas/board.schema';
import { Invite, InviteDocument } from '../boards/schemas/invite.schema';
import { UsersService } from '../users/users.service';
import { User, UserDocument } from '../users/schemas/user.schema';
import sendEmail from '../../common/utils/email.util';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    @InjectModel(Board.name) private readonly boardModel: Model<BoardDocument>,
    @InjectModel(Invite.name) private readonly inviteModel: Model<InviteDocument>,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async register(username: string, email: string, password: string) {
    if (process.env.NODE_ENV === 'production' && (!process.env.EMAIL_USER || !process.env.EMAIL_PASS)) {
      throw new ServiceUnavailableException('Email delivery is not configured');
    }
    this.authBaseUrl();
    if (!username || !email) {
      throw new BadRequestException('Username and email are required');
    }

    const existingEmail = await this.usersService.findByEmail(email);
    if (existingEmail) {
      throw new ConflictException('Email already taken');
    }

    const existingUsername = await this.usersService.findByUsername(username);
    if (existingUsername) {
      throw new ConflictException('Username already taken');
    }

    const normalizedEmail = email.trim().toLowerCase();
    const verificationToken = randomBytes(32).toString('hex');
    await this.usersService.create({
      username: username.trim(),
      email: normalizedEmail,
      password,
      emailVerified: false,
      emailVerificationTokenHash: this.hashToken(verificationToken),
      emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });
    await this.sendVerificationEmail(normalizedEmail, verificationToken);
    return {
      message: 'Check your email for a verification link.',
      ...(process.env.NODE_ENV === 'test' ? { verificationToken } : {}),
    };
  }

  async login(email: string, password: string) {
    const user = await this.usersService.validateUser(email, password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    if (user.status === 'disabled') {
      throw new ForbiddenException('This account is disabled');
    }
    if (!user.emailVerified) {
      throw new ForbiddenException('Verify your email before signing in');
    }

    // Add the user to boards where they have a pending invitation.
    const userId = new Types.ObjectId(user._id);
    await this.processPendingInvites(user.email, userId);

    const payload = { sub: user._id, id: user._id, email: user.email, tokenVersion: user.tokenVersion ?? 0 };
    const token = this.jwtService.sign(payload);

    return {
      _id: user._id,
      username: user.username,
      email: user.email,
      token,
    };
  }

  async verifyEmail(token: string) {
    const user = await this.userModel
      .findOneAndUpdate(
        {
          emailVerificationTokenHash: this.hashToken(token),
          emailVerificationExpires: { $gt: new Date() },
        },
        {
          $set: { emailVerified: true },
          $unset: { emailVerificationTokenHash: 1, emailVerificationExpires: 1 },
        },
        { new: true },
      )
      .exec();
    if (!user) {
      throw new BadRequestException('Verification link is invalid or expired');
    }

    const userId = new Types.ObjectId(user._id);
    await this.processPendingInvites(user.email, userId);
    return this.createAuthenticatedUser(user);
  }

  async resendVerification(email: string) {
    const user = await this.usersService.findByEmail(email.trim().toLowerCase());
    if (user && !user.emailVerified) {
      const token = randomBytes(32).toString('hex');
      try {
        await this.sendVerificationEmail(user.email, token);
        user.emailVerificationTokenHash = this.hashToken(token);
        user.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
        await user.save();
      } catch {
        // Keep the response generic so SMTP failures cannot expose account existence.
      }
      if (process.env.NODE_ENV === 'test') return { message: 'If the account needs verification, a link was sent.', verificationToken: token };
    }
    return { message: 'If the account needs verification, a link was sent.' };
  }

  async requestPasswordReset(email: string) {
    const user = await this.usersService.findByEmail(email.trim().toLowerCase());
    if (user?.emailVerified && user.status !== 'disabled') {
      const token = randomBytes(32).toString('hex');
      const resetUrl = this.authLink('reset-password', token);
      try {
        await sendEmail({
          email: user.email,
          subject: 'Reset your TaskCorner password',
          message: `Use this link within 30 minutes to reset your password: ${resetUrl}`,
          html: `<p>Use the link below within 30 minutes to reset your TaskCorner password.</p><p><a href="${resetUrl}">Reset password</a></p>`,
        });
        user.passwordResetTokenHash = this.hashToken(token);
        user.passwordResetExpires = new Date(Date.now() + 30 * 60 * 1000);
        await user.save();
      } catch {
        // Keep the response generic so SMTP failures cannot expose account existence.
      }
      if (process.env.NODE_ENV === 'test') return { message: 'If the account exists, a reset link was sent.', resetToken: token };
    }
    return { message: 'If the account exists, a reset link was sent.' };
  }

  async resetPassword(token: string, password: string) {
    const user = await this.userModel
      .findOneAndUpdate(
        {
          passwordResetTokenHash: this.hashToken(token),
          passwordResetExpires: { $gt: new Date() },
        },
        { $unset: { passwordResetTokenHash: 1, passwordResetExpires: 1 } },
        { new: true },
      )
      .exec();
    if (!user) {
      throw new BadRequestException('Reset link is invalid or expired');
    }

    user.password = password;
    user.tokenVersion = (user.tokenVersion ?? 0) + 1;
    await user.save();
    return { message: 'Password reset successfully. Sign in with your new password.' };
  }

  private createAuthenticatedUser(user: UserDocument) {
    const payload = {
      sub: user._id,
      id: user._id,
      email: user.email,
      tokenVersion: user.tokenVersion ?? 0,
    };
    return {
      _id: user._id,
      username: user.username,
      email: user.email,
      token: this.jwtService.sign(payload),
    };
  }

  private hashToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }

  private authLink(path: 'verify-email' | 'reset-password', token: string) {
    const baseUrl = this.authBaseUrl();
    return `${baseUrl}/main/auth/${path}?token=${encodeURIComponent(token)}`;
  }

  private authBaseUrl() {
    const configuredUrl = process.env.AUTH_CLIENT_URL?.trim();
    if (process.env.NODE_ENV === 'production' && !configuredUrl) {
      throw new ServiceUnavailableException('The public client URL is not configured');
    }

    const baseUrl = (configuredUrl || process.env.CLIENT_URL?.split(',')[0].trim() || 'http://localhost:3000').replace(/\/$/, '');
    if (process.env.NODE_ENV === 'production' && !baseUrl.startsWith('https://')) {
      throw new ServiceUnavailableException('The public client URL must use HTTPS');
    }
    return baseUrl;
  }

  private sendVerificationEmail(email: string, token: string) {
    const verificationUrl = this.authLink('verify-email', token);
    return sendEmail({
      email,
      subject: 'Verify your TaskCorner email',
      message: `Verify your email within 24 hours: ${verificationUrl}`,
      html: `<p>Verify your email within 24 hours to activate your TaskCorner account.</p><p><a href="${verificationUrl}">Verify email</a></p>`,
    });
  }

  private async processPendingInvites(email: string, userId: Types.ObjectId) {
    const invites = await this.inviteModel.find({ email, status: 'pending' }).exec();

    for (const invite of invites) {
      if (invite.boardId) {
        const board = await this.boardModel.findById(invite.boardId).exec();
        if (board) {
          if (!Array.isArray(board.members)) board.members = [] as any;
          if (!board.members.some((m: any) => m.user?.toString() === userId.toString())) {
            (board as any).members.push({ user: userId, role: invite.role || 'viewer' });
            await board.save();
          }
        }
      }
      invite.status = 'accepted' as any;
      await invite.save();
    }
  }
}
