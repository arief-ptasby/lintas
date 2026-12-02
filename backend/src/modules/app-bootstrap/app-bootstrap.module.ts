import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthModule } from '../auth/auth.module';
import { AppBootstrapController } from './app-bootstrap.controller';

@Module({
  imports: [AuthModule, JwtModule.register({})],
  controllers: [AppBootstrapController],
})
export class AppBootstrapModule {}
