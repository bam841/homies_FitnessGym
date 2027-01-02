import { chromium } from 'playwright';
import { readFile, access } from 'node:fs/promises';
const screens=JSON.parse(await readFile('ui-verification/screens.json','utf8'));
const browser=await chromium.launch({executablePath:process.env.HOMIES_CHROMIUM_PATH||undefined});
try {
  for(const screen of screens.filter(s=>s.route!=='/' && (!process.env.HOMIES_UI_SCREENS || process.env.HOMIES_UI_SCREENS.split(',').includes(s.label)))){
    const role=screen.label.startsWith('ADMIN')?'admin':screen.label.startsWith('TRAINER')?'trainer':'user';
    const folder='ui-verification/'+role+'/'+screen.label;
    try {await access(folder+'/after.png');} catch {continue;}
    const reference=(await readFile(folder+'/reference.png')).toString('base64');
    const after=(await readFile(folder+'/after.png')).toString('base64');
    const page=await browser.newPage({viewport:{width:2560,height:Number(screen.height)+40}});
    await page.setContent('<body style="margin:0;background:#141414;color:white;font:14px sans-serif"><div style="display:flex"><section><header style="height:40px;padding-left:24px;box-sizing:border-box;padding-top:12px">Stitch reference</header><img width="1280" src="data:image/png;base64,'+reference+'"></section><section><header style="height:40px;padding-left:24px;box-sizing:border-box;padding-top:12px">React implementation · synthetic data</header><img width="1280" src="data:image/png;base64,'+after+'"></section></div>');
    await page.screenshot({path:folder+'/comparison.png',fullPage:true});
    await page.close();
  }
} finally {await browser.close();}
