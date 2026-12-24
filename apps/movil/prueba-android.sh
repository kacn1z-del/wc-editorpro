#!/usr/bin/env bash
# Instala el APK en el teléfono simulado, lo abre y revisa lo principal. Deja fotos en fotos/
set -u; P=com.kenychinchilla.wclegal; mal=0; mkdir -p fotos
foto() { adb exec-out screencap -p > "fotos/$1.png"; }
ve() { adb shell uiautomator dump /sdcard/v.xml >/dev/null 2>&1; adb exec-out cat /sdcard/v.xml 2>/dev/null; }
espera() { for _ in $(seq "$2"); do ve | grep -qE "$1" && return 0; sleep 3; done; return 1; }
ok() { if [ "$2" = 0 ]; then echo "✓ $1"; else echo "✗ $1"; mal=1; fi; }
toca() { local b; b=$(ve | grep -oE "(text|content-desc)=\"$1\"[^>]*bounds=\"\[[0-9,]+\]\[[0-9,]+\]\"" | head -1 | grep -oE '[0-9]+' | tail -4); [ -n "$b" ] || return 1; set -- $b; adb shell input tap $((($1 + $3) / 2)) $((($2 + $4) / 2)); sleep 2; }
adb install -r WC-Legal-prueba.apk >/dev/null; ok "se instala" $?
adb logcat -c; adb shell am start -W -n $P/.MainActivity >/dev/null
espera 'Inicio|Documento en blanco|Nuevo' 30; ok "abre la pantalla de inicio" $?; foto 1-inicio
adb shell input keyevent 4; sleep 2; espera 'Documento nuevo' 5; ok "el botón atrás lleva al documento" $?; foto 2-documento
adb shell input tap 540 1000; sleep 2; adb shell input text 'Hola%sdesde%sAndroid'; sleep 3; foto 3-escribiendo; adb shell input keyevent 4; sleep 2; espera 'Hola desde Android' 5; ok "se puede escribir" $?
adb shell input keyevent 3; sleep 2; adb shell am force-stop $P; adb shell am start -W -n $P/.MainActivity >/dev/null; espera 'Inicio|Nuevo' 20; adb shell input keyevent 4; espera 'Hola desde Android' 8; ok "al volver sigue lo escrito" $?; foto 4-vuelta
adb logcat -d | grep -E 'FATAL EXCEPTION|ReactNativeJS.*Error' > fotos/errores.txt; [ ! -s fotos/errores.txt ]; ok "sin errores" $?; ve > fotos/pantalla.xml; [ $mal = 0 ] && echo "Todo bien"; exit $mal
