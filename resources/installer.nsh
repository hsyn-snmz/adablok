; Offers the driver for clone boards (CH340) during the installation. Only this step asks for an administrator.
; The page is left out when the driver is already there; a silent installation leaves the driver out as well.

!ifndef BUILD_UNINSTALLER
  Var driverBox
  Var driverWanted

  !macro customPageAfterChangeDir
    Page custom driverPage driverPageLeave

    Function driverPage
      ReadRegStr $0 HKLM "SYSTEM\CurrentControlSet\Services\CH341SER_A64" "ImagePath"
      ${If} $0 != ""
      ${OrIf} ${isUpdated}
        Abort
      ${EndIf}
      !insertmacro MUI_HEADER_TEXT "$(driverTitle)" "$(driverSubtitle)"
      nsDialogs::Create 1018
      Pop $0
      ${If} $0 == error
        Abort
      ${EndIf}
      ${NSD_CreateLabel} 0 0 100% 48u "$(driverText)"
      Pop $0
      ${NSD_CreateCheckbox} 0 56u 100% 12u "$(driverChoice)"
      Pop $driverBox
      ${If} $driverWanted != "no"
        ${NSD_Check} $driverBox
      ${EndIf}
      nsDialogs::Show
    FunctionEnd

    Function driverPageLeave
      ${NSD_GetState} $driverBox $0
      ${If} $0 == ${BST_CHECKED}
        StrCpy $driverWanted "yes"
      ${Else}
        StrCpy $driverWanted "no"
      ${EndIf}
    FunctionEnd
  !macroend

  !macro customInstall
    ${If} $driverWanted == "yes"
      ; This installer is a 32-bit program and would otherwise look for pnputil in SysWOW64.
      ${DisableX64FSRedirection}
      ClearErrors
      ExecShellWait "runas" "$WINDIR\System32\pnputil.exe" '/add-driver "$INSTDIR\resources\tools\drivers\ch340\CH341SER.INF" /install' SW_HIDE
      ; Only a "no" to the question of Windows counts: without a board plugged in, the driver just waits in the store.
      StrCpy $0 "done"
      ${If} ${Errors}
        StrCpy $0 "refused"
      ${EndIf}
      ${EnableX64FSRedirection}
      ${If} $0 == "refused"
        MessageBox MB_OK|MB_ICONINFORMATION "$(driverLater)" /SD IDOK
      ${EndIf}
    ${EndIf}
  !macroend

  !macro customHeader
    LangString driverTitle ${LANG_ENGLISH} "Driver for clone boards"
    LangString driverSubtitle ${LANG_ENGLISH} "Many low-priced Arduino boards need it."
    LangString driverText ${LANG_ENGLISH} "Boards with a CH340 chip need a driver before the computer can find them. Original Arduino boards do not need it. If you are not sure, leave it ticked. Windows will ask for permission."
    LangString driverChoice ${LANG_ENGLISH} "Install the driver for clone boards"
    LangString driverLater ${LANG_ENGLISH} "The driver was not installed. You can install it later in the settings of Adablok."

    LangString driverTitle ${LANG_TURKISH} "Klon kart sürücüsü"
    LangString driverSubtitle ${LANG_TURKISH} "Uygun fiyatlı Arduino kartlarının çoğu bunu ister."
    LangString driverText ${LANG_TURKISH} "CH340 çipli kartları bilgisayarın bulabilmesi için sürücü gerekir. Orijinal Arduino kartları istemez. Emin değilsen işaretli bırak. Windows izin isteyecek."
    LangString driverChoice ${LANG_TURKISH} "Klon kart sürücüsünü kur"
    LangString driverLater ${LANG_TURKISH} "Sürücü kurulmadı. Sonradan Adablok ayarlarından kurabilirsin."

    LangString driverTitle ${LANG_SPANISHINTERNATIONAL} "Controlador para placas clónicas"
    LangString driverSubtitle ${LANG_SPANISHINTERNATIONAL} "Muchas placas Arduino económicas lo necesitan."
    LangString driverText ${LANG_SPANISHINTERNATIONAL} "Las placas con chip CH340 necesitan un controlador para que el ordenador las encuentre. Las placas Arduino originales no lo necesitan. Si no estás seguro, déjalo marcado. Windows pedirá permiso."
    LangString driverChoice ${LANG_SPANISHINTERNATIONAL} "Instalar el controlador para placas clónicas"
    LangString driverLater ${LANG_SPANISHINTERNATIONAL} "El controlador no se instaló. Puedes instalarlo más tarde en los ajustes de Adablok."

    LangString driverTitle ${LANG_PORTUGUESEBR} "Driver para placas clone"
    LangString driverSubtitle ${LANG_PORTUGUESEBR} "Muitas placas Arduino de baixo custo precisam dele."
    LangString driverText ${LANG_PORTUGUESEBR} "Placas com o chip CH340 precisam de um driver para o computador encontrá-las. As placas Arduino originais não precisam. Se não tiver certeza, deixe marcado. O Windows vai pedir permissão."
    LangString driverChoice ${LANG_PORTUGUESEBR} "Instalar o driver para placas clone"
    LangString driverLater ${LANG_PORTUGUESEBR} "O driver não foi instalado. Você pode instalá-lo depois nas configurações do Adablok."

    LangString driverTitle ${LANG_GERMAN} "Treiber für Klon-Boards"
    LangString driverSubtitle ${LANG_GERMAN} "Viele günstige Arduino-Boards brauchen ihn."
    LangString driverText ${LANG_GERMAN} "Boards mit CH340-Chip brauchen einen Treiber, damit der Computer sie findet. Originale Arduino-Boards brauchen ihn nicht. Wenn du unsicher bist, lass das Häkchen gesetzt. Windows fragt nach der Erlaubnis."
    LangString driverChoice ${LANG_GERMAN} "Treiber für Klon-Boards installieren"
    LangString driverLater ${LANG_GERMAN} "Der Treiber wurde nicht installiert. Du kannst ihn später in den Einstellungen von Adablok installieren."

    LangString driverTitle ${LANG_FRENCH} "Pilote pour cartes clones"
    LangString driverSubtitle ${LANG_FRENCH} "Beaucoup de cartes Arduino bon marché en ont besoin."
    LangString driverText ${LANG_FRENCH} "Les cartes avec une puce CH340 ont besoin d’un pilote pour que l’ordinateur les trouve. Les cartes Arduino d’origine n’en ont pas besoin. Dans le doute, laisse la case cochée. Windows demandera la permission."
    LangString driverChoice ${LANG_FRENCH} "Installer le pilote pour cartes clones"
    LangString driverLater ${LANG_FRENCH} "Le pilote n’a pas été installé. Tu peux l’installer plus tard dans les réglages d’Adablok."
  !macroend
!endif
