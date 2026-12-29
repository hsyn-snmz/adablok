import { memo } from 'react';
import { num, type PartArt } from '../art-types';
import { BoardLeft, BoardLight, Header, LightMarks } from '../common/board-art';

const Board = memo(function Board() {
  return (
    <>
      <path
        d="M9 0H508Q516 0 519 3L525 9Q528 12 528 18V74L540 88V346L528 360V411Q528 420 519 420H9Q0 420 0 411V9Q0 0 9 0z"
        transform="translate(3 9)"
        fill="#1F2438"
        opacity="0.22"
      />
      <path
        d="M9 0H508Q516 0 519 3L525 9Q528 12 528 18V74L540 88V346L528 360V411Q528 420 519 420H9Q0 420 0 411V9Q0 0 9 0z"
        transform="translate(0 4)"
        fill="#07474E"
      />
      <path
        d="M9 0H508Q516 0 519 3L525 9Q528 12 528 18V74L540 88V346L528 360V411Q528 420 519 420H9Q0 420 0 411V9Q0 0 9 0z"
        fill="url(#art-pcb)"
      />
      <path d="M2 408V11Q2 2 11 2H508Q515 2 518 5" fill="none" stroke="#7FD6DC" strokeWidth="1.6" opacity="0.7" />
      <path
        d="M228 62V112L258 142V276M248 62V118L278 148V276M268 62V124L298 154V276M288 62V130L318 160V276M308 62V136L338 166V276M328 62V142L358 172V276M360 62V150L372 164V276M380 62V144L388 158V276M400 62V138L404 152V276M420 62V132L420 146V276M440 62V126L436 140V276M460 62V120L452 134V276M480 62V114L468 128V276M500 62V108L484 122V276M78 128H150L176 154V236L204 264H232M78 144H140L160 164V244L196 280H232M100 356H190L214 332V300M400 366V384M420 366V384M440 366V384M460 366V384"
        fill="none"
        stroke="#0A6C76"
        strokeWidth="3.2"
        strokeLinejoin="round"
        opacity="0.75"
      />
      <path
        d="M228 62V112L258 142V276M248 62V118L278 148V276M268 62V124L298 154V276M288 62V130L318 160V276M308 62V136L338 166V276M328 62V142L358 172V276M360 62V150L372 164V276M380 62V144L388 158V276M400 62V138L404 152V276M420 62V132L420 146V276M440 62V126L436 140V276M460 62V120L452 134V276M480 62V114L468 128V276M500 62V108L484 122V276M78 128H150L176 154V236L204 264H232M78 144H140L160 164V244L196 280H232M100 356H190L214 332V300M400 366V384M420 366V384M440 366V384M460 366V384"
        transform="translate(-0.8 -0.8)"
        fill="none"
        stroke="#2AA5AE"
        strokeWidth="1"
        strokeLinejoin="round"
        opacity="0.55"
      />
      <circle cx="190" cy="196" r="3.6" fill="#C9A24A" />
      <circle cx="190" cy="196" r="1.7" fill="#0A4F56" />
      <circle cx="214" cy="214" r="3.6" fill="#C9A24A" />
      <circle cx="214" cy="214" r="1.7" fill="#0A4F56" />
      <circle cx="160" cy="300" r="3.6" fill="#C9A24A" />
      <circle cx="160" cy="300" r="1.7" fill="#0A4F56" />
      <circle cx="148" cy="220" r="3.6" fill="#C9A24A" />
      <circle cx="148" cy="220" r="1.7" fill="#0A4F56" />
      <circle cx="120" cy="300" r="3.6" fill="#C9A24A" />
      <circle cx="120" cy="300" r="1.7" fill="#0A4F56" />
      <circle cx="236" cy="232" r="3.6" fill="#C9A24A" />
      <circle cx="236" cy="232" r="1.7" fill="#0A4F56" />
      <BoardLeft />
      <circle cx="520" cy="142" r="15" fill="#0A6771" />
      <circle cx="520" cy="142" r="12.5" fill="#E9EAF4" />
      <path d="M509 144A11 11 0 0 1 523 131.4" fill="none" stroke="#1F2438" strokeWidth="2.6" opacity="0.28" />
      <LightMarks />
      <text x="262" y="226" textAnchor="start" fontSize="58" fontWeight="700" fill="#fff">
        UNO
      </text>
      <rect x="246" y="172" width="170" height="68" rx="12" fill="none" stroke="#fff" strokeWidth="3" opacity="0.9" />
      <rect x="236" y="288" width="284" height="66" rx="4" fill="#1F2438" opacity="0.28" />
      <path d="M242.5 275h9v9h-9z" fill="url(#art-metalH)" />
      <path d="M242.5 341h9v9h-9z" fill="url(#art-metalH)" />
      <path d="M262.5 275h9v9h-9z" fill="url(#art-metalH)" />
      <path d="M262.5 341h9v9h-9z" fill="url(#art-metalH)" />
      <path d="M282.5 275h9v9h-9z" fill="url(#art-metalH)" />
      <path d="M282.5 341h9v9h-9z" fill="url(#art-metalH)" />
      <path d="M302.5 275h9v9h-9z" fill="url(#art-metalH)" />
      <path d="M302.5 341h9v9h-9z" fill="url(#art-metalH)" />
      <path d="M322.5 275h9v9h-9z" fill="url(#art-metalH)" />
      <path d="M322.5 341h9v9h-9z" fill="url(#art-metalH)" />
      <path d="M342.5 275h9v9h-9z" fill="url(#art-metalH)" />
      <path d="M342.5 341h9v9h-9z" fill="url(#art-metalH)" />
      <path d="M362.5 275h9v9h-9z" fill="url(#art-metalH)" />
      <path d="M362.5 341h9v9h-9z" fill="url(#art-metalH)" />
      <path d="M382.5 275h9v9h-9z" fill="url(#art-metalH)" />
      <path d="M382.5 341h9v9h-9z" fill="url(#art-metalH)" />
      <path d="M402.5 275h9v9h-9z" fill="url(#art-metalH)" />
      <path d="M402.5 341h9v9h-9z" fill="url(#art-metalH)" />
      <path d="M422.5 275h9v9h-9z" fill="url(#art-metalH)" />
      <path d="M422.5 341h9v9h-9z" fill="url(#art-metalH)" />
      <path d="M442.5 275h9v9h-9z" fill="url(#art-metalH)" />
      <path d="M442.5 341h9v9h-9z" fill="url(#art-metalH)" />
      <path d="M462.5 275h9v9h-9z" fill="url(#art-metalH)" />
      <path d="M462.5 341h9v9h-9z" fill="url(#art-metalH)" />
      <path d="M482.5 275h9v9h-9z" fill="url(#art-metalH)" />
      <path d="M482.5 341h9v9h-9z" fill="url(#art-metalH)" />
      <path d="M502.5 275h9v9h-9z" fill="url(#art-metalH)" />
      <path d="M502.5 341h9v9h-9z" fill="url(#art-metalH)" />
      <rect x="232" y="282" width="288" height="61" rx="4" fill="url(#art-chip)" />
      <path d="M236 285H516" stroke="#7B8493" strokeWidth="1.5" opacity="0.7" />
      <path d="M232 302A11 11 0 0 1 232 324z" fill="#0C0E11" />
      <circle cx="250" cy="332" r="4" fill="#0C0E11" />
      <circle cx="502" cy="312" r="9" fill="#1D2127" stroke="#3E4550" strokeWidth="1" />
      <text x="372" y="319" textAnchor="middle" fontSize="19" fontWeight="500" fill="#B8C0CB">
        ATMEGA328P
      </text>
      <rect x="486" y="182" width="18" height="18" fill="#1B1E24" stroke="#3B414B" strokeWidth="1" />
      <circle cx="495" cy="191" r="4.2" fill="#D8B55B" />
      <circle cx="494" cy="190" r="1.6" fill="#FFF1C4" />
      <rect x="486" y="200" width="18" height="18" fill="#1B1E24" stroke="#3B414B" strokeWidth="1" />
      <circle cx="495" cy="209" r="4.2" fill="#D8B55B" />
      <circle cx="494" cy="208" r="1.6" fill="#FFF1C4" />
      <rect x="486" y="218" width="18" height="18" fill="#1B1E24" stroke="#3B414B" strokeWidth="1" />
      <circle cx="495" cy="227" r="4.2" fill="#D8B55B" />
      <circle cx="494" cy="226" r="1.6" fill="#FFF1C4" />
      <rect x="504" y="182" width="18" height="18" fill="#1B1E24" stroke="#3B414B" strokeWidth="1" />
      <circle cx="513" cy="191" r="4.2" fill="#D8B55B" />
      <circle cx="512" cy="190" r="1.6" fill="#FFF1C4" />
      <rect x="504" y="200" width="18" height="18" fill="#1B1E24" stroke="#3B414B" strokeWidth="1" />
      <circle cx="513" cy="209" r="4.2" fill="#D8B55B" />
      <circle cx="512" cy="208" r="1.6" fill="#FFF1C4" />
      <rect x="504" y="218" width="18" height="18" fill="#1B1E24" stroke="#3B414B" strokeWidth="1" />
      <circle cx="513" cy="227" r="4.2" fill="#D8B55B" />
      <circle cx="512" cy="226" r="1.6" fill="#FFF1C4" />
      <Header x={138} y={10} count={10} />
      <Header x={350} y={10} count={8} />
      <Header x={210} y={390} count={8} />
      <Header x={390} y={390} count={6} />
      <text transform="translate(143 36) rotate(90)" fontSize="13" fontWeight="600" fill="#fff">
        SCL
      </text>
      <text transform="translate(163 36) rotate(90)" fontSize="13" fontWeight="600" fill="#fff">
        SDA
      </text>
      <text transform="translate(183 36) rotate(90)" fontSize="13" fontWeight="600" fill="#fff">
        AREF
      </text>
      <text transform="translate(203 36) rotate(90)" fontSize="13" fontWeight="600" fill="#fff">
        GND
      </text>
      <text x="228" y="50" textAnchor="middle" fontSize="15" fontWeight="600" fill="#fff">
        13
      </text>
      <text x="248" y="50" textAnchor="middle" fontSize="15" fontWeight="600" fill="#fff">
        12
      </text>
      <text x="268" y="50" textAnchor="middle" fontSize="15" fontWeight="600" fill="#fff">
        11
      </text>
      <text x="288" y="50" textAnchor="middle" fontSize="15" fontWeight="600" fill="#fff">
        10
      </text>
      <text x="308" y="50" textAnchor="middle" fontSize="15" fontWeight="600" fill="#fff">
        9
      </text>
      <text x="328" y="50" textAnchor="middle" fontSize="15" fontWeight="600" fill="#fff">
        8
      </text>
      <text x="360" y="50" textAnchor="middle" fontSize="15" fontWeight="600" fill="#fff">
        7
      </text>
      <text x="380" y="50" textAnchor="middle" fontSize="15" fontWeight="600" fill="#fff">
        6
      </text>
      <text x="400" y="50" textAnchor="middle" fontSize="15" fontWeight="600" fill="#fff">
        5
      </text>
      <text x="420" y="50" textAnchor="middle" fontSize="15" fontWeight="600" fill="#fff">
        4
      </text>
      <text x="440" y="50" textAnchor="middle" fontSize="15" fontWeight="600" fill="#fff">
        3
      </text>
      <text x="460" y="50" textAnchor="middle" fontSize="15" fontWeight="600" fill="#fff">
        2
      </text>
      <text x="480" y="50" textAnchor="middle" fontSize="15" fontWeight="600" fill="#fff">
        1
      </text>
      <text x="500" y="50" textAnchor="middle" fontSize="15" fontWeight="600" fill="#fff">
        0
      </text>
      <text x="279" y="381" textAnchor="middle" fontSize="13" fontWeight="600" fill="#fff">
        3.3V
      </text>
      <text x="308" y="381" textAnchor="middle" fontSize="13" fontWeight="600" fill="#fff">
        5V
      </text>
      <text x="340" y="381" textAnchor="middle" fontSize="13" fontWeight="600" fill="#fff">
        GND
      </text>
      <text x="400" y="381" textAnchor="middle" fontSize="13" fontWeight="600" fill="#fff">
        A0
      </text>
      <text x="420" y="381" textAnchor="middle" fontSize="13" fontWeight="600" fill="#fff">
        A1
      </text>
      <text x="440" y="381" textAnchor="middle" fontSize="13" fontWeight="600" fill="#fff">
        A2
      </text>
      <text x="460" y="381" textAnchor="middle" fontSize="13" fontWeight="600" fill="#fff">
        A3
      </text>
      <text x="480" y="381" textAnchor="middle" fontSize="13" fontWeight="600" fill="#fff">
        A4
      </text>
      <text x="500" y="381" textAnchor="middle" fontSize="13" fontWeight="600" fill="#fff">
        A5
      </text>
    </>
  );
});

export interface UnoArtProps {
  /** Brightness of the light on pin 13, from 0 to 1. */
  led13?: number;
  tx?: boolean;
  rx?: boolean;
  power?: boolean;
}

export function UnoArt({ led13 = 0, tx = false, rx = false, power = true }: UnoArtProps) {
  return (
    <g>
      <Board />
      <BoardLight x={206.5} y={97} color="#FFC21F" on={led13} />
      <BoardLight x={206.5} y={125} color="#FFC21F" on={tx ? 1 : 0} />
      <BoardLight x={206.5} y={147} color="#FFC21F" on={rx ? 1 : 0} />
      <BoardLight x={480.5} y={137} color="#54E38A" on={power ? 1 : 0} />
    </g>
  );
}

export const Art: PartArt = ({ state }) => (
  <UnoArt
    led13={num(state['led13'])}
    tx={Boolean(state['tx'])}
    rx={Boolean(state['rx'])}
    power={state['power'] !== false}
  />
);
