# Genera versiones sin GO de los scripts para pegarlas en el panel SQL de Somee.
# Cada lote separado por GO se envuelve en EXEC(N'...') para que corra en su propio ámbito, igual que con GO.
$s = Split-Path $PSScriptRoot -Parent
$utf8bom = New-Object System.Text.UTF8Encoding($true)

function Convert-Sql($path) {
    $txt = [IO.File]::ReadAllText($path, [Text.Encoding]::UTF8)
    $out = New-Object System.Text.StringBuilder
    foreach ($b in [regex]::Split($txt, '(?im)^[ \t]*GO[ \t]*\r?$')) {
        $sinComentarios = ($b -split "\r?\n" | Where-Object { $_.Trim() -ne '' -and $_.Trim() -notmatch '^--' })
        if (-not $sinComentarios) { continue }
        $null = $out.Append("EXEC(N'" + $b.Trim().Replace("'", "''") + "');`r`n`r`n")
    }
    "-- ===== $(Split-Path $path -Leaf) =====`r`n" + $out.ToString()
}

function Write-Somee($dest, $desc, $srcs) {
    $names = ($srcs | ForEach-Object { Split-Path $_ -Leaf }) -join ', '
    $head = "-- $desc`r`n-- Generado a partir de: $names (sin separadores GO).`r`n-- Archivo GENERADO: no editar a mano; regenerar con Scripts/somee/generar.ps1.`r`n-- Debe correrse sobre una base nueva.`r`nSET XACT_ABORT ON;`r`n`r`n"
    $body = ($srcs | ForEach-Object { Convert-Sql $_ }) -join ''
    [IO.File]::WriteAllText($dest, $head + $body, $utf8bom)
}

Write-Somee "$PSScriptRoot\Somee_1_Instalacion.sql" 'Instalacion del esquema, password hash, rol mecanico y permisos de pantalla.' @("$s\01_Taller_SQLServer2022_Schemas.sql", "$s\02_AgregarPasswordHash.sql", "$s\03_AgregarRolMecanico.sql", "$s\06_PermisosPantallaRoles.sql")
Write-Somee "$PSScriptRoot\Somee_2_DatosPrueba_Opcional.sql" 'Datos de prueba (opcional).' @("$s\04_DatosPrueba.sql")
Get-ChildItem $PSScriptRoot -Filter *.sql | ForEach-Object { "{0} {1:N1} KB" -f $_.Name, ($_.Length / 1KB) }
