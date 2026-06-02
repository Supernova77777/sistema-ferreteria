Add-Type -AssemblyName System.Drawing
$sourcePath = "d:\Escritorio\ferreteria(1)\ferreteria-frontend-main\ferreteria-frontend\src\imagenes\logoTruper.png"
$destDir = "d:\Escritorio\ferreteria(1)\ferreteria-frontend-main\ferreteria-frontend\public\icons"

$sizes = @(72, 96, 128, 144, 152, 192, 384, 512)

foreach ($size in $sizes) {
    $srcImage = New-Object System.Drawing.Bitmap $sourcePath
    $destImage = New-Object System.Drawing.Bitmap $size, $size
    $graphics = [System.Drawing.Graphics]::FromImage($destImage)
    
    # Configurar alta calidad para el reescalado
    $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    
    $graphics.DrawImage($srcImage, 0, 0, $size, $size)
    
    $destPath = Join-Path $destDir "icon-${size}x${size}.png"
    
    # Eliminar archivo si ya existe para evitar errores de escritura
    if (Test-Path $destPath) {
        Remove-Item $destPath -Force
    }
    
    # Guardar como PNG
    $destImage.Save($destPath, [System.Drawing.Imaging.ImageFormat]::Png)
    
    # Liberar memoria
    $graphics.Dispose()
    $destImage.Dispose()
    $srcImage.Dispose()
    
    Write-Output "Generado: icon-${size}x${size}.png"
}
