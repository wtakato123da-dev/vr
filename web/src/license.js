// Summarise a VRM's usage license (VRM 1.0 VRMC_vrm.meta or VRM 0.x VRM.meta).
// level: 'free'    – every check below is allowed (完全に使用可能)
//        'limited' – at least one thing is not allowed
//        'unknown' – the file does not say
// items: [{ label, ok: true | false | null, text }]

const CC = {
  CC0: { redist: true, mod: true, commercial: true, credit: false },
  CC_BY: { redist: true, mod: true, commercial: true, credit: true },
  CC_BY_SA: { redist: true, mod: true, commercial: true, credit: true },
  CC_BY_NC: { redist: true, mod: true, commercial: false, credit: true },
  CC_BY_NC_SA: { redist: true, mod: true, commercial: false, credit: true },
  CC_BY_ND: { redist: true, mod: false, commercial: true, credit: true },
  CC_BY_NC_ND: { redist: true, mod: false, commercial: false, credit: true },
  Redistribution_Prohibited: { redist: false, mod: false, commercial: null, credit: null },
};

function finish(items, extra) {
  const checks = items.filter((i) => !i.info);
  let level = 'free';
  if (checks.some((i) => i.ok === false)) level = 'limited';
  else if (checks.some((i) => i.ok == null)) level = checks.every((i) => i.ok == null) ? 'unknown' : 'limited';
  return { level, items, ...extra };
}

export function licenseFromJson(json) {
  const ext = (json && json.extensions) || {};
  if (ext.VRMC_vrm && ext.VRMC_vrm.meta) {
    const m = ext.VRMC_vrm.meta;
    const yes = (v) => (v === true ? true : v === false ? false : null);
    const items = [
      {
        label: 'アバターとして使う',
        ok: m.avatarPermission ? m.avatarPermission === 'everyone' : null,
        text: { everyone: '誰でもOK', onlyAuthor: '作者のみ', onlySeparatelyLicensedPerson: '許可された人のみ' }[m.avatarPermission] || '不明',
      },
      {
        label: '商用利用',
        ok: m.commercialUsage ? m.commercialUsage === 'corporation' : null,
        text: { corporation: '法人もOK', personalProfit: '個人の商用まで', personalNonProfit: '非商用のみ' }[m.commercialUsage] || '不明',
      },
      { label: '暴力表現', ok: yes(m.allowExcessivelyViolentUsage), text: m.allowExcessivelyViolentUsage ? 'OK' : 'NG' },
      { label: '性的表現', ok: yes(m.allowExcessivelySexualUsage), text: m.allowExcessivelySexualUsage ? 'OK' : 'NG' },
      { label: '再配布', ok: yes(m.allowRedistribution), text: m.allowRedistribution ? 'OK' : 'NG' },
      {
        label: '改変',
        ok: m.modification ? m.modification === 'allowModificationRedistribution' : null,
        text:
          { allowModificationRedistribution: '改変・改変物の配布もOK', allowModification: '改変OK（配布はNG）', prohibited: 'NG' }[m.modification] ||
          '不明',
      },
      { label: 'その他の規約', ok: !m.otherLicenseUrl, text: m.otherLicenseUrl ? 'あり（要確認）' : 'なし' },
      { label: 'クレジット表記', info: true, ok: null, text: m.creditNotation === 'unnecessary' ? '不要' : '必要' },
    ];
    return finish(items, { url: m.otherLicenseUrl || m.licenseUrl || '' });
  }
  if (ext.VRM && ext.VRM.meta) {
    const m = ext.VRM.meta;
    const allow = (v) => (v === 'Allow' ? true : v === 'Disallow' ? false : null);
    const lic = CC[m.licenseName] || null;
    const commercial = lic && lic.commercial === false ? false : allow(m.commercialUssageName);
    const items = [
      {
        label: 'アバターとして使う',
        ok: m.allowedUserName ? m.allowedUserName === 'Everyone' : null,
        text: { Everyone: '誰でもOK', OnlyAuthor: '作者のみ', ExplicitlyLicensedPerson: '許可された人のみ' }[m.allowedUserName] || '不明',
      },
      { label: '商用利用', ok: commercial, text: commercial ? 'OK' : commercial === false ? 'NG' : '不明' },
      { label: '暴力表現', ok: allow(m.violentUssageName), text: { Allow: 'OK', Disallow: 'NG' }[m.violentUssageName] || '不明' },
      { label: '性的表現', ok: allow(m.sexualUssageName), text: { Allow: 'OK', Disallow: 'NG' }[m.sexualUssageName] || '不明' },
      { label: '再配布', ok: lic ? lic.redist : null, text: lic ? (lic.redist ? 'OK' : 'NG') : m.licenseName === 'Other' ? '独自の規約（要確認）' : '不明' },
      { label: '改変', ok: lic ? lic.mod : null, text: lic ? (lic.mod ? 'OK' : 'NG') : m.licenseName === 'Other' ? '独自の規約（要確認）' : '不明' },
      { label: 'その他の規約', ok: !m.otherPermissionUrl && !m.otherLicenseUrl, text: m.otherPermissionUrl || m.otherLicenseUrl ? 'あり（要確認）' : 'なし' },
      { label: 'ライセンス', info: true, ok: null, text: (m.licenseName || '不明').replace(/_/g, '-') },
    ];
    if (lic && lic.credit !== null) items.push({ label: 'クレジット表記', info: true, ok: null, text: lic.credit ? '必要' : '不要' });
    return finish(items, { url: m.otherLicenseUrl || m.otherPermissionUrl || '' });
  }
  return { level: 'unknown', items: [], url: '' };
}

/** Same summary from three-vrm's parsed vrm.meta. */
export function licenseFromMeta(meta) {
  if (!meta) return { level: 'unknown', items: [], url: '' };
  return licenseFromJson({ extensions: meta.metaVersion === '0' ? { VRM: { meta } } : { VRMC_vrm: { meta } } });
}

export const LICENSE_LABEL = { free: '✅ 完全に使用可', limited: '⚠ 制限あり', unknown: '❓ 不明' };
