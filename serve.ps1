# Minimal static file server for local development.
# Usage: powershell -ExecutionPolicy Bypass -File serve.ps1 [-Port 5500]
param([int]$Port = 5500)

$root = $PSScriptRoot
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
Write-Host "Serving $root at http://localhost:$Port/"

$types = @{
  '.html' = 'text/html; charset=utf-8'; '.css' = 'text/css; charset=utf-8'
  '.js' = 'text/javascript; charset=utf-8'; '.json' = 'application/json'
  '.svg' = 'image/svg+xml'; '.png' = 'image/png'; '.jpg' = 'image/jpeg'
  '.jpeg' = 'image/jpeg'; '.gif' = 'image/gif'; '.webp' = 'image/webp'
  '.mp4' = 'video/mp4'; '.webm' = 'video/webm'; '.pdf' = 'application/pdf'
  '.ico' = 'image/x-icon'; '.woff2' = 'font/woff2'
}

while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  $res = $ctx.Response
  try {
    $rel = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath).TrimStart('/')
    if ($rel -eq '' -or $rel.EndsWith('/')) { $rel += 'index.html' }
    $path = [IO.Path]::GetFullPath((Join-Path $root $rel))
    if (-not $path.StartsWith($root) -or -not (Test-Path $path -PathType Leaf)) {
      $res.StatusCode = 404
      $bytes = [Text.Encoding]::UTF8.GetBytes('404 Not Found')
    } else {
      $ext = [IO.Path]::GetExtension($path).ToLower()
      $res.ContentType = if ($types[$ext]) { $types[$ext] } else { 'application/octet-stream' }
      $res.Headers.Add('Accept-Ranges', 'bytes')
      $size = (Get-Item $path).Length
      $range = $ctx.Request.Headers['Range']
      # Byte-range requests let browsers stream and seek video files
      if ($range -match '^bytes=(\d*)-(\d*)$') {
        $start = if ($Matches[1]) { [long]$Matches[1] } else { $size - [long]$Matches[2] }
        $end = if ($Matches[1] -and $Matches[2]) { [long]$Matches[2] } else { $size - 1 }
        $end = [Math]::Min([Math]::Min($end, $start + 4MB - 1), $size - 1)
        $len = $end - $start + 1
        $bytes = New-Object byte[] $len
        $fs = [IO.File]::OpenRead($path)
        try { [void]$fs.Seek($start, 'Begin'); [void]$fs.Read($bytes, 0, $len) } finally { $fs.Close() }
        $res.StatusCode = 206
        $res.Headers.Add('Content-Range', "bytes $start-$end/$size")
      } else {
        $bytes = [IO.File]::ReadAllBytes($path)
      }
    }
    $res.Headers.Add('Cache-Control', 'no-store')
    $res.ContentLength64 = $bytes.Length
    $res.OutputStream.Write($bytes, 0, $bytes.Length)
    Write-Host "$($res.StatusCode) /$rel"
  } catch { $res.StatusCode = 500; Write-Host "500 /$rel : $($_.Exception.Message)" } finally { $res.Close() }
}
