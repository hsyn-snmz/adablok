const KEYWORDS = `alignas alignof and and_eq asm auto bitand bitor bool break case catch char char16_t char32_t class compl
const constexpr const_cast continue decltype default delete do double dynamic_cast else enum explicit export extern false
float for friend goto if inline int long mutable namespace new noexcept not not_eq nullptr operator or or_eq private
protected public register reinterpret_cast return short signed sizeof static static_assert static_cast struct switch
template this thread_local throw true try typedef typeid typename union unsigned using virtual void volatile wchar_t
while xor xor_eq`;
const ARDUINO = `setup loop main HIGH LOW INPUT OUTPUT INPUT_PULLUP LED_BUILTIN A0 A1 A2 A3 A4 A5 A6 A7 SDA SCL SS MOSI MISO
SCK PI HALF_PI TWO_PI DEG_TO_RAD RAD_TO_DEG EULER SERIAL DISPLAY LSBFIRST MSBFIRST CHANGE FALLING RISING DEFAULT EXTERNAL
INTERNAL INTERNAL1V1 INTERNAL2V56 byte word boolean String Serial Serial1 Serial2 Serial3 Stream Print pinMode digitalWrite digitalRead analogRead analogWrite
analogReference pulseIn pulseInLong shiftIn shiftOut tone noTone delay delayMicroseconds millis micros min max abs round
radians degrees sq sqrt pow sin cos tan floor ceil random randomSeed map constrain bit bitRead bitWrite bitSet bitClear
lowByte highByte interrupts noInterrupts attachInterrupt detachInterrupt digitalPinToInterrupt isAlpha isDigit isSpace
yield init F B0 B1 PORTB PORTC PORTD DDRB DDRC DDRD PINB PINC PIND SP`;
const RESERVED = new Set(`${KEYWORDS} ${ARDUINO}`.split(/\s+/));

export type NameProblem = 'empty' | 'letters' | 'reserved' | 'taken';

/** Checks a name the way the compiler would, before the compiler has to. */
export function checkName(name: string, taken: Iterable<string> = []): NameProblem | null {
  if (name === '') return 'empty';
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name) || name.startsWith('__') || /^_[A-Z]/.test(name)) return 'letters';
  if (RESERVED.has(name)) return 'reserved';
  return [...taken].includes(name) ? 'taken' : null;
}

const LETTERS: Record<string, string> = { ı: 'i', ß: 'ss', æ: 'ae', œ: 'oe', ø: 'o', ł: 'l', đ: 'd', ð: 'd', þ: 'th' };

/** A valid name close to what was typed: `ışık değeri` becomes `isikDegeri`. */
export function suggestName(wanted: string, taken: Iterable<string> = [], fallback = 'x'): string {
  const plain = wanted
    .replace(/İ/g, 'I')
    .replace(/[ıßæœøłđðþ]/g, (letter) => LETTERS[letter]!)
    .normalize('NFD')
    .replace(/\p{M}/gu, '');
  const words = plain.split(/[^A-Za-z0-9_]+/).filter((word) => word !== '');
  let name = words.map((word, index) => (index === 0 ? word : word[0]!.toUpperCase() + word.slice(1))).join('');
  name = name.replace(/^[0-9]+/, (digits) => (name === digits ? `${fallback}${digits}` : `n${digits}`));
  name = name.replace(/^_+(?=[A-Z_])/, '');
  if (name === '') name = fallback;
  const used = new Set(taken);
  if (checkName(name, used) === null) return name;
  for (let number = 2; ; number++) if (checkName(`${name}${number}`, used) === null) return `${name}${number}`;
}
