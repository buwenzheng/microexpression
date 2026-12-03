param(
    [string]$RootDir = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
)

$ErrorActionPreference = "Stop"

Add-Type -AssemblyName System.Runtime.WindowsRuntime
$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
})[0]

Function Await($WinRtTask, $ResultType) {
    $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
    $netTask = $asTask.Invoke($null, @($WinRtTask))
    $netTask.Wait(-1) | Out-Null
    $netTask.Result
}

[Windows.Storage.StorageFile, Windows.Storage, ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics.Imaging, ContentType=WindowsRuntime] | Out-Null
[Windows.Media.Ocr.OcrEngine, Windows.Media.Ocr, ContentType=WindowsRuntime] | Out-Null
[Windows.Globalization.Language, Windows.Globalization, ContentType=WindowsRuntime] | Out-Null

$lang = [Windows.Globalization.Language]::new('zh-Hans-CN')
$ocr = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage($lang)
if ($null -eq $ocr) {
    throw "Windows OCR zh-Hans-CN engine is unavailable."
}

$pagesDir = Join-Path $RootDir "tmp_pdf_work\pages"
$ocrDir = Join-Path $RootDir "tmp_pdf_work\ocr"
New-Item -ItemType Directory -Force -Path $ocrDir | Out-Null

$files = Get-ChildItem -Path $pagesDir -Filter "page_*.jpg" | Sort-Object Name
$results = @()
$count = 0

foreach ($f in $files) {
    $count++
    $storageFile = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync($f.FullName)) ([Windows.Storage.StorageFile])
    $stream = Await ($storageFile.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
    try {
        $decoder = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
        $bitmap = Await ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
        $res = Await ($ocr.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])
    }
    finally {
        $stream.Dispose()
    }

    $lines = @()
    foreach ($line in $res.Lines) {
        # Remove spaces inserted between CJK chars while preserving ASCII word spacing
        $raw = $line.Text
        $cleaned = [regex]::Replace($raw, '([\u4e00-\u9fff\u3000-\u303f\uff00-\uffef])\s+([\u4e00-\u9fff\u3000-\u303f\uff00-\uffef])', '$1$2')
        $cleaned = [regex]::Replace($cleaned, '([\u4e00-\u9fff\u3000-\u303f\uff00-\uffef])\s+([\u4e00-\u9fff\u3000-\u303f\uff00-\uffef])', '$1$2')
        $lines += $cleaned
    }

    $text = $lines -join "`n"
    $baseName = [System.IO.Path]::GetFileNameWithoutExtension($f.Name)
    $outTxt = Join-Path $ocrDir "$baseName.txt"
    [System.IO.File]::WriteAllText($outTxt, $text, [System.Text.UTF8Encoding]::new($false))

    $pdfPage = [int]($baseName -replace 'page_', '')
    $bookPage = if ($pdfPage -ge 32) { $pdfPage - 31 } else { $null }
    $results += [PSCustomObject]@{
        pdf_page = $pdfPage
        book_page = $bookPage
        file = $f.Name
        char_count = $text.Length
        text = $text
    }

    if ($count % 50 -eq 0) {
        Write-Host "OCR processed $count / $($files.Count) pages..."
    }
}

$jsonPath = Join-Path $RootDir "tmp_pdf_work\ocr_all.json"
$json = $results | ConvertTo-Json -Depth 4
[System.IO.File]::WriteAllText($jsonPath, $json, [System.Text.UTF8Encoding]::new($false))
Write-Host "Completed OCR for $($files.Count) pages -> $jsonPath"
