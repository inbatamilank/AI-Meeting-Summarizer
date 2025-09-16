// PowerShell script to copy pdf.worker.min.js from node_modules to public folder
$source = "..\..\node_modules\pdfjs-dist\build\pdf.worker.min.js"
$destination = "public\pdf.worker.min.js"
Copy-Item -Path $source -Destination $destination -Force
Write-Host "pdf.worker.min.js copied to public folder."
