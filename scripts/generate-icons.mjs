import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
const root=process.cwd();
const svg=await fs.readFile(path.join(root,'assets/muki-icon.svg'));
const web=path.join(root,'www/icons');
await fs.mkdir(web,{recursive:true});
for (const n of [192,512]) await sharp(svg).resize(n,n).png().toFile(path.join(web,`muki-${n}.png`));
const res=path.join(root,'android/app/src/main/res');
const sizes={mdpi:48,hdpi:72,xhdpi:96,xxhdpi:144,xxxhdpi:192};
for (const [density,n] of Object.entries(sizes)) {
 const dir=path.join(res,`mipmap-${density}`);
 await fs.mkdir(dir,{recursive:true});
 const png=await sharp(svg).resize(n,n).png().toBuffer();
 await fs.writeFile(path.join(dir,'ic_launcher.png'),png);
 await fs.writeFile(path.join(dir,'ic_launcher_round.png'),png);
 await fs.writeFile(path.join(dir,'ic_launcher_foreground.png'),png);
}
const anydpi=path.join(res,'mipmap-anydpi-v26');
await fs.mkdir(anydpi,{recursive:true});
await fs.writeFile(path.join(anydpi,'ic_launcher.xml'),`<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@color/ic_launcher_background"/><foreground android:drawable="@mipmap/ic_launcher_foreground"/></adaptive-icon>\n`);
const values=path.join(res,'values');
await fs.mkdir(values,{recursive:true});
await fs.writeFile(path.join(values,'ic_launcher_background.xml'),`<?xml version="1.0" encoding="utf-8"?>\n<resources><color name="ic_launcher_background">#06152F</color></resources>\n`);
console.log('MUKI AI web and Android launcher icons generated.');
