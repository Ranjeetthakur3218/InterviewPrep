import express from 'express'
import multer from 'multer'
import authenticate from '../middleware/auth.js'

const router = express.Router()

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter(req, file, cb) {
    if (file.mimetype !== 'application/pdf') {
      const error = new Error('InvalidFileType')
      error.status = 400
      return cb(error)
    }
    cb(null, true)
  },
})

router.post(
  '/upload',
  authenticate,
  upload.single('resume'),
  async (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'NoFile' })
      }

      const pdfParseModule = await import('pdf-parse')
      const { PDFParse } = pdfParseModule

      if (typeof PDFParse !== 'function') {
        const error = new Error('PdfParseNotAvailable')
        error.status = 500
        throw error
      }

      const parser = new PDFParse({ data: req.file.buffer })
      const result = await parser.getText()
      await parser.destroy()

      return res.status(200).json({
        text: result.text,
      })
    } catch (e) {
      return next(e)
    }
  }
)

export default router
