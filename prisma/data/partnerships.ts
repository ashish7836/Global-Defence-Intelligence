export type PartSeed = {
  slug: string; name: string; type: 'ALLIANCE' | 'INDUSTRIAL' | 'JOINT_PROGRAMME' | 'EXPORT_RELATIONSHIP';
  foundedYear?: number; description: string; website?: string;
  members: { country: string; role?: string; since?: number }[];
};

export const partnerships: PartSeed[] = [
  { slug: 'nato', name: 'North Atlantic Treaty Organization', type: 'ALLIANCE', foundedYear: 1949, description: 'Collective-defence alliance of 32 members with integrated command structures, common-funded programmes and standardised procurement.', website: 'https://www.nato.int/', members: [
    { country: 'usa', role: 'Founding member' }, { country: 'canada', role: 'Founding member' }, { country: 'united-kingdom', role: 'Founding member' },
    { country: 'france', role: 'Founding member' }, { country: 'germany', role: 'Joined 1955', since: 1955 }, { country: 'poland', role: 'Joined 1999', since: 1999 },
    { country: 'norway', role: 'Founding member' }, { country: 'iceland', role: 'Founding member, no armed forces' }, { country: 'finland', role: 'Joined 2023', since: 2023 },
    { country: 'sweden', role: 'Joined 2024', since: 2024 } ] },
  { slug: 'aukus', name: 'AUKUS', type: 'ALLIANCE', foundedYear: 2021, description: 'Trilateral security partnership covering nuclear-powered submarine cooperation (Pillar I) and advanced technology cooperation in AI, quantum, hypersonics and undersea capabilities (Pillar II).', members: [
    { country: 'usa', role: 'Pillar I submarine technology' }, { country: 'united-kingdom', role: 'Pillar I design and build' }, { country: 'australia', role: 'Pillar I recipient' } ] },
  { slug: 'quad', name: 'Quad', type: 'ALLIANCE', foundedYear: 2007, description: 'Diplomatic and security grouping focused on a free and open Indo-Pacific, with expanding defence-technology and maritime-domain-awareness cooperation.', members: [
    { country: 'usa' }, { country: 'india' }, { country: 'japan' }, { country: 'australia' } ] },
  { slug: 'five-eyes', name: 'Five Eyes', type: 'ALLIANCE', foundedYear: 1946, description: 'Intelligence-sharing alliance underpinning signals intelligence, imagery and defence-cyber cooperation.', members: [
    { country: 'usa' }, { country: 'united-kingdom' }, { country: 'canada' }, { country: 'australia' }, { country: 'new-zealand' } ] },
  { slug: 'gcap', name: 'Global Combat Air Programme', type: 'JOINT_PROGRAMME', foundedYear: 2022, description: 'Trilateral sixth-generation combat-air programme combining the UK-led Tempest, Japan’s F-X and Italy’s participation, with a shared core aircraft and combat cloud.', members: [
    { country: 'united-kingdom', role: 'Core partner' }, { country: 'japan', role: 'Core partner' }, { country: 'italy', role: 'Core partner' } ] },
  { slug: 'fcas', name: 'Future Combat Air System', type: 'JOINT_PROGRAMME', foundedYear: 2017, description: 'Franco-German-Spanish sixth-generation air-combat system combining a Next Generation Fighter, remote carriers and a combat cloud.', members: [
    { country: 'france', role: 'Core partner' }, { country: 'germany', role: 'Core partner' }, { country: 'spain', role: 'Core partner' } ] },
  { slug: 'mgcs', name: 'Main Ground Combat System', type: 'JOINT_PROGRAMME', foundedYear: 2012, description: 'Franco-German programme to develop a successor to the Leopard 2 and Leclerc, with KNDS and Rheinmetall as industrial partners.', members: [
    { country: 'france' }, { country: 'germany' } ] },
  { slug: 'eurofighter', name: 'Eurofighter Consortium', type: 'INDUSTRIAL', foundedYear: 1986, description: 'Four-nation industrial consortium (Airbus, BAE Systems, Leonardo) behind the Typhoon, with shared production workshare.', members: [
    { country: 'germany', role: 'Airbus share' }, { country: 'united-kingdom', role: 'BAE Systems share' }, { country: 'italy', role: 'Leonardo share' }, { country: 'spain', role: 'Airbus share' } ] },
  { slug: 'nordefco', name: 'Nordic Defence Cooperation', type: 'ALLIANCE', foundedYear: 2009, description: 'Nordic defence-cooperation framework covering capability, training and operations, now largely nested inside NATO.', members: [
    { country: 'norway' }, { country: 'sweden' }, { country: 'finland' }, { country: 'denmark' }, { country: 'iceland' } ] },
  { slug: 'gcc', name: 'Gulf Cooperation Council', type: 'ALLIANCE', foundedYear: 1981, description: 'Regional political and security bloc with a joint defence planning framework and the Peninsula Shield Force.', members: [
    { country: 'saudi-arabia' }, { country: 'uae' }, { country: 'qatar' }, { country: 'kuwait' }, { country: 'bahrain' }, { country: 'oman' } ] },
  { slug: 'csto', name: 'Collective Security Treaty Organization', type: 'ALLIANCE', foundedYear: 1992, description: 'Russian-led collective-defence organisation with joint exercises and integrated air-defence arrangements.', members: [
    { country: 'russia', role: 'Leading member' }, { country: 'belarus' }, { country: 'armenia' }, { country: 'kazakhstan' }, { country: 'kyrgyzstan' }, { country: 'tajikistan' } ] },
  { slug: 'sco', name: 'Shanghai Cooperation Organisation', type: 'ALLIANCE', foundedYear: 2001, description: 'Eurasian political and security organisation with counter-terrorism and military-confidence-building strands.', members: [
    { country: 'china', role: 'Founding member' }, { country: 'russia', role: 'Founding member' }, { country: 'india', role: 'Joined 2017', since: 2017 }, { country: 'pakistan', role: 'Joined 2017', since: 2017 } ] },
  { slug: 'brics', name: 'BRICS', type: 'ALLIANCE', foundedYear: 2009, description: 'Political and economic grouping with growing defence-industrial and technology cooperation strands.', members: [
    { country: 'brazil', role: 'Founding member' }, { country: 'russia', role: 'Founding member' }, { country: 'india', role: 'Founding member' }, { country: 'china', role: 'Founding member' }, { country: 'egypt', role: 'Joined 2024', since: 2024 }, { country: 'uae', role: 'Joined 2024', since: 2024 } ] },
  { slug: 'ess', name: 'European Sky Shield Initiative', type: 'JOINT_PROGRAMME', foundedYear: 2022, description: 'Multinational framework for joint European procurement of layered air and missile defence, including Patriot, IRIS-T SLM and Arrow 3.', members: [
    { country: 'germany', role: 'Lead nation' }, { country: 'united-kingdom' }, { country: 'norway' }, { country: 'sweden' }, { country: 'finland' }, { country: 'poland' } ] },
  { slug: 'cavs', name: 'Common Armoured Vehicle System', type: 'JOINT_PROGRAMME', foundedYear: 2020, description: 'Multinational programme for the Patria 6x6 armoured vehicle, with joint development and pooled procurement.', members: [
    { country: 'finland', role: 'Lead nation' }, { country: 'sweden' }, { country: 'germany' } ] },
  { slug: 'brahmos-jv', name: 'BrahMos Aerospace', type: 'INDUSTRIAL', foundedYear: 1998, description: 'India-Russia joint venture (DRDO and NPO Mashinostroyeniya) producing the BrahMos supersonic cruise missile family.', members: [
    { country: 'india', role: 'DRDO 50.5%' }, { country: 'russia', role: 'NPO Mashinostroyeniya 49.5%' } ] },
  { slug: 'scorpene-cooperation', name: 'Scorpene submarine cooperation', type: 'INDUSTRIAL', foundedYear: 2005, description: 'Naval Group technology-transfer arrangement underpinning Indian (P-75), Brazilian (PROSUB) and Chilean submarine construction.', members: [
    { country: 'france', role: 'Design authority' }, { country: 'india', role: 'Licensed production at MDL' }, { country: 'brazil', role: 'Licensed production at Itaguaí' } ] },
  { slug: 'fremm-cooperation', name: 'FREMM frigate cooperation', type: 'INDUSTRIAL', foundedYear: 2005, description: 'Franco-Italian frigate programme producing the Aquitaine and Bergamini classes, with further exports to Egypt, Morocco and the United States.', members: [
    { country: 'france', role: 'Naval Group' }, { country: 'italy', role: 'Fincantieri' }, { country: 'egypt', role: 'Export customer' } ] },
  { slug: 'k9-users', name: 'K9 Thunder user community', type: 'EXPORT_RELATIONSHIP', foundedYear: 1999, description: 'Export and licensed-production network for the K9 self-propelled howitzer spanning Europe, Asia, the Middle East and Australia.', members: [
    { country: 'south-korea', role: 'Design authority' }, { country: 'poland', role: 'Licensed production' }, { country: 'india', role: 'K9 Vajra local production' }, { country: 'finland', role: 'Operator' }, { country: 'egypt', role: 'Local production agreement' }, { country: 'norway', role: 'Operator' } ] },
  { slug: 'f35-partnership', name: 'F-35 Lightning II partnership', type: 'JOINT_PROGRAMME', foundedYear: 2001, description: 'Multinational programme with three partnership levels and a global sustainment network, the largest fighter programme in production.', members: [
    { country: 'usa', role: 'Prime nation' }, { country: 'united-kingdom', role: 'Level 1 partner' }, { country: 'japan', role: 'Security partner and assembly' }, { country: 'south-korea', role: 'Foreign military sale customer' }, { country: 'poland', role: 'Foreign military sale customer' }, { country: 'finland', role: 'Foreign military sale customer' }, { country: 'canada', role: 'Foreign military sale customer' } ] },
  { slug: 'a330-mrtt', name: 'A330 MRTT operator community', type: 'INDUSTRIAL', foundedYear: 2008, description: 'Airbus tanker-transport programme with customers across Europe, the Gulf, Asia and Oceania.', members: [
    { country: 'france', role: 'Phénix' }, { country: 'united-kingdom', role: 'Voyager' }, { country: 'uae', role: 'Operator' }, { country: 'saudi-arabia', role: 'Operator' }, { country: 'south-korea', role: 'Operator' }, { country: 'canada', role: 'CC-330 Husky' } ] },
];
