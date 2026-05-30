import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { TypeOrmModule } from '@nestjs/typeorm';
import { join } from 'path';
import { AboutModule } from './about/about.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { BlogModule } from './blog/blog.module';
import { CategoryModule } from './category/category.module';
import { AppConfig } from './common/config';
import { ImageModule } from './image/image.module';
import { NotificationModule } from './notification/notification.module';
import { PolicyModule } from './policy/policy.module';
import { ProductModule } from './product/product.module';
import { SearchModule } from './search/search.module';
import { SiteConfigModule } from './site-config/site-config.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ServeStaticModule.forRoot(
      {
        rootPath: join(__dirname, '..', 'public'),
        serveRoot: '/public',
      },
      {
        rootPath: join(__dirname, '..', 'client'),
      },
    ),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        return {
          type: 'mysql',
          url: configService.get<string>(AppConfig.mysql.url),

          // 🔑 QUAN TRỌNG
          charset: 'utf8mb4',

          // optional nhưng nên có
          collation: 'utf8mb4_unicode_ci', // entities: [__dirname + '/**/entities/*.{ts,js}'],
          autoLoadEntities: true,
          synchronize: true,
          // subscribers: [
          //   __dirname + '/database/subscribers/**/*.subscriber{.ts,.js}',
          // ],
        };
      },
    }),
    SiteConfigModule,
    ProductModule,
    AuthModule,
    ImageModule,
    CategoryModule,
    BlogModule,
    PolicyModule,
    NotificationModule,
    AboutModule,
    SearchModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
