import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
if(process.platform!=='win32'){console.error('This desktop shortcut installer is for Windows.');process.exit(1)}
const quote=s=>"'"+s.replaceAll("'","''")+"'";
const command=`& ${quote(process.execPath)} ${quote(fileURLToPath(new URL('./desktop.mjs',import.meta.url)))}`;
const encoded=Buffer.from(command,'utf16le').toString('base64');
const script=`$shell = New-Object -ComObject WScript.Shell; $desktop = [Environment]::GetFolderPath('Desktop'); $link = $shell.CreateShortcut((Join-Path $desktop 'Elan Crisis Command.lnk')); $link.TargetPath = (Join-Path $env:SystemRoot 'System32\\WindowsPowerShell\\v1.0\\powershell.exe'); $link.Arguments = '-NoProfile -WindowStyle Hidden -EncodedCommand ${encoded}'; $link.WorkingDirectory = ${quote(root)}; $link.Description = 'Start Elan locally with browser controls'; $link.WindowStyle = 7; $link.IconLocation = (Join-Path $env:SystemRoot 'System32\\shell32.dll') + ',13'; $link.Save();`;
const r=spawnSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',script],{stdio:'inherit',windowsHide:true});
if(r.error||r.status!==0){console.error('Could not create the shortcut.',r.error?.message||'');process.exit(1)}
console.log('Done. Double-click Elan Crisis Command on your desktop. You can close this terminal.');
