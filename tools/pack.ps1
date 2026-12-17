$ErrorActionPreference = 'Stop'
$root = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
$version = (Get-Content -Raw -LiteralPath (Join-Path $root 'package.json') | ConvertFrom-Json).version
if ($version -notmatch '^[\d.]+$') { throw 'Expected a numeric release version' }
$release = Join-Path $root 'release'
New-Item -ItemType Directory -Path $release -Force | Out-Null

$assets = 'lagoon.jpg','terrace.png','miniatures.png','place.wav','right.wav','step.wav','tap.wav','win.wav','wrong.wav'
$game = @('game.js','game.json','config.js','project.config.json') + @($assets | ForEach-Object { 'assets/' + $_ })
$play = @('index.html','PLAY.txt','NOTICE.txt','start.cmd','lan.cmd','server.cjs') + @($game | ForEach-Object { 'wechat/' + $_ })
$source = @('.gitignore','package.json','pnpm-lock.yaml','pnpm-workspace.yaml','README.md','DEPLOY.md','tsconfig.json','review/index.html')
$source += @($play | ForEach-Object { 'dist/' + $_ })
$source += @('wechat/config.js','wechat/game.json','wechat/project.config.json')
if (Test-Path -LiteralPath (Join-Path $root 'release/pages/index.html')) {
  $source += @('release/pages/index.html','release/pages/.nojekyll')
}
$groups = @{
 'src' = @('.ts','.html')
 'tools' = @('.mjs','.cmd','.ps1','.html','.txt')
 'server' = @('.ts')
 'test' = @('.mjs','.ts')
 'art' = @('.md','.png','.glb')
 'docs' = @('.png')
}
foreach ($directory in $groups.Keys) {
  foreach ($f in Get-ChildItem -LiteralPath (Join-Path $root $directory) -File -Recurse) {
    if ($f.Extension -notin $groups[$directory]) { continue }
    if ($f.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw "Skipped linked file in $directory" }
    $source += [IO.Path]::GetRelativePath($root,$f.FullName).Replace('\','/')
  }
}
function Write-GoosePackage {
  param([string]$Name,[string]$Base,[string[]]$Entries)
  $target = Join-Path $release "Goosekeep-$Name-$version.zip"
  if (Test-Path -LiteralPath $target) { throw "Already exists. Choose a new version or move the previous archive first. $target" }
  $bundle = [IO.Compression.ZipFile]::Open($target,[IO.Compression.ZipArchiveMode]::Create)
  try {
    foreach ($entry in ($Entries | Sort-Object -Unique)) {
      if ($entry -match '(^|/)\.(work|local|env|git)/|\.\./|private\.config|\.sqlite|\.log$|\.local\.|token|credential') {throw "Disallowed archive entry $entry"}
      $file = Join-Path $Base $entry
      if (!(Test-Path -LiteralPath $file -PathType Leaf)) {throw "Missing file $entry"}
      if ($entry -like '*wechat/config.js' -or $entry -eq 'config.js') {
        if ((Get-Content -Raw -LiteralPath $file) -notmatch "api:\s*''") {throw 'Release config must not include test server details'}
      }
      if ($entry -like '*project.config.json') {
        if ((Get-Content -Raw -LiteralPath $file | ConvertFrom-Json).appid -ne 'touristappid') {throw 'Release should use the demo app id'}
      }
      [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($bundle,$file,$entry,[IO.Compression.CompressionLevel]::Optimal) | Out-Null
    }
  } finally { $bundle.Dispose() }
  $check = [IO.Compression.ZipFile]::OpenRead($target)
  try {
    foreach ($entry in $check.Entries) {
      $stream = $entry.Open()
      try { $unpackedHash = (Get-FileHash -InputStream $stream -Algorithm SHA256).Hash }
      finally { $stream.Dispose() }
      $expectedHash = (Get-FileHash -LiteralPath (Join-Path $Base $entry.FullName) -Algorithm SHA256).Hash
      if ($unpackedHash -ne $expectedHash) {throw "Content mismatch $($entry.FullName)"}
    }
    Write-Output ("{0} | {1} verified files | {2:N2} MiB" -f $Name, $check.Entries.Count, ((Get-Item -LiteralPath $target).Length/1MB))
  } finally { $check.Dispose() }
}
Write-GoosePackage -Name 'Play' -Base (Join-Path $root 'dist') -Entries $play
Write-GoosePackage -Name 'WeChat' -Base (Join-Path $root 'dist/wechat') -Entries $game
Write-GoosePackage -Name 'Project' -Base $root -Entries $source
if (Test-Path -LiteralPath (Join-Path $root 'release/pages/index.html')) {
  Write-GoosePackage -Name 'Pages' -Base (Join-Path $root 'release/pages') -Entries @('index.html','.nojekyll')
}
