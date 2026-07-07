export interface DocSection {
  id: string
  title: string
  paragraphs?: string[]
  bullets?: string[]
  subsections?: {
    title: string
    items: string[]
  }[]
}

export const ESIM_GUIDE_SECTIONS: DocSection[] = [
  {
    id: 'activation-rules',
    title: 'Mandatory activation rules & location constraints',
    paragraphs: [
      'Before reviewing device compatibility, confirm your handset meets Tanzania’s regulatory and hardware requirements. Activation is designed to work only when you are physically in the country.',
    ],
    bullets: [
      'Physical presence required: You must be in Tanzania to activate. Registration and profile download will fail if attempted from outside the country.',
      'Mandatory local registration: In line with Tanzania Communications Regulatory Authority (TCRA) rules, identity is verified at activation.',
      'Tanzanian citizens: Valid National Identification Authority (NIDA) number required.',
      'International tourists: Valid passport and official entry stamp verification required.',
      'Carrier unlocked: Your phone must not be locked to an overseas carrier contract.',
      'Unmodified software: Stock operating system required. Jailbroken iOS or rooted Android devices may block secure profile delivery.',
    ],
  },
  {
    id: 'apple',
    title: 'Apple iOS & iPadOS',
    paragraphs: [
      'iPads must support Wi-Fi + Cellular. Wi-Fi-only models lack the baseband hardware needed for eSIM.',
    ],
    subsections: [
      {
        title: 'iPhone',
        items: [
          'iPhone 17 Series: 17 / 17 Pro / 17 Pro Max',
          'iPhone Air: All global release variants',
          'iPhone 16 Series: 16 / 16e / 16 Plus / 16 Pro / 16 Pro Max',
          'iPhone 15 Series: 15 / 15 Plus / 15 Pro / 15 Pro Max',
          'iPhone 14 Series: 14 / 14 Plus / 14 Pro / 14 Pro Max',
          'iPhone 13 Series: 13 / 13 Mini / 13 Pro / 13 Pro Max',
          'iPhone 12 Series: 12 / 12 Mini / 12 Pro / 12 Pro Max',
          'iPhone 11 Series: 11 / 11 Pro / 11 Pro Max',
          'Legacy: iPhone XS / XS Max / XR',
          'SE: iPhone SE (2020) / iPhone SE (2022)',
        ],
      },
      {
        title: 'iPad',
        items: [
          'iPad: 7th generation or newer',
          'iPad Air: 3rd generation or newer',
          'iPad Pro 11-inch: 1st generation or newer',
          'iPad Pro 12.9-inch: 3rd generation or newer',
          'iPad Mini: 5th generation or newer',
        ],
      },
    ],
  },
  {
    id: 'samsung',
    title: 'Samsung Galaxy',
    subsections: [
      {
        title: 'Flagship & foldable',
        items: [
          'Galaxy S25 / S25 Edge / S25+ / S25 Slim / S25 Ultra',
          'Galaxy S24 / S24+ / S24 Ultra / S24 FE',
          'Galaxy S23 / S23+ / S23 Ultra / S23 FE',
          'Galaxy S22 / S22+ / S22 Ultra 5G',
          'Galaxy S21 / S21+ / S21 Ultra 5G',
          'Galaxy S20 family (selected 5G variants)',
          'Galaxy Note 20 family',
          'Galaxy Z Fold 2–6 and Z Flip / 3–6 series',
        ],
      },
      {
        title: 'Mid-range & rugged',
        items: [
          'Galaxy A56 / A55 5G / A54 5G / A36 / A35 5G / A23 5G',
          'Galaxy XCover7 Pro',
        ],
      },
    ],
  },
  {
    id: 'google-pixel',
    title: 'Google Pixel',
    bullets: [
      'Pixel 10 through Pixel 2 families (including a, Pro, XL, and Fold variants as listed in carrier documentation)',
      'Pixel 9 / 9a / 9 Pro / 9 Pro XL / 9 Pro Fold',
      'Pixel 8 / 8a / 8 Pro',
      'Pixel 7 / 7a / 7 Pro',
      'Pixel 6 / 6a / 6 Pro',
      'Pixel 5 / 5a families',
      'Pixel 4 / 4a families',
      'Pixel 3 / 3a families',
      'Pixel 2 / Pixel 2 XL',
      'Pixel Fold (original)',
    ],
  },
  {
    id: 'other-brands',
    title: 'Other supported smartphone brands',
    subsections: [
      {
        title: 'Hammer',
        items: ['Explorer PRO', 'Blade 3', 'Blade 5G', 'myPhone NOW eSIM', 'myPhone Hammer Construction'],
      },
      {
        title: 'Honor',
        items: ['HONOR 90', 'HONOR 200 / 200 Pro', 'HONOR 400 family', 'Magic7 / Magic6 / Magic5 / Magic4 Pro', 'Magic Vs3 / V2 / V3'],
      },
      {
        title: 'Huawei',
        items: ['P40', 'P40 Pro', 'Mate 40 Pro'],
      },
      {
        title: 'Motorola',
        items: ['Moto G34–G86 and recent G Power / Stylus models', 'Edge 40–60 families', 'Razr foldable line', 'ThinkPhone 25'],
      },
      {
        title: 'Nokia',
        items: ['G60', 'XR21', 'X30'],
      },
      {
        title: 'OnePlus',
        items: ['OnePlus 13 / 13R / 12 / 11 / Open'],
      },
      {
        title: 'Oppo',
        items: ['Find N2 Flip / N5 / X5 / X8 families', 'Reno14 family', 'Watch X2 Mini'],
      },
      {
        title: 'Rakuten',
        items: ['Big / Big S / Mini / Hand / Hand 5G'],
      },
      {
        title: 'Sharp AQUOS',
        items: ['sense7–9', 'R8–R10 families', 'wish', 'zero6'],
      },
      {
        title: 'Sony Xperia',
        items: ['Xperia 1 IV–VII', 'Xperia 5 IV / V', 'Xperia 10 III Lite through 10 VI'],
      },
      {
        title: 'TCL',
        items: ['TCL 60 / XE NxtPaper', 'TCL 50 family', 'TCL 40 XL'],
      },
      {
        title: 'T-Mobile',
        items: ['Revvl 7 / Revvl 7 Pro'],
      },
      {
        title: 'Vivo',
        items: ['X200 family', 'X100 Pro', 'X90 Pro', 'V29 / V40 / V50 families', 'Watch 5'],
      },
      {
        title: 'Additional devices',
        items: [
          'Fairphone 4 / 5',
          'Gemini PDA 4G+Wi-Fi',
          'Nothing Phone (3a) Pro',
          'Nuu Mobile X5',
          'Realme 14 Pro+',
          'ASUS Zenfone 12 Ultra',
          'ZTE nubia Flip2',
          'alcatel V3 Ultra',
        ],
      },
    ],
  },
  {
    id: 'laptops',
    title: 'Windows 10 & 11 laptops',
    subsections: [
      {
        title: 'Supported OEM lines',
        items: [
          'ACER: Swift 3 / Swift 7 / TravelMate P2 / Spin P4 / P6',
          'ASUS: Mini Transformer T103HAF / NovaGo TP370QL / Vivobook Flip 14 TP401NA',
          'DELL: Latitude 7440 / 7210 2-in-1 / 9410 / 7310 / 7410 / 9510 / 5410 / 5411 / 5511',
          'HP: Elitebook G5 / Probook G5 / laptops with integrated cellular modules',
        ],
      },
    ],
  },
  {
    id: 'exclusions',
    title: 'Regional & model exclusions',
    paragraphs: [
      'If your device falls under these restrictions, eSIM activation may not work even if the model otherwise supports the technology.',
    ],
    bullets: [
      'Apple: Devices from mainland China (except iPhone Air). Hong Kong and Macau units blocked except iPhone 13 Mini, 12 Mini, SE 2020, and XS.',
      'Samsung: Devices from China, Hong Kong, and Taiwan. Most FE models blocked except S23 FE and S24 FE. US S20, S21, and Note 20 Ultra variants blocked. Many South Korea models blocked except S24, S23, Z Fold 5/4, Z Flip 5/4, and A54 5G.',
      'Google Pixel: Pixel 3 from Australia, Taiwan, Japan, or certain US/Canada carriers. Pixel 3a from South East Asia or Verizon.',
      'Huawei: P40 Pro+ and China-market Huawei devices.',
      'Sony: Xperia 10 IV eSIM limited to Europe.',
      'Windows: AT&T-locked Surface devices; some carrier-locked Surface Duo units.',
    ],
  },
  {
    id: 'cynophel-help',
    title: 'How Cynophel helps you get connected',
    paragraphs: [
      'Cynophel guides you through choosing a compatible plan, verifying documents, and activating once you land — so you can message your guide, book restaurants, and navigate without hunting for a shop on day one.',
      'Online ordering and in-app eSIM purchase will connect here in a later release. For now, use this guide to confirm your device and prepare documents before travel.',
    ],
    bullets: [
      'Check device compatibility using the lists above before you fly.',
      'Keep your passport and entry stamp accessible for tourist registration.',
      'Activate only after arrival in Tanzania.',
      'Save important numbers offline until your profile is active.',
    ],
  },
]
