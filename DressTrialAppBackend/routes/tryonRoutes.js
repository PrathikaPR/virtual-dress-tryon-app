import fs from 'fs';
import express from 'express';
import path from 'path';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import jwt from 'jsonwebtoken';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ── Helper: extract userId from token ────────────────────────────────────────
function getUserIdFromRequest(req) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded.userId;
  } catch {
    return null;
  }
}

const imagePathMap = {
  'assets/gown/gown1.png':  'D:\\DressCollections\\GownCollections\\gown1.png',
  'assets/gown/gown2.png':  'D:\\DressCollections\\GownCollections\\gown2.png',
  'assets/gown/gown3.png':  'D:\\DressCollections\\GownCollections\\gown3.png',
  'assets/gown/gown4.png':  'D:\\DressCollections\\GownCollections\\gown4.png',
  'assets/gown/gown5.png':  'D:\\DressCollections\\GownCollections\\gown5.png',
  'assets/gown/gown6.png':  'D:\\DressCollections\\GownCollections\\gown6.png',
  'assets/gown/gown7.png':  'D:\\DressCollections\\GownCollections\\gown7.png',
  'assets/gown/gown8.png':  'D:\\DressCollections\\GownCollections\\gown8.png',
  'assets/gown/gown9.png':  'D:\\DressCollections\\GownCollections\\gown9.png',
  'assets/gown/gown10.png': 'D:\\DressCollections\\GownCollections\\gown10.png',
  'assets/gown/gown11.png': 'D:\\DressCollections\\GownCollections\\gown11.png',
  'assets/gown/gown12.png': 'D:\\DressCollections\\GownCollections\\gown12.png',
  'assets/gown/gown13.png': 'D:\\DressCollections\\GownCollections\\gown13.png',
  'assets/gown/gown14.png': 'D:\\DressCollections\\GownCollections\\gown14.png',
  'assets/gown/gown15.png': 'D:\\DressCollections\\GownCollections\\gown15.png',
  'assets/gown/gown16.png': 'D:\\DressCollections\\GownCollections\\gown16.png',
  'assets/gown/gown17.png': 'D:\\DressCollections\\GownCollections\\gown17.png',
  'assets/gown/gown18.png': 'D:\\DressCollections\\GownCollections\\gown18.png',
  'assets/gown/gown19.png': 'D:\\DressCollections\\GownCollections\\gown19.png',
  'assets/gown/gown20.png': 'D:\\DressCollections\\GownCollections\\gown20.png',
  'assets/gown/gown21.png': 'D:\\DressCollections\\GownCollections\\gown21.png',
  'assets/gown/gown22.png': 'D:\\DressCollections\\GownCollections\\gown22.png',
  'assets/pants/pant1.png':  'D:\\DressCollections\\PantAndSquatCollections\\pant1.png',
  'assets/pants/pant2.png':  'D:\\DressCollections\\PantAndSquatCollections\\pant2.png',
  'assets/pants/pant3.png':  'D:\\DressCollections\\PantAndSquatCollections\\pant3.png',
  'assets/pants/pant4.png':  'D:\\DressCollections\\PantAndSquatCollections\\pant4.png',
  'assets/pants/pant5.png':  'D:\\DressCollections\\PantAndSquatCollections\\pant5.png',
  'assets/pants/pant6.png':  'D:\\DressCollections\\PantAndSquatCollections\\pant6.png',
  'assets/pants/pant7.png':  'D:\\DressCollections\\PantAndSquatCollections\\pant7.png',
  'assets/pants/pant8.png':  'D:\\DressCollections\\PantAndSquatCollections\\pant8.png',
  'assets/pants/pant9.png':  'D:\\DressCollections\\PantAndSquatCollections\\pant9.png',
  'assets/pants/pant10.png': 'D:\\DressCollections\\PantAndSquatCollections\\pant10.png',
  'assets/pants/pant11.png': 'D:\\DressCollections\\PantAndSquatCollections\\pant11.png',
  'assets/pants/pant12.png': 'D:\\DressCollections\\PantAndSquatCollections\\pant12.png',
  'assets/pants/pant13.png': 'D:\\DressCollections\\PantAndSquatCollections\\pant13.png',
  'assets/pants/pant14.png': 'D:\\DressCollections\\PantAndSquatCollections\\pant14.png',
  'assets/pants/pant15.png': 'D:\\DressCollections\\PantAndSquatCollections\\pant15.png',
  'assets/pants/pant16.png': 'D:\\DressCollections\\PantAndSquatCollections\\pant16.png',
  'assets/pants/pant17.png': 'D:\\DressCollections\\PantAndSquatCollections\\pant17.png',
  'assets/pants/pant18.png': 'D:\\DressCollections\\PantAndSquatCollections\\pant18.png',
  'assets/pants/pant19.png': 'D:\\DressCollections\\PantAndSquatCollections\\pant19.png',
  'assets/pants/pant20.png': 'D:\\DressCollections\\PantAndSquatCollections\\pant20.png',
  'assets/shirts/shirt1.png':  'D:\\DressCollections\\ShirtCollections\\shirt1.png',
  'assets/shirts/shirt2.png':  'D:\\DressCollections\\ShirtCollections\\shirt2.png',
  'assets/shirts/shirt3.png':  'D:\\DressCollections\\ShirtCollections\\shirt3.png',
  'assets/shirts/shirt4.png':  'D:\\DressCollections\\ShirtCollections\\shirt4.png',
  'assets/shirts/shirt5.png':  'D:\\DressCollections\\ShirtCollections\\shirt5.png',
  'assets/shirts/shirt6.png':  'D:\\DressCollections\\ShirtCollections\\shirt6.png',
  'assets/shirts/shirt7.png':  'D:\\DressCollections\\ShirtCollections\\shirt7.png',
  'assets/shirts/shirt8.png':  'D:\\DressCollections\\ShirtCollections\\shirt8.png',
  'assets/shirts/shirt9.png':  'D:\\DressCollections\\ShirtCollections\\shirt9.png',
  'assets/shirts/shirt10.png': 'D:\\DressCollections\\ShirtCollections\\shirt10.png',
  'assets/shirts/shirt11.png': 'D:\\DressCollections\\ShirtCollections\\shirt11.png',
  'assets/shirts/shirt12.png': 'D:\\DressCollections\\ShirtCollections\\shirt12.png',
  'assets/shirts/shirt13.png': 'D:\\DressCollections\\ShirtCollections\\shirt13.png',
  'assets/shirts/shirt14.png': 'D:\\DressCollections\\ShirtCollections\\shirt14.png',
  'assets/shirts/shirt15.png': 'D:\\DressCollections\\ShirtCollections\\shirt15.png',
  'assets/jewel/jewel1.png':  'D:\\DressCollections\\JewelCollections\\jewel1.png',
  'assets/jewel/jewel2.png':  'D:\\DressCollections\\JewelCollections\\jewel2.png',
  'assets/jewel/jewel3.png':  'D:\\DressCollections\\JewelCollections\\jewel3.png',
  'assets/jewel/jewel4.png':  'D:\\DressCollections\\JewelCollections\\jewel4.png',
  'assets/jewel/jewel5.png':  'D:\\DressCollections\\JewelCollections\\jewel5.png',
  'assets/jewel/jewel6.png':  'D:\\DressCollections\\JewelCollections\\jewel6.png',
  'assets/jewel/jewel7.png':  'D:\\DressCollections\\JewelCollections\\jewel7.png',
  'assets/jewel/jewel8.png':  'D:\\DressCollections\\JewelCollections\\jewel8.png',
  'assets/jewel/jewel9.png':  'D:\\DressCollections\\JewelCollections\\jewel9.png',
  'assets/jewel/jewel10.png': 'D:\\DressCollections\\JewelCollections\\jewel10.png',
  'assets/jewel/jewel11.png': 'D:\\DressCollections\\JewelCollections\\jewel11.png',
  'assets/jewel/jewel12.png': 'D:\\DressCollections\\JewelCollections\\jewel12.png',
  'assets/jewel/jewel13.png': 'D:\\DressCollections\\JewelCollections\\jewel13.png',
  'assets/jewel/jewel14.png': 'D:\\DressCollections\\JewelCollections\\jewel14.png',
  'assets/jewel/jewel15.png': 'D:\\DressCollections\\JewelCollections\\jewel15.png',
  'assets/jewel/jewel16.png': 'D:\\DressCollections\\JewelCollections\\jewel16.png',
  'assets/jewel/jewel17.png': 'D:\\DressCollections\\JewelCollections\\jewel17.png',
  'assets/jewel/jewel18.png': 'D:\\DressCollections\\JewelCollections\\jewel18.png',
  'assets/jewel/jewel19.png': 'D:\\DressCollections\\JewelCollections\\jewel19.png',
  'assets/jewel/jewel20.png': 'D:\\DressCollections\\JewelCollections\\jewel20.png',
  'assets/jewel/jewel21.png': 'D:\\DressCollections\\JewelCollections\\jewel21.png',
  'assets/jewel/jewel22.png': 'D:\\DressCollections\\JewelCollections\\jewel22.png',
  'assets/jewel/jewel23.png': 'D:\\DressCollections\\JewelCollections\\jewel23.png',
  'assets/jewel/jewel24.png': 'D:\\DressCollections\\JewelCollections\\jewel24.png',
  'assets/jewel/jewel25.png': 'D:\\DressCollections\\JewelCollections\\jewel25.png',
};

const scriptMap = {
  gown:   path.resolve(__dirname, '../python_backend/gown.py'),
  pants:  path.resolve(__dirname, '../python_backend/pants.py'),
  shirts: path.resolve(__dirname, '../python_backend/shirts.py'),
  jewels: path.resolve(__dirname, '../python_backend/jewel.py'),
};

// ── Try-on endpoint ──────────────────────────────────────────────────────────
router.post('/tryon', (req, res) => {
  const { category, imagePath } = req.body;

  const userId = getUserIdFromRequest(req);
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  if (!category || !scriptMap[category]) {
    return res.status(400).json({ error: 'Invalid or missing category' });
  }
  if (!imagePath || !imagePathMap[imagePath]) {
    return res.status(400).json({ error: 'Invalid or missing image path' });
  }

  const scriptPath    = scriptMap[category];
  const fullImagePath = imagePathMap[imagePath];

  const folderMap = {
    gown:   'gowns',
    pants:  'pants',
    shirts: 'shirts',
    jewels: 'jewels'
  };

  const saveDir = path.join(__dirname, `../screenshots/${userId}/${folderMap[category]}`);
  fs.mkdirSync(saveDir, { recursive: true });

  console.log(`[TryOn] userId=${userId} | category=${category} | image=${fullImagePath}`);
  console.log(`[TryOn] Saving screenshots to: ${saveDir}`);

  const pyProcess = spawn(
    'python',
    [scriptPath, fullImagePath, saveDir],
    {
      cwd: 'D:\\DressTrailAppBackend\\python_backend',
      env: { ...process.env, PYTHONUNBUFFERED: '1' },
      detached: false,       // ✅ keep attached to read stdout
      shell: false,
      windowsHide: false,
      stdio: 'pipe'
    }
  );

  let responded = false;

  // ✅ Wait for CAMERA_READY signal from Python
  pyProcess.stdout.on('data', (data) => {
    const output = data.toString().trim();
    console.log(`[PY] ${output}`);
    if (!responded && output.includes('CAMERA_READY')) {
      responded = true;
      res.json({ message: 'Try-on started' });
    }
  });

  pyProcess.stderr.on('data', (data) => {
    console.error(`[PY ERR] ${data.toString().trim()}`);
  });

  pyProcess.on('error', (err) => {
    console.error('[PY SPAWN ERR]', err.message);
    if (!responded) {
      responded = true;
      res.status(500).json({ error: 'Failed to start try-on' });
    }
  });

  // ✅ Fallback — respond after 15 seconds if CAMERA_READY never comes
  setTimeout(() => {
    if (!responded) {
      responded = true;
      res.json({ message: 'Try-on started' });
    }
  }, 15000);
});

// ── Screenshot DELETE helper ─────────────────────────────────────────────────
function makeDeleteRoute(folder) {
  return (req, res) => {
    const userId = getUserIdFromRequest(req);
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const filename = req.params.filename;
    const filePath = path.join(__dirname, `../screenshots/${userId}/${folder}`, filename);
    console.log(`[DELETE] screenshots/${userId}/${folder}/${filename}`);

    fs.access(filePath, fs.constants.F_OK, (err) => {
      if (err) return res.status(404).json({ message: 'File not found' });
      fs.unlink(filePath, (unlinkErr) => {
        if (unlinkErr) return res.status(500).json({ message: 'Error deleting file' });
        res.json({ message: 'File deleted successfully' });
      });
    });
  };
}

router.delete('/screenshots/gowns/:filename',  makeDeleteRoute('gowns'));
router.delete('/screenshots/pants/:filename',   makeDeleteRoute('pants'));
router.delete('/screenshots/shirts/:filename',  makeDeleteRoute('shirts'));
router.delete('/screenshots/jewels/:filename',  makeDeleteRoute('jewels'));

export default router;