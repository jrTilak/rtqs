import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AppEnvDto } from './dto/env.dto.js';

@Injectable()
export class EnvService {
  constructor(
    @Inject(ConfigService)
    private readonly config: ConfigService<AppEnvDto, true>,
  ) {}

  get<K extends keyof AppEnvDto>(key: K): AppEnvDto[K] {
    return this.config.get<AppEnvDto[K]>(key);
  }
}
