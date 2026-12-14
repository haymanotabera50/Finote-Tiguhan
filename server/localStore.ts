import fs from 'fs';
import path from 'path';

const isVercel = !!process.env.VERCEL;
const DATA_DIR = isVercel ? '/tmp' : path.resolve(process.cwd(), 'server', 'data');
const STORE_FILE = path.join(DATA_DIR, 'store.json');
const SEED_FILE = path.resolve(process.cwd(), 'server', 'data', 'store.json');

interface LocalStoreData {
  users: Array<Record<string, unknown>>;
  registrations: Array<Record<string, unknown>>;
  departmentSettings: Record<string, Record<string, unknown>>;
  announcement: Record<string, unknown>;
  contactMessages: Array<Record<string, unknown>>;
  accessLogs?: Array<Record<string, unknown>>;
}

const defaultData: LocalStoreData = {
  users: [
    {
      id: "u-lead",
      name: "ሥራ አመራር ክፍል (ዋና አስተዳደር)",
      email: "leadership@finoteteguhan.org",
      password: "orthodox1983",
      role: "leadership",
      departmentId: "leadership",
      departmentNameAm: "ሥራ አመራር ክፍል",
      departmentNameEn: "Executive Leadership",
      phone: "+251 91 123 4567"
    },
    {
      id: "u-edu",
      name: "መምህር ተስፋዬ (የትምህርት ክፍል ኃላፊ)",
      email: "education@finoteteguhan.org",
      password: "orthodox1983",
      role: "dept_admin",
      departmentId: "education",
      departmentNameAm: "ትምህርትና ስልጠና ክፍል",
      departmentNameEn: "Education & Training",
      phone: "+251 91 234 5678"
    },
    {
      id: "u-child",
      name: "እህት ጽዮን (የሕፃናት ክፍል አስተባባሪ)",
      email: "children@finoteteguhan.org",
      password: "orthodox1983",
      role: "dept_admin",
      departmentId: "children",
      departmentNameAm: "ሕጻናት ክፍል",
      departmentNameEn: "Children Sunday School",
      phone: "+251 91 345 6789"
    },
    {
      id: "u-choir",
      name: "ዘማሪ አማኑኤል (የመዝሙር ክፍል መሪ)",
      email: "choir@finoteteguhan.org",
      password: "orthodox1983",
      role: "dept_admin",
      departmentId: "choir",
      departmentNameAm: "መዝሙር ክፍል",
      departmentNameEn: "Sacred Choir & Hymnody",
      phone: "+251 91 456 7890"
    },
    {
      id: "u-stud",
      name: "ዮሐንስ ተስፋዬ",
      email: "student@finoteteguhan.org",
      password: "orthodox1983",
      role: "student",
      studentId: "FT-849201",
      christianName: "ገብረ ሚካኤል",
      departmentId: "children",
      phone: "0911223344"
    }
  ],
  registrations: [
    {
      id: "reg-1",
      regCode: "FT-849201",
      fullName: "ዮሐንስ ተስፋዬ ገብሬ",
      christianName: "ገብረ ሚካኤል",
      age: 6,
      gender: "male",
      phone: "0911223344",
      address: "ላፍቶ፣ ወረዳ 01",
      category: "children",
      departmentId: "children",
      status: "enrolled",
      registeredAt: "2026-09-25",
      notes: "ለማቴዎስ ምድብ ተመድቧል"
    },
    {
      id: "reg-2",
      regCode: "FT-731920",
      fullName: "ሜሮን አለሙ በቀለ",
      christianName: "ወለተ ማርያም",
      age: 10,
      gender: "female",
      phone: "0922334455",
      address: "ጀሞ 1፣ ንፋስ ስልክ",
      category: "children",
      departmentId: "children",
      status: "approved",
      registeredAt: "2026-09-27",
      notes: "ለማርቆስ ምድብ ተመድባለች"
    },
    {
      id: "reg-3",
      regCode: "FT-612984",
      fullName: "ዳዊት ኃይሉ ተመስገን",
      christianName: "ኃይለ ጊዮርጊስ",
      age: 21,
      gender: "male",
      phone: "0933445566",
      address: "ለቡ መብራት ኃይል",
      category: "choir",
      departmentId: "choir",
      status: "pending",
      registeredAt: "2026-09-28",
      notes: "የበገናና የከበሮ ተሰጥኦ ፈተና ይጠብቃል"
    }
  ],
  departmentSettings: {
    leadership: {
      deptId: "leadership",
      mottoAm: "«በመልካም ሥራ ሁሉ ፍሬ እያፈራችሁ» (ቆላ. 1:10)",
      mottoEn: "«Bearing fruit in every good work» (Col. 1:10)",
      meetingTimeAm: "ቅዳሜ ከሰዓት 10:00 ሰዓት",
      meetingTimeEn: "Saturdays at 4:00 PM",
      announcementAm: "የሥራ አመራር ክፍል ወርሃዊ የዕቅድ ግምገማ በሚቀጥለው ቅዳሜ ይካሄዳል።",
      announcementEn: "Executive leadership monthly planning review will be held this Saturday.",
      contactPersonAm: "ዲ/ን ዮሐንስ (ዋና ጸሐፊ)",
      contactPersonEn: "Dn. Yohannes (Secretary General)",
      contactPhone: "+251 91 123 4567"
    }
  },
  announcement: {
    enabled: true,
    badgeAm: "አስቸኳይ ማስታወቂያ",
    badgeEn: "PARISH NOTICE",
    textAm: "የ2026/2027 ዓ.ም አዲስ የሰንበት ት/ቤት ተማሪዎች ምዝገባ በይፋ ተጀምሯል! በድረ-ገጻችን አሁኑኑ ይመዝገቡ።",
    textEn: "Enrollment for the 2026/2027 Sunday School Academic Year is now open! Register online today.",
    updatedBy: "ሥራ አመራር ክፍል",
    updatedAt: "2026-09-30"
  },
  contactMessages: [],
  accessLogs: []
};

function ensureDirExists() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readLocalStore(): LocalStoreData {
  ensureDirExists();
  if (!fs.existsSync(STORE_FILE)) {
    if (isVercel && fs.existsSync(SEED_FILE)) {
      try {
        const seedRaw = fs.readFileSync(SEED_FILE, 'utf-8');
        fs.writeFileSync(STORE_FILE, seedRaw, 'utf-8');
        return JSON.parse(seedRaw);
      } catch (e) {
        // Fallback to defaultData
      }
    }
    fs.writeFileSync(STORE_FILE, JSON.stringify(defaultData, null, 2), 'utf-8');
    return defaultData;
  }
  try {
    const raw = fs.readFileSync(STORE_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    return defaultData;
  }
}

export function writeLocalStore(data: LocalStoreData) {
  ensureDirExists();
  fs.writeFileSync(STORE_FILE, JSON.stringify(data, null, 2), 'utf-8');
}
