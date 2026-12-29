export interface WatchedVariable {
  name: string;
  /** C++ type as written in the program. */
  type: string;
  /** Lists show several values. */
  list: boolean;
  address: number;
  size: number;
}

const SIZES: Record<string, number> = {
  bool: 1,
  byte: 1,
  char: 1,
  'unsigned char': 1,
  int: 2,
  'unsigned int': 2,
  word: 2,
  long: 4,
  'unsigned long': 4,
  float: 4,
  double: 4,
  String: 6,
};
const LONGEST_TEXT = 60;
const LONGEST_LIST = 12;

const number = (value: number): string =>
  Number.isFinite(value) ? String(Number(value.toPrecision(6))) : String(value);

function readText(memory: DataView, address: number, length: number): string {
  const end = Math.min(address + Math.min(length, LONGEST_TEXT), memory.byteLength);
  if (address <= 0 || end <= address) return '';
  return new TextDecoder().decode(new Uint8Array(memory.buffer, memory.byteOffset + address, end - address));
}

function readOne(memory: DataView, type: string, address: number): string | null {
  switch (type) {
    case 'bool':
      return memory.getUint8(address) ? 'true' : 'false';
    case 'byte':
    case 'unsigned char':
      return String(memory.getUint8(address));
    case 'char': {
      const code = memory.getUint8(address);
      return code >= 32 && code < 127 ? `'${String.fromCharCode(code)}'` : String(memory.getInt8(address));
    }
    case 'int':
      return String(memory.getInt16(address, true));
    case 'unsigned int':
    case 'word':
      return String(memory.getUint16(address, true));
    case 'long':
      return String(memory.getInt32(address, true));
    case 'unsigned long':
      return String(memory.getUint32(address, true));
    case 'float':
    case 'double':
      return number(memory.getFloat32(address, true));
    case 'String':
      return `"${readText(memory, memory.getUint16(address, true), memory.getUint16(address + 4, true))}"`;
    default:
      return null;
  }
}

/** The value of a global variable as text; null when its type cannot be shown. */
export function readVariable(memory: DataView, { type, list, address, size }: WatchedVariable): string | null {
  const base = type.replace(/^(?:const|static|volatile)\s+/g, '').trim();
  const step = SIZES[base];
  if (!step || address + size > memory.byteLength) return null;
  if (!list) return readOne(memory, base, address);
  if (base === 'char') return `"${readText(memory, address, size).split('\0')[0]}"`;
  const count = Math.floor(size / step);
  const values = Array.from({ length: Math.min(count, LONGEST_LIST) }, (_, index) =>
    readOne(memory, base, address + index * step),
  );
  return `${values.join(', ')}${count > LONGEST_LIST ? ', …' : ''}`;
}
