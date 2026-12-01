import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

// Headless Chrome on this VM refuses to start without the image WebGL domain
// policy. The canonical policy lives read-only in the image; pass its path
// and hash as launch flags. When the file is absent (a machine without the
// policy), return no flags so the scripts still run.
const POLICY_PATH = '/var/lib/hatch-browser/rootfs-base/usr/share/hatch/chromium/webgl-allowed-domains.txt';

export function chromeLaunchArgs() {
  try {
    const policy = readFileSync(POLICY_PATH);
    return [
      `--hatch-webgl-allowed-domains-file=${POLICY_PATH}`,
      `--hatch-webgl-allowed-domains-sha256=${createHash('sha256').update(policy).digest('hex')}`,
    ];
  } catch {
    return [];
  }
}
