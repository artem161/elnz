import { IsString, MinLength } from 'class-validator';

export class RegisterInputDto {
  @IsString()
  username!: string;

  @IsString()
  displayName!: string;

  @IsString()
  @MinLength(6)
  password!: string;
}

export class LoginInputDto {
  @IsString()
  username!: string;

  @IsString()
  password!: string;
}

export type TokenResponseDto = { token: string };


