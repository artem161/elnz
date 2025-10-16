import { IsOptional, IsString, MinLength } from 'class-validator';
import type { User } from '../../../core/users/entities/User.js';

export type MeResponseDto = {
  id: number;
  username: string;
  displayName: string;
  createdAt: string;
};

export class UpdateMeInputDto {
  @IsOptional()
  @IsString()
  displayName?: string;

  @IsOptional()
  @IsString()
  @MinLength(6)
  password?: string;
}

export function toMeResponseDto(user: User): MeResponseDto {
  return {
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    createdAt: user.createdAt,
  };
}


