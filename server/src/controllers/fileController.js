const { validationResult } = require('express-validator');
const File = require('../models/File');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const uploadFile = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a file'
      });
    }

    const file = await File.create({
      originalName: req.file.originalname,
      storedName: req.file.filename,
      owner: req.user._id,
      size: req.file.size,
      mimeType: req.file.mimetype
    });

    res.status(201).json({
      success: true,
      data: file
    });
  } catch (error) {
    next(error);
  }
};

const getFiles = async (req, res, next) => {
  try {
    const files = await File.find({ owner: req.user._id }).sort({ createdAt: -1 });

    res.json({
      success: true,
      data: files
    });
  } catch (error) {
    next(error);
  }
};

const deleteFile = async (req, res, next) => {
  try {
    const file = await File.findById(req.params.id);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    if (file.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this file'
      });
    }

    const filePath = path.join(__dirname, '..', 'uploads', file.storedName);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await file.deleteOne();

    res.json({
      success: true,
      message: 'File deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

const shareFile = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const file = await File.findById(req.params.id);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    if (file.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to share this file'
      });
    }

    const { password, protect } = req.body;

    if (protect && password) {
      const salt = await bcrypt.genSalt(10);
      file.passwordHash = await bcrypt.hash(password, salt);
      file.isProtected = true;
    } else {
      file.isProtected = false;
      file.passwordHash = null;
    }

    await file.save();

    res.json({
      success: true,
      data: {
        _id: file._id,
        isProtected: file.isProtected,
        shareLink: `/share/${file._id}`
      }
    });
  } catch (error) {
    next(error);
  }
};

const getSharedFileInfo = async (req, res, next) => {
  try {
    const file = await File.findById(req.params.id).populate('owner', 'username email');

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    res.json({
      success: true,
      data: {
        _id: file._id,
        originalName: file.originalName,
        size: file.size,
        mimeType: file.mimeType,
        isProtected: file.isProtected,
        owner: file.owner.username,
        createdAt: file.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
};

const verifyPassword = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const file = await File.findById(req.params.id);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    if (!file.isProtected) {
      return res.status(400).json({
        success: false,
        message: 'This file is not password protected'
      });
    }

    const isMatch = await bcrypt.compare(req.body.password, file.passwordHash);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid password'
      });
    }

    res.json({
      success: true,
      message: 'Password verified'
    });
  } catch (error) {
    next(error);
  }
};

const downloadFile = async (req, res, next) => {
  try {
    const file = await File.findById(req.params.id);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    const isOwner = file.owner.toString() === req.user?._id?.toString();
    const isVerified = req.query.verified === 'true';

    if (file.isProtected && !isOwner && !isVerified) {
      return res.status(403).json({
        success: false,
        message: 'Password required to download this file',
        requiresPassword: true
      });
    }

    const filePath = path.join(__dirname, '..', 'uploads', file.storedName);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'File not found on server'
      });
    }

    res.download(filePath, file.originalName);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadFile,
  getFiles,
  deleteFile,
  shareFile,
  getSharedFileInfo,
  verifyPassword,
  downloadFile
};
