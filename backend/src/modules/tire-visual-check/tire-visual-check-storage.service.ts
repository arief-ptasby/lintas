import { randomBytes } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Injectable, Logger } from '@nestjs/common';

export type SavedUpload = {
  path: string;
  thumbnail: string;
  caption: null;
  uploaded_at: string;
};

@Injectable()
export class TireVisualCheckStorageService {
  private readonly logger = new Logger(TireVisualCheckStorageService.name);
  private readonly root = join(process.cwd(), 'uploads');

  async saveTirePhoto(
    position: string,
    buffer: Buffer,
    originalName: string,
  ): Promise<string | null> {
    try {
      const { year, month, fileName } = this.buildName(`TVC_${position}`, originalName);
      const relativeDir = join('tire-visual-check', year, month);
      await this.write(relativeDir, fileName, buffer);
      return join('uploads', relativeDir, fileName).replaceAll('\\', '/');
    } catch (error) {
      this.logger.error(`Failed to save tire photo for ${position}`, error);
      return null;
    }
  }

  async saveGeneralPhoto(buffer: Buffer, originalName: string): Promise<SavedUpload | null> {
    try {
      const { year, month, fileName } = this.buildName('TVC', originalName);
      const relativeDir = join('tire-visual-check-umum', year, month);
      await this.write(relativeDir, fileName, buffer);
      const path = join('uploads', relativeDir, fileName).replaceAll('\\', '/');
      return {
        path,
        thumbnail: path,
        caption: null,
        uploaded_at: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error('Failed to save general photo', error);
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
