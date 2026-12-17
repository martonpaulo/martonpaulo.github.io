// What scripts/metrics.mjs counts as a download (#124). Apart from the script, so a test loads it.

/** An app or a plugin a person installs; never a checksum, an update list or a signature. */
const APP_FILE = /\.(dmg|zip|pkg|snplg|apk|ipa)$/i;

export const isAppFile = (name) => APP_FILE.test(name);
