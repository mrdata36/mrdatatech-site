import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { EASE_ENGINEERING, RevealBlock } from '../components/MotionPrimitives';

const PILLARS = {
  build: {
    label: 'BUILD',
    titleEn: 'Software & Infrastructure Engineering',
    titleSw: 'Uhandisi wa Programu na Miundombinu',
    bodyEn:
      'We architect clean, reliable business software—from Pharmacy POS and School systems to custom web applications and APIs—designed around real local workflows and offline resilience.',
    bodySw:
      'Tunabuni mifumo safi na imara ya biashara—kuanzia POS ya Famasia na mifumo ya Shule hadi programu maalum za wavuti na API zinazofanya kazi hata offline.',
    pointsEn: [
      'Modular TypeScript & relational database architecture',
      'Offline-first & LAN-ready operational workflows',
      'Clear documentation and maintainable code handover',
    ],
    pointsSw: [
      'Usanifu bora wa programu na hifadhidata',
      'Mifumo inayofanya kazi offline na kwenye LAN',
      'Nyaraka zilizo wazi na umiliki kamili wa mfumo',
    ],
  },
  secure: {
    label: 'SECURE',
    titleEn: 'Cybersecurity, VLANs & Backups',
    titleSw: 'Usalama wa Mtandao, VLAN na Backup',
    bodyEn:
      'Every system and office network ships with practical security controls: role-based access, audit trails, segmented Wi-Fi/VLANs, SSH/firewall hardening, and verified off-site backups.',
    bodySw:
      'Kila mfumo na mtandao wa ofisi unakuja na udhibiti wa kiusalama: ruhusa za watumiaji, audit logs, mgawanyo wa VLAN, ulinzi wa firewall, na backup zilizo salama.',
    pointsEn: [
      'Role-based permissions & tamper-evident audit logs',
      'Firewall isolation for POS, staff, and guest traffic',
      'Automated encrypted backup and restore verification',
    ],
    pointsSw: [
      'Ruhusa za watumiaji na kumbukumbu za ukaguzi',
      'Utenganishaji wa mtandao wa POS, ofisi na wageni',
      'Backup za kiotomatiki zilizofungwa kwa usalama',
    ],
  },
  support: {
    label: 'SUPPORT',
    titleEn: 'Accountable Long-Term Maintenance',
    titleSw: 'Msaada wa Muda Mrefu Unaowajibika',
    bodyEn:
      'Deployment is only step one. We stay available through tracked support tickets, WhatsApp escalation, scheduled maintenance visits, patching, and practical staff training.',
    bodySw:
      'Ufungaji ni hatua ya kwanza tu. Tunaendelea kupatikana kupitia mfumo wa tiketi, WhatsApp, ziara za matengenezo, masasisho, na mafunzo kwa wafanyakazi.',
    pointsEn: [
      'Tracked support tickets & direct WhatsApp channel',
      'Routine OS, Docker & security patching',
      'Staff onboarding & annual maintenance retainers',
    ],
    pointsSw: [
      'Tiketi za ufuatiliaji na WhatsApp ya moja kwa moja',
      'Masasisho ya mara kwa mara ya usalama na seva',
      'Mafunzo ya wafanyakazi na vifurushi vya matengenezo',
    ],
  },
};

const PROCESS_STEPS = [
  {
    num: '01',
    titleEn: 'Discovery',
    titleSw: 'Uchambuzi',
    descEn: 'Map your daily operations, connectivity constraints, hardware, and exact reporting needs.',
    descSw: 'Tunaelewa kazi zako za kila siku, hali ya mtandao, vifaa, na ripoti unazohitaji.',
  },
  {
    num: '02',
    titleEn: 'Architecture',
    titleSw: 'Usanifu',
    descEn: 'Select the right license or custom system design, database model, security baseline, and TZS quote.',
    descSw: 'Tunachagua mfumo sahihi, muundo wa data, msingi wa usalama, na gharama katika TZS.',
  },
  {
    num: '03',
    titleEn: 'Build & Secure',
    titleSw: 'Ujenzi na Ulinzi',
    descEn: 'Develop or configure software, harden servers/routers, test edge cases, and set up automated backups.',
    descSw: 'Tunajenga au kusanidi mfumo, kuimarisha seva/mtandao, kufanya majaribio, na kuweka backup.',
  },
  {
    num: '04',
    titleEn: 'Deploy & Support',
    titleSw: 'Ufungaji na Msaada',
    descEn: 'Migrate initial data, train your team on-site or remotely, and remain on call for updates and fixes.',
    descSw: 'Tunaingiza data za awali, kutoa mafunzo kwa timu, na kuendelea kutoa msaada wa kiufundi.',
  },
];

export const AboutPage: React.FC = () => {
  const { t, language, navigate } = useApp();
  const [activePillar, setActivePillar] = useState<'build' | 'secure' | 'support'>('build');
  const current = PILLARS[activePillar];

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-14 space-y-20">
      {/* Header */}
      <RevealBlock className="max-w-3xl space-y-4">
        <p className="font-mono text-xs font-semibold tracking-[0.18em] text-[#335C67]">
          {t.hero.kicker}
        </p>
        <h1 className="text-balance text-3xl sm:text-5xl font-bold tracking-tight text-[#0A2540]">
          {t.about.title}
        </h1>
        <p className="text-base text-[#64748B] leading-relaxed">{t.about.subtitle}</p>
      </RevealBlock>

      {/* Who We Are, Mission, Vision, Philosophy */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2 border-t border-[#E2E8F0] pt-12">
        <RevealBlock className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-3 shadow-xs">
          <h2 className="text-lg font-bold text-[#0A2540]">{t.about.whoTitle}</h2>
          <p className="text-sm text-[#64748B] leading-relaxed">{t.about.whoBody}</p>
        </RevealBlock>
        <RevealBlock delay={0.05} className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-3 shadow-xs">
          <h2 className="text-lg font-bold text-[#0A2540]">{t.about.philosophyTitle}</h2>
          <p className="text-sm text-[#64748B] leading-relaxed">{t.about.philosophyBody}</p>
        </RevealBlock>
        <RevealBlock delay={0.08} className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-3 shadow-xs">
          <h2 className="text-lg font-bold text-[#0A2540]">{t.about.missionTitle}</h2>
          <p className="text-sm text-[#64748B] leading-relaxed">{t.about.missionBody}</p>
        </RevealBlock>
        <RevealBlock delay={0.1} className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-3 shadow-xs">
          <h2 className="text-lg font-bold text-[#0A2540]">{t.about.visionTitle}</h2>
          <p className="text-sm text-[#64748B] leading-relaxed">{t.about.visionBody}</p>
        </RevealBlock>
      </section>

      {/* Interactive BUILD / SECURE / SUPPORT Cards */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold tracking-tight text-[#0A2540]">
          {t.about.pillarsTitle}
        </h2>
        <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-[#E2E8F0]/60 p-1">
          {(['build', 'secure', 'support'] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setActivePillar(key)}
              className={`relative px-4 py-2 font-mono text-xs font-semibold tracking-wider transition-colors ${
                activePillar === key ? 'text-[#F8FAFC]' : 'text-[#64748B] hover:text-[#0A2540]'
              }`}
            >
              {activePillar === key && (
                <motion.span
                  layoutId="about-pillar-tab"
                  transition={{ duration: 0.25, ease: EASE_ENGINEERING }}
                  className="absolute inset-0 rounded-md bg-[#0A2540]"
                />
              )}
              <span className="relative z-10">{PILLARS[key].label}</span>
            </button>
          ))}
        </div>

        <motion.div
          key={activePillar}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: EASE_ENGINEERING }}
          className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8 grid grid-cols-1 gap-8 lg:grid-cols-12 shadow-xs"
        >
          <div className="lg:col-span-7 space-y-3">
            <p className="font-mono text-xs font-semibold text-[#335C67]">{current.label}</p>
            <h3 className="text-2xl font-bold text-[#0A2540]">
              {language === 'sw' ? current.titleSw : current.titleEn}
            </h3>
            <p className="text-sm text-[#64748B] leading-relaxed max-w-2xl">
              {language === 'sw' ? current.bodySw : current.bodyEn}
            </p>
          </div>
          <ul className="lg:col-span-5 space-y-3 border-t lg:border-t-0 lg:border-l border-[#E2E8F0] pt-5 lg:pt-0 lg:pl-8 text-sm text-[#335C67]">
            {(language === 'sw' ? current.pointsSw : current.pointsEn).map((pt) => (
              <li key={pt} className="flex items-start gap-2.5">
                <span className="font-mono font-bold text-[#00BFE6]">—</span>
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      </section>

      {/* 4-Step Delivery Process */}
      <section className="space-y-8">
        <h2 className="text-2xl font-bold tracking-tight text-[#0A2540]">
          {t.about.processTitle}
        </h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS_STEPS.map((step, idx) => (
            <RevealBlock
              key={step.num}
              delay={idx * 0.05}
              className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-3 shadow-xs"
            >
              <span className="font-mono text-xs font-semibold text-[#335C67] tabular-nums">{step.num}</span>
              <h3 className="text-base font-bold text-[#0A2540]">
                {language === 'sw' ? step.titleSw : step.titleEn}
              </h3>
              <p className="text-sm text-[#64748B] leading-relaxed">
                {language === 'sw' ? step.descSw : step.descEn}
              </p>
            </RevealBlock>
          ))}
        </div>

        <div className="pt-4">
          <button
            type="button"
            onClick={() => navigate('/pricing')}
            className="h-11 rounded-md bg-[#00D4FF] px-5 text-sm font-semibold text-[#0A2540] hover:bg-[#00BFE6]"
          >
            {t.hero.secondaryCta}
          </button>
        </div>
      </section>
    </div>
  );
};
