import { OwnershipType, PrismaClient } from '@prisma/client';
import { Seeder } from './run-seeder';

export class CompaniesSeeder implements Seeder {
  async run(prisma: PrismaClient): Promise<void> {
    console.log('Seeding companies...');

    const companies = [
      { code: 'COMP-001', name: 'PT Patra Logistik', ownership_type: OwnershipType.Own },
      { code: 'COMP-002', name: 'PT Elnusa Petrofin', ownership_type: OwnershipType.Vendor },
      { code: 'COMP-003', name: 'PT Pertamina Training & Consulting', ownership_type: OwnershipType.Vendor },
      { code: 'COMP-004', name: 'PT Ardina Prima', ownership_type: OwnershipType.Vendor },
    ];

    for (const company of companies) {
      await prisma.company.upsert({
        where: { code: company.code },
        update: { name: company.name, ownership_type: company.ownership_type, is_active: true },
        create: company,
      });
    }

    console.log(`  ${companies.length} companies seeded.`);
  }
}
