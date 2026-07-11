# Aurelia Resort Compilation and Execution Script

# Ensure bin directory exists and is clean
if (Test-Path bin) {
    Remove-Item -Recurse -Force bin
}
New-Item -ItemType Directory -Path bin | Out-Null

Write-Host "=========================================" -ForegroundColor Gold
Write-Host " Compiling Aurelia Hotel Booking Server..." -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Gold

# Compile using source files list or recursive compile
$javaFiles = Get-ChildItem -Path src -Filter *.java -Recurse | Select-Object -ExpandProperty FullName

if ($javaFiles.Count -eq 0) {
    Write-Error "No Java source files found in src/ folder!"
    exit 1
}

# Compile with target 1.8 compatibility for Java 8 environment
javac -d bin -sourcepath src -source 8 -target 8 $javaFiles

if ($LASTEXITCODE -eq 0) {
    Write-Host "Compilation Successful!" -ForegroundColor Green
    Write-Host "Spinning up core HTTP server on http://localhost:8080 ..." -ForegroundColor Green
    Write-Host "Press Ctrl+C to terminate the server.`n" -ForegroundColor Yellow
    
    # Run the Java application
    java -cp bin Main
} else {
    Write-Host "Compilation Failed. Please check the logs above." -ForegroundColor Red
}
