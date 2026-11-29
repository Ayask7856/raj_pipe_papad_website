function errorHandler(err, req, res, next) {
  console.error('Unhandled server error:', err);

  const statusCode = err.status || err.statusCode || 500;
  const message = err.message || 'Internal server error';

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
}

function notFoundHandler(req, res) {
  if (req.accepts('html')) {
    return res.status(404).send(`
      <!doctype html>
      <html lang="en">
      <head>
        <meta charset="utf-8">
        <title>404 - Page Not Found | RAJ PIPE PAPAD</title>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
          body{font-family:system-ui,sans-serif;background:#fffaf0;color:#063c2d;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;text-align:center}
          .card{background:white;padding:40px;border-radius:18px;box-shadow:0 10px 30px #0001;max-width:420px}
          h1{font-size:4rem;margin:0;color:#075b3c}
          p{color:#62736c;margin:15px 0 25px}
          a{display:inline-block;padding:12px 24px;border-radius:999px;background:#075b3c;color:#fff;text-decoration:none;font-weight:bold}
        </style>
      </head>
      <body>
        <div class="card">
          <h1>404</h1>
          <h2>Page Not Found</h2>
          <p>The page or resource you are looking for does not exist or has been moved.</p>
          <a href="/">Back to Home</a>
        </div>
      </body>
      </html>
    `);
  }
  res.status(404).json({ success: false, message: 'Resource not found' });
}

module.exports = {
  errorHandler,
  notFoundHandler
};
