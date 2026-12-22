import path from 'path';

let warnedEphemeral = false;

export function getUploadDir(): string {
  if (process.env.UPLOAD_DIR) return process.env.UPLOAD_DIR;

  const volume = process.env.RAILWAY_VOLUME_MOUNT_PATH;
  if (volume) return path.join(volume, 'uploads');

  if (process.env.NODE_ENV === 'production' && !warnedEphemeral) {
    warnedEphemeral = true;
    console.warn(
      '[uploads] UPLOAD_DIR is not set and no Railway Volume is attached. ' +
        'Files are being written to the container filesystem and WILL BE LOST ' +
        'on the next deploy. Attach a Volume or set UPLOAD_DIR to a persistent path.'
    );
  }

  return path.join(process.cwd(), 'uploads');
}
