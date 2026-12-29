/** Colours shared by all part drawings. Rendered once per window; the drawings refer to these ids. */
export function PartDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <linearGradient id="art-led_red" x1="0" y1="0" x2="1" y2="0.25">
          <stop offset="0" stopColor="#FF9C8F" />
          <stop offset="0.3" stopColor="#E8332A" />
          <stop offset="0.72" stopColor="#E8332A" />
          <stop offset="1" stopColor="#8E0F14" />
        </linearGradient>
        <linearGradient id="art-fl_red" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FF9C8F" />
          <stop offset="0.35" stopColor="#E8332A" />
          <stop offset="1" stopColor="#8E0F14" />
        </linearGradient>
        <radialGradient id="art-gl_red" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FF5A3C" stopOpacity="0.85" />
          <stop offset="0.35" stopColor="#FF5A3C" stopOpacity="0.38" />
          <stop offset="1" stopColor="#FF5A3C" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="art-on_red" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="0.35" stopColor="#FF9C8F" stopOpacity="0.95" />
          <stop offset="1" stopColor="#FF5A3C" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="art-led_yellow" x1="0" y1="0" x2="1" y2="0.25">
          <stop offset="0" stopColor="#FFF0A3" />
          <stop offset="0.3" stopColor="#F7B90F" />
          <stop offset="0.72" stopColor="#F7B90F" />
          <stop offset="1" stopColor="#A86400" />
        </linearGradient>
        <linearGradient id="art-fl_yellow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF0A3" />
          <stop offset="0.35" stopColor="#F7B90F" />
          <stop offset="1" stopColor="#A86400" />
        </linearGradient>
        <radialGradient id="art-gl_yellow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFCB2E" stopOpacity="0.85" />
          <stop offset="0.35" stopColor="#FFCB2E" stopOpacity="0.38" />
          <stop offset="1" stopColor="#FFCB2E" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="art-on_yellow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="0.35" stopColor="#FFF0A3" stopOpacity="0.95" />
          <stop offset="1" stopColor="#FFCB2E" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="art-led_green" x1="0" y1="0" x2="1" y2="0.25">
          <stop offset="0" stopColor="#A9F0B8" />
          <stop offset="0.3" stopColor="#22A654" />
          <stop offset="0.72" stopColor="#22A654" />
          <stop offset="1" stopColor="#0A5A2C" />
        </linearGradient>
        <linearGradient id="art-fl_green" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#A9F0B8" />
          <stop offset="0.35" stopColor="#22A654" />
          <stop offset="1" stopColor="#0A5A2C" />
        </linearGradient>
        <radialGradient id="art-gl_green" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#3FE07C" stopOpacity="0.85" />
          <stop offset="0.35" stopColor="#3FE07C" stopOpacity="0.38" />
          <stop offset="1" stopColor="#3FE07C" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="art-on_green" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="0.35" stopColor="#A9F0B8" stopOpacity="0.95" />
          <stop offset="1" stopColor="#3FE07C" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="art-led_blue" x1="0" y1="0" x2="1" y2="0.25">
          <stop offset="0" stopColor="#A9CBFF" />
          <stop offset="0.3" stopColor="#2B66E0" />
          <stop offset="0.72" stopColor="#2B66E0" />
          <stop offset="1" stopColor="#0E2F86" />
        </linearGradient>
        <linearGradient id="art-fl_blue" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#A9CBFF" />
          <stop offset="0.35" stopColor="#2B66E0" />
          <stop offset="1" stopColor="#0E2F86" />
        </linearGradient>
        <radialGradient id="art-gl_blue" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#4F8DFF" stopOpacity="0.85" />
          <stop offset="0.35" stopColor="#4F8DFF" stopOpacity="0.38" />
          <stop offset="1" stopColor="#4F8DFF" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="art-on_blue" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="0.35" stopColor="#A9CBFF" stopOpacity="0.95" />
          <stop offset="1" stopColor="#4F8DFF" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="art-metal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F4F6F8" />
          <stop offset="0.45" stopColor="#C3CAD1" />
          <stop offset="0.55" stopColor="#9BA4AD" />
          <stop offset="1" stopColor="#D9DEE3" />
        </linearGradient>
        <linearGradient id="art-metalH" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8E979F" />
          <stop offset="0.3" stopColor="#F7F9FA" />
          <stop offset="0.6" stopColor="#C0C7CE" />
          <stop offset="1" stopColor="#7C858D" />
        </linearGradient>
        <linearGradient id="art-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FBE9C6" />
          <stop offset="0.28" stopColor="#F0CF98" />
          <stop offset="0.65" stopColor="#D9AC6C" />
          <stop offset="1" stopColor="#A87740" />
        </linearGradient>
        <linearGradient id="art-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="0.3" stopColor="#fff" stopOpacity="0.05" />
          <stop offset="0.6" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.42" />
        </linearGradient>
        <linearGradient id="art-plate" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F1F4F6" />
          <stop offset="0.5" stopColor="#CDD4DA" />
          <stop offset="1" stopColor="#A9B2BA" />
        </linearGradient>
        <radialGradient id="art-cap" cx="0.36" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#FFE27A" />
          <stop offset="0.55" stopColor="#F7B90F" />
          <stop offset="1" stopColor="#C98500" />
        </radialGradient>
        <radialGradient id="art-capd" cx="0.42" cy="0.4" r="0.75">
          <stop offset="0" stopColor="#F2BE33" />
          <stop offset="0.6" stopColor="#DB9B07" />
          <stop offset="1" stopColor="#A66C00" />
        </radialGradient>
        <radialGradient id="art-bz" cx="0.34" cy="0.28" r="0.85">
          <stop offset="0" stopColor="#5A616E" />
          <stop offset="0.55" stopColor="#343A45" />
          <stop offset="1" stopColor="#1B1F27" />
        </radialGradient>
        <radialGradient id="art-bz2" cx="0.65" cy="0.7" r="0.8">
          <stop offset="0" stopColor="#3C434F" />
          <stop offset="1" stopColor="#22272F" />
        </radialGradient>
        <radialGradient id="art-hole" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000" />
          <stop offset="0.7" stopColor="#0B0D11" />
          <stop offset="1" stopColor="#3A414D" />
        </radialGradient>
        <linearGradient id="art-pcb" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#12909B" />
          <stop offset="0.5" stopColor="#0E7E89" />
          <stop offset="1" stopColor="#0A6771" />
        </linearGradient>
        <linearGradient id="art-hdr" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3B414B" />
          <stop offset="0.25" stopColor="#23272E" />
          <stop offset="1" stopColor="#15181D" />
        </linearGradient>
        <linearGradient id="art-chip" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4A505B" />
          <stop offset="0.12" stopColor="#2E333B" />
          <stop offset="1" stopColor="#1A1D23" />
        </linearGradient>
        <linearGradient id="art-usb" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FAFBFC" />
          <stop offset="0.12" stopColor="#D3D9DE" />
          <stop offset="0.5" stopColor="#EEF1F3" />
          <stop offset="0.85" stopColor="#B4BCC4" />
          <stop offset="1" stopColor="#868F98" />
        </linearGradient>
        <linearGradient id="art-jack" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#565D69" />
          <stop offset="0.2" stopColor="#2D323A" />
          <stop offset="1" stopColor="#14171C" />
        </linearGradient>
        <linearGradient id="art-bbd" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#EEEFEA" />
        </linearGradient>
        <linearGradient id="art-tr" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#C9CCC4" />
          <stop offset="0.35" stopColor="#E2E4DD" />
          <stop offset="1" stopColor="#F7F8F4" />
        </linearGradient>
        <radialGradient id="art-can" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.6" stopColor="#CDD3D9" />
          <stop offset="1" stopColor="#8D969F" />
        </radialGradient>
      </defs>
    </svg>
  );
}
