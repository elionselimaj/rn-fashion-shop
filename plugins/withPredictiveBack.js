const {
  withAndroidManifest,
  withDangerousMod,
} = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

const RESOURCE = 'predictive_back_enabled';

const boolResource = value =>
  `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n  <bool name="${RESOURCE}">${value}</bool>\n</resources>\n`;

/**
 * Turns predictive back on from Android 16 only.
 *
 * With the manifest flag on, Android stops calling `onBackPressed()`, and
 * React Native registers its replacement callback on API 36 and up only
 * (ReactActivity, `isAtLeastTargetSdk36`). On Android 13 to 15 nothing would
 * handle back: it closed the app instead of popping the screen.
 */
module.exports = config => {
  const withFlag = withAndroidManifest(config, mod => {
    const [application] = mod.modResults.manifest.application;
    application.$['android:enableOnBackInvokedCallback'] = `@bool/${RESOURCE}`;
    return mod;
  });

  return withDangerousMod(withFlag, [
    'android',
    mod => {
      const res = path.join(
        mod.modRequest.platformProjectRoot,
        'app/src/main/res',
      );
      const write = (folder, value) => {
        fs.mkdirSync(path.join(res, folder), { recursive: true });
        fs.writeFileSync(
          path.join(res, folder, 'predictive_back.xml'),
          boolResource(value),
        );
      };
      write('values', false);
      write('values-v36', true);
      return mod;
    },
  ]);
};
