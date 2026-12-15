const http = require('http')
const fs = require('fs')
const path = require('path')

const PORT = process.env.PORT || 8081
const DIST = path.join(__dirname, 'apps', 'expo', 'dist')

const mime = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
}

const server = http.createServer((req, res) => {
  let urlPath = req.url.split('?')[0]
  let filePath = path.join(DIST, urlPath)

  // Expo exports extensionless routes as .html files.
  if (!path.extname(urlPath) && fs.existsSync(filePath + '.html')) {
    filePath += '.html'
  }

  // Try exact path, then index.html for SPA routing
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    const indexPath = path.join(filePath, 'index.html')
    if (fs.existsSync(indexPath)) {
      filePath = indexPath
    } else {
      filePath = path.join(DIST, 'index.html')
    }
  }

  const ext = path.extname(filePath)
  const contentType = mime[ext] || 'application/octet-stream'

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404)
      res.end('Not found')
      return
    }
    res.writeHead(200, { 'Content-Type': contentType })
    res.end(data)
  })
})

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Try: PORT=3000 node serve-dist.js`)
    process.exit(1)
  }
  throw err
})

server.listen(PORT, () => {
  console.log(`Serving ${DIST} on http://localhost:${PORT}`)
})
