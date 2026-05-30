import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Image } from '../image/entities/image.entity';
import { CreatePolicyDto } from './dto/create-policy.dto';
import { UpdatePolicyDto } from './dto/update-policy.dto';
import { Policy } from './entities/policy.entity';

@Injectable()
export class PolicyService {
  constructor(
    @InjectRepository(Policy)
    private readonly policyRepository: Repository<Policy>,
    @InjectRepository(Image)
    private readonly imageRepository: Repository<Image>,
  ) {}

  create(dto: CreatePolicyDto) {
    return this.policyRepository.save(this.policyRepository.create(dto));
  }

  async findAll() {
    const policies = await this.policyRepository.find({
      select: {
        id: true,
        title: true,
      },
      order: { id: 'DESC' },
    });

    return this.attachPolicyImages(policies);
  }

  async findOne(id: number) {
    const policy = await this.findPolicyEntityOrThrow(id);
    const [policyWithImages] = await this.attachPolicyImages([policy]);
    return policyWithImages;
  }

  async update(id: number, dto: UpdatePolicyDto) {
    const policy = await this.findPolicyEntityOrThrow(id);
    Object.assign(policy, dto);
    return this.policyRepository.save(policy);
  }

  async remove(id: number) {
    const policy = await this.findPolicyEntityOrThrow(id);
    await this.policyRepository.remove(policy);

    return { success: true, id };
  }

  private async findPolicyEntityOrThrow(id: number) {
    const policy = await this.policyRepository.findOne({ where: { id } });
    if (!policy) {
      throw new NotFoundException(`Policy #${id} not found`);
    }

    return policy;
  }

  private async attachPolicyImages(policies: Policy[]) {
    if (policies.length === 0) {
      return policies.map((policy) => ({ ...policy, images: [] as Image[] }));
    }

    const policyIds = policies.map((policy) => policy.id);
    const images = await this.imageRepository.find({
      where: {
        scope: 'policy',
        policyId: In(policyIds),
      },
      order: {
        index: 'ASC',
        id: 'DESC',
      },
    });

    const imagesByPolicyId = new Map<number, Image[]>();
    for (const image of images) {
      if (image.policyId == null) {
        continue;
      }

      const currentImages = imagesByPolicyId.get(image.policyId) ?? [];
      currentImages.push(image);
      imagesByPolicyId.set(image.policyId, currentImages);
    }

    return policies.map((policy) => ({
      ...policy,
      images: imagesByPolicyId.get(policy.id) ?? [],
    }));
  }
}
