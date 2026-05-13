import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { UsersService } from './users/users.service';
import { UserRole } from './common/enums/user-role.enum';
import { appConfig } from './config';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const usersService = app.get(UsersService);

  const username = appConfig.seedAdmin.username;
  const password = appConfig.seedAdmin.password;
  const name = appConfig.seedAdmin.name;

  const existingUser = await usersService.findByUsername(username);
  if (!existingUser) {
    await usersService.create({
      name,
      username,
      password,
      role: UserRole.ADMIN,
    });
    // eslint-disable-next-line no-console
    console.log(`Admin creado: ${username}`);
  } else {
    // eslint-disable-next-line no-console
    console.log(`Admin ya existe: ${username}`);
  }

  await app.close();
}

void bootstrap();
