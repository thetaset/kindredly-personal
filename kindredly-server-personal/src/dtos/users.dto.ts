import {IsBoolean, IsEmail, IsObject, IsOptional, IsString} from 'class-validator';
import {LoginType, UserType} from 'tset-sharedlib/shared.types';

export class CreateUserDto {
  /**
   * Whether Google or Apple verified `email` (SEC-26). Set only by the server's provider check, never
   * read from a request: the request validation refuses a sent one, as it has no validator. `declare`,
   * so instances don't carry the field and fail that same check.
   */
  declare emailVerified?: boolean;

  @IsOptional()
  public username: string;

  @IsOptional()
  @IsEmail()
  public email?: string;

  @IsOptional()
  public displayedName?: string;

  @IsOptional()
  @IsObject()
  public refData?: Record<string, any>;

  @IsOptional()
  public password: string;

  @IsOptional()
  public serverCopyOfPassword?: string;

  @IsOptional()
  @IsString()
  public loginType: LoginType;

  /** Set by the server's Google or Apple check. A sent one is accepted and ignored (SEC-45). */
  @IsOptional()
  @IsString()
  public loginId?: string;

  @IsOptional()
  @IsObject()
  public loginPayload?: Record<string, any>;

  @IsOptional()
  @IsObject()
  public additionalInfo?: Record<string, any>;

  @IsOptional()
  @IsObject()
  public inviteVerification?: Record<string, any>;

  @IsOptional()
  @IsObject()
  public otherSettings?: Record<string, any>;

  @IsOptional()
  @IsString()
  public type?: UserType;

  @IsOptional()
  @IsString()
  public recaptchaToken?: string;

  @IsOptional()
  @IsObject()
  public clientInfoData?: Record<string, any>;

  @IsOptional()
  @IsBoolean()
  public deferEncryptionBackup?: boolean;
}
