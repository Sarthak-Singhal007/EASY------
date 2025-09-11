const fs = require('fs')
const path = require('path')

const backupDir = path.join(process.cwd(), 'backups')
const dataDir = path.join(process.cwd(), 'data')
const timestamp = new Date().toISOString().replace(/[:.]/g, '-')

console.log('Creating backup of EASYकक्षा data...')

try {
  // Ensure backup directory exists
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true })
  }

  // Backup database
  const dbPath = path.join(dataDir, 'rural_classroom.db')
  if (fs.existsSync(dbPath)) {
    const backupDbPath = path.join(backupDir, `rural_classroom_${timestamp}.db`)
    fs.copyFileSync(dbPath, backupDbPath)
    console.log(`✅ Database backed up to: ${backupDbPath}`)
  } else {
    console.log('⚠️  No database file found to backup')
  }

  // Backup any uploaded content
  const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
  if (fs.existsSync(uploadsDir)) {
    const backupUploadsDir = path.join(backupDir, `uploads_${timestamp}`)
    fs.mkdirSync(backupUploadsDir, { recursive: true })
    
    // Copy all files in uploads directory
    const files = fs.readdirSync(uploadsDir)
    files.forEach(file => {
      fs.copyFileSync(
        path.join(uploadsDir, file),
        path.join(backupUploadsDir, file)
      )
    })
    console.log(`✅ Uploads backed up to: ${backupUploadsDir}`)
  }

  // Create backup info file
  const backupInfo = {
    timestamp: new Date().toISOString(),
    version: require('../package.json').version,
    files: fs.readdirSync(backupDir).filter(f => f.includes(timestamp))
  }

  fs.writeFileSync(
    path.join(backupDir, `backup_info_${timestamp}.json`),
    JSON.stringify(backupInfo, null, 2)
  )

  console.log('')
  console.log('🎉 Backup completed successfully!')
  console.log(`📁 Backup location: ${backupDir}`)
  console.log('')
  console.log('💡 Tip: Copy backup files to external storage for safety')

} catch (error) {
  console.error('❌ Backup failed:', error.message)
  process.exit(1)
}