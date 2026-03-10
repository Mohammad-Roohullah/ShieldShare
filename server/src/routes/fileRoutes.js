const express = require('express');
const { body, param } = require('express-validator');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const {
  uploadFile,
  getFiles,
  deleteFile,
  shareFile,
  getSharedFileInfo,
  verifyPassword,
  downloadFile
} = require('../controllers/fileController');

const router = express.Router();

router.get('/', protect, getFiles);

router.post(
  '/',
  protect,
  upload.single('file'),
  [
    body('file').custom((value, { req }) => {
      if (!req.file) {
        throw new Error('Please upload a file');
      }
      return true;
    })
  ],
  uploadFile
);

router.delete('/:id', protect, deleteFile);

router.post(
  '/share/:id',
  protect,
  [
    param('id').isMongoId().withMessage('Invalid file ID'),
    body('protect').isBoolean().withMessage('Protect must be a boolean'),
    body('password')
      .optional()
      .isLength({ min: 4 })
      .withMessage('Password must be at least 4 characters')
  ],
  shareFile
);

router.get('/share/:id', getSharedFileInfo);

router.post(
  '/share/:id/verify',
  [
    param('id').isMongoId().withMessage('Invalid file ID'),
    body('password')
      .isLength({ min: 1 })
      .withMessage('Password is required')
  ],
  verifyPassword
);

router.get('/download/:id', downloadFile);

module.exports = router;
