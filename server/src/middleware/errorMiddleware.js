const errorMiddleware = (err, req, res, next) => {
  console.error(err.stack);

  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File size exceeds 50MB limit'
      });
    }
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }

  if (err.message === 'Invalid file type. Only PDF, PNG, JPG, and ZIP files are allowed.') {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Server Error'
  });
};

module.exports = errorMiddleware;
