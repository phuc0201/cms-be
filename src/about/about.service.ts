import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateAboutDto } from './dto/create-about.dto';
import { UpdateAboutDto } from './dto/update-about.dto';
import { AboutCoreValue } from './entities/about-core-value.entity';
import { About } from './entities/about.entity';

@Injectable()
export class AboutService implements OnModuleInit {
  constructor(
    @InjectRepository(About)
    private readonly aboutRepository: Repository<About>,
    @InjectRepository(AboutCoreValue)
    private readonly coreValueRepository: Repository<AboutCoreValue>,
  ) {}

  async onModuleInit() {
    await this.ensureSingletonAbout();
  }

  async getAbout() {
    const about = await this.findSingletonAbout();
    const coreValues = this.sortCoreValues(about.coreValues);

    return {
      id: about.id,
      intro: about.intro ?? null,
      vision: about.vision ?? null,
      mission: about.mission ?? null,
      core_values: coreValues.map((item) => item.title),
    };
  }

  async updateAbout(updateAboutDto: UpdateAboutDto | CreateAboutDto) {
    const about = await this.findSingletonAbout();
    about.intro = updateAboutDto.intro ?? about.intro ?? null;
    about.vision = updateAboutDto.vision ?? about.vision ?? null;
    about.mission = updateAboutDto.mission ?? about.mission ?? null;

    await this.aboutRepository.save(about);

    if (updateAboutDto.core_values !== undefined) {
      await this.replaceCoreValues(about, updateAboutDto.core_values);
    }

    return this.getAbout();
  }

  private async ensureSingletonAbout() {
    const about = await this.aboutRepository.findOne({ where: { id: 1 } });

    if (!about) {
      await this.aboutRepository.save(
        this.aboutRepository.create({
          id: 1,
          intro: null,
          vision: null,
          mission: null,
        }),
      );
    }
  }

  private async findSingletonAbout() {
    await this.ensureSingletonAbout();

    const about = await this.aboutRepository.findOne({
      where: { id: 1 },
      relations: { coreValues: true },
    });

    if (!about) {
      throw new NotFoundException('About #1 not found');
    }

    about.coreValues = this.sortCoreValues(about.coreValues);
    return about;
  }

  private sortCoreValues(coreValues?: AboutCoreValue[]) {
    return (coreValues ?? []).slice().sort((a, b) => {
      const left = a.index ?? Number.MAX_SAFE_INTEGER;
      const right = b.index ?? Number.MAX_SAFE_INTEGER;

      if (left === right) {
        return a.id - b.id;
      }

      return left - right;
    });
  }

  private async replaceCoreValues(about: About, coreValues: string[]) {
    await this.coreValueRepository
      .createQueryBuilder()
      .delete()
      .from(AboutCoreValue)
      .where('about_id = :aboutId', { aboutId: about.id })
      .execute();

    if (coreValues.length === 0) {
      return;
    }

    const nextCoreValues = coreValues.map((title, index) =>
      this.coreValueRepository.create({
        title,
        index: index + 1,
        about,
      }),
    );

    await this.coreValueRepository.save(nextCoreValues);
  }
}
