import { useLocale } from '../../i18n/locale';

export function LanWiring() {
  const { english } = useLocale();
  return (
    <svg className="lan-wiring" viewBox="0 0 344 149" role="img" aria-label={english
      ? 'Ethernet links the EUT and AE through the AAN. A coaxial cable connects its RF port to the EMI receiver. Supply omitted.'
      : '受试设备和通信对端通过 AAN 连接。AAN 的 RF 口经同轴线接 EMI 接收机。图中省略供电支路。'}>
      <g strokeWidth="1.2">
        <rect x="2" y="11" width="79" height="54" rx="8" fill="#edf6ff" stroke="#4c95c9"/>
        <rect x="263" y="11" width="79" height="54" rx="8" fill="#fff6ed" stroke="#dc8846"/>
        <rect x="119" y="4" width="106" height="68" rx="8" fill="#183956" stroke="#183956"/>
        <rect x="100" y="106" width="144" height="39" rx="8" fill="#ecf8f5" stroke="#408a76"/>
      </g>
      <g strokeWidth="3" strokeLinecap="round" fill="none">
        <path stroke="#0879bd" d="M81 38 H119"/>
        <path stroke="#d76811" d="M225 38 H263"/>
        <path stroke="#008464" d="M172 72 V106"/>
      </g>
      <g fontSize="14" fontWeight="650" textAnchor="middle" fill="#183956">
        <text x="41" y="34">EUT</text>
        <text x="303" y="34">AE</text>
        <text x="172" y="28" fill="white">AAN / ISN</text>
        <text x="172" y="131">{english ? 'EMI receiver' : 'EMI 接收机'}</text>
        <g fontSize="11.5" fontWeight="500">
          <text x="41" y="53">{english ? 'Device' : '受试设备'}</text>
          <text x="303" y="53">{english ? 'Link partner' : '通信对端'}</text>
          <text x="100" y="30" fill="#0065a2">{english ? 'LAN' : '网线'}</text>
          <text x="244" y="30" fill="#98420a">{english ? 'LAN' : '网线'}</text>
          <text x="180" y="93" fill="#00694f" textAnchor="start">{english ? 'Coax' : '同轴线'}</text>
          <g fill="#e0f4ff">
            <text x="138" y="44">EUT</text>
            <text x="208" y="44">AE</text>
            <text x="172" y="63">RF</text>
          </g>
        </g>
      </g>
    </svg>
  );
}
