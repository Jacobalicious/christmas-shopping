# One time: puts only the game in its own public repo, so its link is jacobalicious.github.io/snowball/
Set-Location (Split-Path $PSScriptRoot)
gh repo create Jacobalicious/snowball --public
if ($LASTEXITCODE -ne 0) { Write-Host 'Could not make the repo.'; return }
$sha = git commit-tree master:game -m "Snowball Clash"
git push https://github.com/Jacobalicious/snowball.git "${sha}:refs/heads/master"
if ($LASTEXITCODE -ne 0) { Write-Host 'Could not upload the game.'; return }
gh api -X POST repos/Jacobalicious/snowball/pages -f 'source[branch]=master' -f 'source[path]=/' --silent
if ($LASTEXITCODE -ne 0) { Write-Host 'Could not turn the page on.'; return }
Write-Host 'Done! Tell Claude it worked.'
