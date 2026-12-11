import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { AdminCatalogController } from './admin.controller';
import { AdminCatalogService } from './admin.service';

@Module({
  imports: [AuthModule],
  controllers: [AdminCatalogController],
  providers: [AdminCatalogService],
  exports: [AdminCatalogService],
})
export class AdminModule {}
