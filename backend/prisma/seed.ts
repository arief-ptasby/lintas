import { seed } from '../src/database/seeders/seed';

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
