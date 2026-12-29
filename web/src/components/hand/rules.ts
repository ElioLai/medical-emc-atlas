export type Mode = 'eft' | 'cs' | 'ce';
export type Role = 'patient' | 'grip' | 'both';
export type Contact = 'foil' | 'direct' | 'insulated';
export type Option = { mode: Mode; role: Role; contact: Contact; std: 'yy' | 'iec'; english: boolean };
export type HandOptions = Omit<Option, 'mode' | 'english'>;
export function isHandMode(mode: string): mode is Mode {
  return mode === 'cs' || mode === 'eft' || mode === 'ce';
}

// Illustrative branches only. Keep these choices separate from the reviewed
// lab data and never use them to modify a full-scale test setup.
export function model(s: Option) {
  const { mode, role, contact, std, english } = s;
  const t = (zh: string, en: string) => (english ? en : zh);
  const patient = role !== 'grip',
    grip = role !== 'patient',
    ce = mode === 'ce',
    cs = mode === 'cs',
    cn = std === 'yy';
  const isolated = patient && cn && ce,
    connected = patient && !isolated;
  const direct = connected && contact === 'direct',
    insulated = connected && contact === 'insulated';
  const clamp = cs && patient;
  const branches = Number(connected) + Number(grip);
  const am = mode === 'eft' ? '6.2.4.2' : '6.2.6.2';
  const title =
    role === 'both'
      ? t('患者与操作者', 'Patient and operator')
      : grip
        ? t('操作者手持端', 'Hand-held equipment')
        : t('患者耦合端', 'Patient coupling');
  const clause = cn
    ? ce
      ? [
          ...(patient ? ['YY 9706.102—2021 §6.1.1.2 a)'] : []),
          ...(grip ? ['GB 4824—2025 / CISPR 11 §7.3.5'] : []),
        ].join(' · ')
      : 'YY 9706.102—2021 §' +
        am +
        ' ' +
        (patient ? 'a), c)' : '') +
        (role === 'both' ? ', ' : '') +
        (grip ? 'd)' : '')
    : 'IEC 60601-1-2 Ed. 4.1 ' +
      (ce
        ? '§7.1.10 · §4.3.2'
        : [
            ...(patient ? ['§8.3', '§4.3.2'] : []),
            ...(grip ? ['§8.4'] : []),
            ...(clamp ? [t('表 7 a)', 'Table 7 a)')] : []),
          ].join(' · '));
  const method = isolated
    ? t('患者端不另接地', 'No intentional patient ground')
    : !patient
      ? t('金属箔覆盖握持区', 'Foil on the grip')
      : direct
        ? t('M 端直连患者接触点', 'M directly to the contact')
        : insulated
          ? t('绝缘层隔开电极与金属箔', 'Insulate the foil from the electrode')
          : t('金属箔覆盖患者接触面', 'Foil over the contact area');
  const explain = isolated
    ? t(
        '保留患者线。患者耦合点不另加有意的导电或电容接地。切到 IEC 对比患者端的变化。',
        'Keep the patient cable. Do not intentionally couple the patient point to earth, conductively or capacitively. Switch to IEC to compare.'
      )
    : !patient
      ? t(
          '绝缘握持区仅覆盖正常使用中握持的位置，金属箔经 M 端接串联 RC，另一端接参考地。若整机为金属外壳（含涂漆金属，见 CISPR 11 §8.2.3），则无需贴箔，M 端直连金属体。',
          'For insulating grips, cover only the area normally held and wire the foil to M and the series RC to reference ground. If the casing is entirely metal (including painted metal, CISPR 11 §8.2.3), omit foil and connect M directly to the metal body.'
        )
      : direct
        ? t(
            '导电接触点直接连到 RC 的 M 端，无需在电极上再包金属箔。',
            'Wire the conductive contact directly to M on the RC network. No foil is added over the contact.'
          )
        : insulated
          ? t(
              '仅当直连后难以验证正常运行时，才可在电极与箔间加不超过 5 mm 的绝缘层。M 端只接箔。',
              'Only if a direct connection prevents verifying normal operation, add up to 5 mm of insulation between electrode and foil. Connect M only to the foil.'
            )
          : t(
              '按正常使用时患者接触的面积和位置贴箔。金属箔接 RC 的 M 端，另一端接参考地。',
              'Match the area and position of normal patient contact. Connect the foil to M and the other end of the RC network to the reference ground.'
            );
  const test =
    mode === 'eft'
      ? patient
        ? t(
            '患者线保持连接，不对它直接施加脉冲群。本例省略受试电源线的注入装置。',
            'Keep the patient cable connected. Do not apply bursts directly to it. The mains injection setup is outside this view.'
          )
        : t(
            '握持位置按预期使用确定。电源线上的脉冲群注入装置在本视图外。',
            'Use the intended grip area. Mains burst injection is outside this view.'
          )
      : cs
        ? patient
          ? t(
              '本例用电流钳注入患者线。不适用时换电磁钳。注入点与患者耦合点之间不加去耦装置。',
              'Use a current clamp on the patient cable, or an EM clamp if unsuitable. No decoupler between the clamp and patient point.'
            )
          : t(
              '此处只展示手持端接法。受试电源线上的注入装置在本视图外。',
              'Only the hand-held termination is shown. The mains injection setup is outside this view.'
            )
        : cn
          ? patient && !grip
            ? t(
                '无意的对地分布电容不宜超过 250 pF。应记录实际采用的患者电缆终端。',
                'Unintentional capacitance to earth should not exceed 250 pF. Document the patient cable termination.'
              )
            : patient
              ? t(
                  '按 YY 保留患者电缆（无意对地分布电容不宜大于 250 pF）。手持端仅示意符合 CISPR 11 条件的设备，GB 版本待复核。',
                  'Keep the patient cable per YY (unintentional capacitance to earth should not exceed 250 pF). The grip example assumes CISPR 11 applies. Confirm the applicable GB edition.'
                )
              : t(
                  '按 CISPR 11 的手持设备条件示意，GB 版本待复核。未画电源网络和接收机。',
                  'This example assumes CISPR 11 applies to the hand-held equipment. Confirm the GB edition. The mains network and receiver are omitted.'
                )
          : t(
              '本例为电源端骚扰电压测量。按 IEC 4.1 的附加端接要求展示，不代表全部发射试验。',
              'Mains terminal voltage only. This shows the added IEC 4.1 termination requirements, not all emissions tests.'
            );
  const patientPoint = isolated
    ? t('患者端 · 不另接地', 'No added ground')
    : direct
      ? t('导电接触点', 'Direct contact')
      : insulated
        ? t('绝缘层上方的箔', 'Foil on insulator')
        : t('患者端金属箔', 'Patient foil');
  const gripPoint = t('握持区金属箔', 'Grip foil');
  const branch = (isGrip: boolean) => {
    const omit = !isGrip && isolated;
    return {
      grip: isGrip,
      omit,
      name: isGrip ? t('操作者', 'Operator') : t('患者', 'Patient'),
      key: isGrip ? 'g' : 'p',
      points: omit
        ? [
            t('患者电缆', 'Patient cable'),
            t('患者耦合点', 'Patient point'),
            t('无有意对地连接', 'No intentional earth path'),
          ]
        : [
            isGrip ? gripPoint : patientPoint,
            t('M 端', 'Terminal M'),
            t('串联 RC', 'Series RC'),
            t('参考地', 'Reference'),
          ],
    };
  };
  return {
    ...s,
    t,
    patient,
    grip,
    ce,
    isolated,
    connected,
    direct,
    insulated,
    clamp,
    branches,
    method,
    explain,
    test,
    title,
    clause,
    patientPoint,
    gripPoint,
    rows: [...(patient ? [branch(false)] : []), ...(grip ? [branch(true)] : [])],
  };
}
export type State = ReturnType<typeof model>;
