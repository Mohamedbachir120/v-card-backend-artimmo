// src/features/auth/auth.service.ts
import bcrypt from 'bcryptjs';
import { FastifyInstance } from 'fastify';
import { AuthRepository } from './auth.repository';
import { RegisterDto, LoginDto, AuthResponse } from './auth.schema';
import { ConflictError, UnauthorizedError } from '../../shared/errors/AppError';
import { env } from '../../config/env';
import { JwtPayload } from '../../shared/middleware/authenticate';

export class AuthService {
  private readonly repo: AuthRepository;

  constructor(private readonly fastify: FastifyInstance) {
    this.repo = new AuthRepository();
  }

  async register(dto: RegisterDto): Promise<AuthResponse> {
    const exists = await this.repo.existsByEmail(dto.email);
    if (exists) {
      throw new ConflictError('Email is already registered');
    }

    const hashedPassword = await bcrypt.hash(dto.password, env.BCRYPT_ROUNDS);
    const user = await this.repo.create({
      name: dto.name,
      email: dto.email,
      password: hashedPassword,
    });

    const token = this.signToken({ userId: user.id, email: user.email });

    return {
      user: { id: user.id, name: user.name, email: user.email },
      token,
    };
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const user = await this.repo.findByEmail(dto.email);

    // Constant-time check to prevent user enumeration
    const dummyHash = '$2a$12$invalidhashfortimingprotection000000000000000000000000';
    const passwordMatch = user
      ? await bcrypt.compare(dto.password, user.password)
      : await bcrypt.compare(dto.password, dummyHash);

    if (!user || !passwordMatch) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const token = this.signToken({ userId: user.id, email: user.email });

    return {
      user: { id: user.id, name: user.name, email: user.email },
      token,
    };
  }

  async getProfile(userId: number) {
    const user = await this.repo.findById(userId);
    if (!user) throw new UnauthorizedError('User not found');
    return user;
  }

  private signToken(payload: JwtPayload): string {
    return this.fastify.jwt.sign(payload, {
      expiresIn: env.JWT_EXPIRES_IN,
    } as object);
  }
}