import {config} from '@/config';
import {CreateUserDto} from '@dtos/users.dto';
import {HttpException} from '@exceptions/HttpException';
import {LoginType} from 'tset-sharedlib/shared.types';
import UserService from '../user.service';

import {checkPassword} from '@/utils/auth_utils';
import {checkEmail, checkUserName} from '@/utils/user.utils';

import AuthValidatorService from '../_interfaces/auth_validator.service';
import {storedSecretMatches} from '@/utils/stored_password';
import {UserRepo} from '@/db/user.repo';
import User from 'tset-sharedlib/schemas/public/User';

class OpenAuthValidatorService implements AuthValidatorService {
  private userService = new UserService();
  private users = new UserRepo();

  async validateUserCredentialsForRegistration(userData: CreateUserDto) {
    // Nobody signs in with Google or Apple here, so a sent id is nobody's (SEC-45).
    userData.loginId = undefined;
    if (userData.loginType == LoginType.internal) {
      if (!userData.username) {
        throw new HttpException(400, 'Username is required');
      }
      userData.username = userData.username.toLowerCase();
      checkUserName(userData.username);
      // A personal server sends no mail, so an email has no use there and is optional (HAT-1027).
      // Stored as absent rather than '': the column is unique, and two '' would collide.
      if (!userData.email && config.privateServer) {
        delete userData.email;
      } else {
        checkEmail(userData.email);
      }
      checkPassword(userData.password);
      await this.userService._checkUsernameExists(userData.username);
    } else {
      throw new Error('Invalid login type:' + userData.loginType);
    }
  }

  async validateUserCredentials(userData: CreateUserDto): Promise<{user: User; verified: boolean}> {
    let user: User = null;
    let verified = false;
    if (userData.loginType == LoginType.internal) {
      if (!userData.password) throw new HttpException(400, 'Password is missing');

      user = await this.users.findByUsername(userData.username.toLowerCase());
      if (!user) {
        user = await this.users.findByEmail(userData.email || userData.username);
      }

      if (!user) {
        throw new HttpException(409, `Login failed`);
      }

      const isPasswordMatching: boolean = await storedSecretMatches(user.password, userData.password);
      if (!isPasswordMatching) throw new HttpException(409, 'Password is not matching');
      else {
        verified = true;
      }
    } else {
      throw new HttpException(400, 'Invalid login type');
    }
    return {user: user, verified};
  }
}

export default OpenAuthValidatorService;
