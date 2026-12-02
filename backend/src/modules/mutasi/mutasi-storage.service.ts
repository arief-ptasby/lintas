import { randomBytes } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Injectable, Logger } from '@nestjs/common';

export type MutasiSavedUpload = {
  path: string;
  thumbnail: string;
  caption: null;
  uploaded_at: string;
};

@Injectable()
export class MutasiStorageService {
  private readonly logger = new Logger(MutasiStorageService.name);
  private readonly root = join(process.cwd(), 'uploads');

  async savePhoto(
    kind: 'before' | 'after',
    buffer: Buffer,
    originalName: string,
  ): Promise<MutasiSavedUpload | null> {
    try {
      const { year, month, fileName } = this.buildName(`MUT_${kind}`, originalName);
      const relativeDir = join('mutasi-ban', year, month);
      await this.write(relativeDir, fileName, buffer);
      const path = join('uploads', relativeDir, fileName).replaceAll('\\', '/');
      return {
        path,
        thumbnail: path,
        caption: null,
        uploaded_at: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error(`Failed to save mutasi ${kind} photo`, error);
      return null;
    }
  }

  private buildName(prefix: string, originalName: string) {
    const now = new Date();
    const year = String(now.getFullYear());
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const ext = originalName.includes('.')
      ? originalName.slice(originalName.lastIndexOf('.')).toLowerCase()
      : '.jpg';
    const uniq = randomBytes(4).toString('hex');
    return { year, month, fileName: `${prefix}_${uniq}${ext}` };
  }

  private async write(relativeDir: string, fileName: string, buffer: Buffer) {
    const absDir = join(this.root, relativeDir);
    await mkdir(absDir, { recursive: true });
    await writeFile(join(absDir, fileName), buffer);
  }
}
