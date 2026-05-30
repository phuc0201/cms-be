import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AboutController } from './about.controller';
import { AboutService } from './about.service';
import { AboutCoreValue } from './entities/about-core-value.entity';
import { About } from './entities/about.entity';

@Module({
  imports: [TypeOrmModule.forFeature([About, AboutCoreValue])],
  controllers: [AboutController],
  providers: [AboutService],
})
export class AboutModule {}
