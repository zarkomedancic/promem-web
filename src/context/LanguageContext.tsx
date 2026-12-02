'use client';

import React, { createContext, useContext, useEffect, useSyncExternalStore } from 'react';

export type Locale = 'hr' | 'en';

export const translations = {
  hr: {
    meta: {
      title: 'Promem',
      description:
        'Za tvrtke koje su prerasle improvizaciju. Otkrivamo skrivene operativne gubitke, zatvaramo sigurnosne i financijske propuste te gradimo sustave koji rade bez vašeg stalnog nadzora.',
    },
    header: {
      logoAlt: 'Promem',
      nav: {
        diagnosis: 'Dijagnoza',
        architecture: 'Arhitektura',
        about: 'O nama',
      },
      cta: 'Otkrijte gdje gubite',
      mobileMenuAria: 'Izbornik',
      langSwitcherAria: 'Odabir jezika',
    },
    hero: {
      eyebrow: 'PROMEM D.O.O.',
      h1Line1: 'Vaš posao ne pati od manjka truda.',
      h1Line2: 'Pati od trenja koje više i ne primjećujete.',
      bodyParagraph1:
        'Vjerojatno mislite da vam treba još jedna aplikacija, nova web stranica ili dodatan čovjek u uredu. Gotovo sigurno vam ne treba. Kad tvrtka preraste vlastitu improvizaciju, novac, vrijeme i sigurnost počinju curiti na spojevima: između tablica kojima nitko do kraja ne vjeruje, procesa koji ovise o jednoj osobi i digitalnih alata koji samo naizgled rade kako treba.',
      bodyParagraph2:
        'Ne prodajemo gotove pakete. Ulazimo u srž poslovanja, pronalazimo gdje sustav tiho puca i gradimo mehanizam koji pouzdano radi bez vašeg stalnog nadzora.',
      cta: 'Zatražite inicijalnu procjenu',
      subtext:
        'Nismo agencija za svakoga. Tražite li samo lijepu digitalnu brošuru, nismo pravi izbor.',
    },
    transformation: {
      eyebrow: 'STANJE NA TERENU',
      heading: 'Izvana izgleda kao rast. Iznutra izgleda ovako.',
      before: {
        heading: 'Kontrolirani kaos na koji ste se navikli',
        bullets: [
          'Brojke postoje, ali stvarnu sliku marže, troškova i rokova doznajete tek kad je već kasno.',
          'Ključni ljudi gube sate prepisujući podatke između nepovezanih dokumenata, e-pošte i tablica.',
          'Vaš nastup na mreži i interni alati spori su, krhki ili izloženi sigurnosnim rizicima kojih niste ni svjesni.',
        ],
        footerLabel: 'SKRIVENO TRENJE',
      },
      after: {
        heading: 'Tiha preciznost bez suvišnih pitanja',
        bullets: [
          'Podaci, rokovi i financije pregledni su u stvarnom vremenu, bez ručnog unosa i nagađanja.',
          'Namjenski digitalni sustavi i automatizirani procesi preuzimaju teret i kad se obujam posla udvostruči.',
          'Čista, brza i sigurnosno otporna arhitektura ulijeva povjerenje prije nego što uopće progovorite.',
        ],
        footerLabel: 'NAKON INTERVENCIJE',
      },
    },
    services: {
      eyebrow: 'PODRUČJA RADA',
      heading: 'Ne krpamo simptome. Mijenjamo arhitekturu.',
      cards: [
        {
          badge: 'Kontrola i tok',
          title: 'Financijska i operativna dijagnostika',
          body: 'Prije prve linije koda temeljito analiziramo kako kroz vašu tvrtku prolaze vrijeme, ugovori i novac. Uklanjamo uska grla, skrivena kašnjenja i prazni hod uz disciplinu s projekata na kojima pogreška stoji milijune.',
        },
        {
          badge: 'Pametni sustavi',
          title: 'Tiha automatizacija i namjenski softver',
          body: 'Ako čovjek isti zadatak ponovi tri puta, četvrti put to treba odraditi računalo. Razvijamo interne alate, sustave umjetne inteligencije i prilagođene aplikacije koje u pozadini preuzimaju složenu logiku, izračune i administraciju.',
        },
        {
          badge: 'Digitalna otpornost',
          title: 'Sigurne i brze web platforme',
          body: 'Vaš nastup na mreži u prve tri sekunde ili gradi autoritet ili tiho odbija ozbiljne klijente. Projektiramo iznimno brze, pregledne i sigurnosno provjerene web sustave koji nisu ukras, nego konkretna poslovna poluga.',
        },
      ],
    },
    about: {
      eyebrow: 'VODSTVO I ISKUSTVO',
      heading: 'Disciplina velikih sustava. Primijenjena tamo gdje se odluke donose brzo.',
      intro:
        'Promem ne čine početnici koji uče na vašem proračunu niti smo agencija koja će vam prodati gotov predložak i nestati. Godinama smo upravljali rizicima, ugovorima, troškovima i inženjeringom na globalnim energetskim i pomorskim megaprojektima, ondje gdje se improvizacija ne prašta. Danas istu razinu preciznosti, softverskog inženjeringa i financijske kontrole donosimo vlasnicima tvrtki koji traže red, brzinu i mir.',
      members: {
        zarko: {
          name: 'Žarko Medančić',
          bio: 'Magistar strojarstva usmjeren na inženjering sustava, ugovornu strategiju i digitalnu arhitekturu. Donosi 18 godina međunarodnog iskustva u vođenju složenih inženjerskih projekata i ugovora vrijednih više od 30 milijuna eura (Heerema, Van Oord, Saipem), uz certifikate Prince2 Practitioner i ISO 9001 Lead Auditor. Povezuje duboko razumijevanje poslovnih procesa s razvojem namjenskog softvera, rješenja umjetne inteligencije i sigurnosnim ispitivanjem aplikacija.',
        },
        masa: {
          name: 'Maša Medančić',
          bio: 'Magistra ekonomije specijalizirana za kontrolu troškova, planiranje rokova i upravljanje operativnim rizicima. Postavljala je financijsku i plansku strukturu na globalnim megaprojektima vrijednima više od 1,8 milijardi dolara (Aramco Fadhili, BP Shah Deniz Phase 2) za kompanije poput Saipema, ENI-ja i Petrofaca, uz certifikat APM PFQ. Prepoznaje gdje poslovanje gubi novac i vrijeme davno prije nego što to pokažu financijski izvještaji.',
        },
      },
      locationsLabel: 'SJEDIŠTE I UREDI:',
      locationsValue: 'Matulji / Sutivanac (Istra i Kvarner)',
    },
    contact: {
      eyebrow: 'PRVI KORAK',
      heading: 'Imate li išta protiv da u 15 minuta provjerimo gdje vaše poslovanje gubi snagu?',
      subheading:
        'Bez prodajnih prezentacija i naučenih fraza. Vi nam kažete gdje zapinje, a mi ćemo vam otvoreno reći ima li smisla da to rješavamo zajedno.',
      fields: {
        nameLabel: 'Ime i prezime *',
        namePlaceholder: 'Vaše ime i prezime',
        emailLabel: 'Poslovni e-mail *',
        emailPlaceholder: 'ime@tvrtka.hr',
        phoneLabel: 'Izravni telefon (nije obvezno)',
        phonePlaceholder: '+385 9x xxx xxxx',
        messageLabel: 'Što vam trenutno najviše usporava posao ili stvara opterećenje? *',
        messagePlaceholder:
          'Ne trebate tehničku dijagnozu. Dovoljno je u dvije rečenice opisati što vam trenutno zadaje najviše brige...',
      },
      submitDefault: 'Dogovorite kratki razgovor',
      submitLoading: 'Slanje poruke...',
      validationError:
        'Za početak unesite svoje ime, e-mail adresu i kratak opis situacije.',
      submissionError:
        'Slanje trenutno nije uspjelo. Molimo pokušajte ponovno za nekoliko trenutaka.',
      successHeading: 'Poruka je zaprimljena.',
      successBody:
        'Žarko i Maša osobno čitaju svaki upit. Javit ćemo vam se čim proučimo vašu poruku s prijedlogom termina za kratki razgovor.',
      successReset: 'Pošaljite novu poruku',
    },
    footer: {
      logoAlt: 'Promem',
      links: {
        diagnosis: 'Dijagnoza',
        architecture: 'Arhitektura',
        about: 'O nama',
        contact: 'Kontakt',
      },
      rights: 'Promem d.o.o. Sva prava pridržana.',
    },
  },
  en: {
    meta: {
      title: 'Promem',
      description:
        'For companies that have outgrown improvisation. We uncover hidden operational losses, close financial and security gaps, and engineer systems that run without your constant oversight.',
    },
    header: {
      logoAlt: 'Promem',
      nav: {
        diagnosis: 'Diagnosis',
        architecture: 'Architecture',
        about: 'About Us',
      },
      cta: 'Find Where It Leaks',
      mobileMenuAria: 'Menu',
      langSwitcherAria: 'Language selector',
    },
    hero: {
      eyebrow: 'PROMEM D.O.O.',
      h1Line1: 'Your business isn’t suffering from a lack of effort.',
      h1Line2: 'It’s suffering from friction you’ve stopped noticing.',
      bodyParagraph1:
        'You probably assume you need another piece of software, a new website, or one more person in the office. Chances are, you don’t. When a business outgrows improvisation, time, margin, and security start slipping through the cracks: across spreadsheets nobody fully trusts, workflows locked inside one person’s head, and digital tools that only look fine on the surface.',
      bodyParagraph2:
        'We don’t sell off-the-shelf packages. We step inside your operation, pinpoint where the structure is quietly failing, and build systems that run reliably without your constant oversight.',
      cta: 'Request an Initial Assessment',
      subtext:
        'We aren’t an agency for everyone. If all you want is a polished digital brochure, we’re the wrong fit.',
    },
    transformation: {
      eyebrow: 'REALITY ON THE GROUND',
      heading: 'From the outside, it looks like growth. Inside, it looks like this.',
      before: {
        heading: 'Controlled chaos you’ve gotten used to',
        bullets: [
          'The numbers exist, yet a clear picture of margins, costs, and schedules only emerges when it is already too late.',
          'Key people lose hours manually moving the same data across disconnected documents, inboxes, and spreadsheets.',
          'Your online presence and internal tools are slow, fragile, or exposed to security risks nobody has ever tested.',
        ],
        footerLabel: 'HIDDEN FRICTION',
      },
      after: {
        heading: 'Quiet precision. Zero micromanagement.',
        bullets: [
          'Live visibility across data, schedules, and financials, with no manual re-entry or guesswork.',
          'Custom digital tools and automated workflows built to carry the load when business volume doubles.',
          'Fast, clean, security-hardened architecture that earns trust before you say a single word.',
        ],
        footerLabel: 'AFTER INTERVENTION',
      },
    },
    services: {
      eyebrow: 'AREAS OF FOCUS',
      heading: 'We don’t patch symptoms. We rebuild the architecture.',
      cards: [
        {
          badge: 'Control & Flow',
          title: 'Financial & Operational Diagnostics',
          body: 'Before writing a single line of code, we examine how time, contracts, and money actually move through your business. We remove bottlenecks, hidden delays, and wasted effort using the rigor of projects where mistakes cost millions.',
        },
        {
          badge: 'Smart Systems',
          title: 'Quiet Automation & Custom Software',
          body: 'If someone repeats the same task three times, a machine should handle the fourth. We build tailored internal tools, practical AI workflows, and custom applications that run complex logic, calculations, and admin work quietly in the background.',
        },
        {
          badge: 'Digital Resilience',
          title: 'High-Trust, Hardened Web Platforms',
          body: 'Your web presence either builds authority in the first three seconds or quietly turns serious buyers away. We engineer fast, clean, security-tested platforms designed not as decoration, but as a working business asset.',
        },
      ],
    },
    about: {
      eyebrow: 'LEADERSHIP & TRACK RECORD',
      heading: 'Megaproject discipline. Applied where decisions move fast.',
      intro:
        'Promem isn’t a team of juniors learning on your budget, or an agency that hands over a template and disappears. For nearly two decades, we managed risk, contracts, cost control, and engineering on global energy and offshore megaprojects, where improvisation is never an option. Today, we bring that same engineering rigor, software craftsmanship, and financial control to business owners who want order, speed, and peace of mind.',
      members: {
        zarko: {
          name: 'Žarko Medančić',
          bio: 'Mechanical engineer specializing in systems architecture, contract strategy, and custom software. Brings 18 years of international experience leading complex engineering packages and contracts exceeding €30M (Heerema, Van Oord, Saipem), backed by Prince2 Practitioner and ISO 9001 Lead Auditor credentials. Bridges real-world operational leadership with custom application development, AI integration, and web security auditing.',
        },
        masa: {
          name: 'Maša Medančić',
          bio: 'Economist specializing in cost control, project scheduling, and operational risk. Built the financial and planning framework on global megaprojects exceeding $1.8B (Aramco Fadhili, BP Shah Deniz Phase 2) with Saipem, ENI, and Petrofac, holding APM PFQ certification. Pinpoints where operations lose money and time long before the damage appears in financial reports.',
        },
      },
      locationsLabel: 'OFFICES:',
      locationsValue: 'Matulji / Sutivanac (Istria & Kvarner, Croatia)',
    },
    contact: {
      eyebrow: 'FIRST STEP',
      heading:
        'Would you be against taking 15 minutes to see where your operation is losing ground?',
      subheading:
        'No sales decks and no scripted pitches. Tell us where things stall, and we will tell you plainly whether solving it together makes sense.',
      fields: {
        nameLabel: 'Full Name *',
        namePlaceholder: 'Your full name',
        emailLabel: 'Business Email *',
        emailPlaceholder: 'name@company.com',
        phoneLabel: 'Direct Phone (optional)',
        phonePlaceholder: '+385 9x xxx xxxx',
        messageLabel:
          'What is currently slowing your business down or creating friction? *',
        messagePlaceholder:
          'No technical diagnosis needed. Two sentences on what frustrates you most right now is plenty...',
      },
      submitDefault: 'Schedule a Brief Call',
      submitLoading: 'Sending message...',
      validationError:
        'Please enter your name, email address, and a short note so we know where to start.',
      submissionError:
        'Could not send your message right now. Please try again in a moment.',
      successHeading: 'Message received.',
      successBody:
        'Žarko and Maša read every inquiry personally. Once we review your note, we will follow up directly to arrange a brief call.',
      successReset: 'Send another message',
    },
    footer: {
      logoAlt: 'Promem',
      links: {
        diagnosis: 'Diagnosis',
        architecture: 'Architecture',
        about: 'About Us',
        contact: 'Contact',
      },
      rights: 'Promem d.o.o. All rights reserved.',
    },
  },
} as const;

interface LanguageContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (typeof translations)[Locale];
}

const STORAGE_KEY = 'promem-locale';
const LOCALE_CHANGE_EVENT = 'promem-locale-change';

let memoryLocale: Locale = 'hr';

function subscribeToLocale(callback: () => void): () => void {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      callback();
    }
  };
  window.addEventListener('storage', handleStorage);
  window.addEventListener(LOCALE_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener(LOCALE_CHANGE_EVENT, callback);
  };
}

function getLocaleSnapshot(): Locale {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'hr' || stored === 'en') {
      memoryLocale = stored;
      return stored;
    }
  } catch {
    // Ignore storage access errors in restricted browsing contexts
  }
  return memoryLocale;
}

function getLocaleServerSnapshot(): Locale {
  return 'hr';
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

/** Provides persisted HR/EN locale state and syncs document metadata. */
export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const locale = useSyncExternalStore(
    subscribeToLocale,
    getLocaleSnapshot,
    getLocaleServerSnapshot
  );

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = translations[locale].meta.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', translations[locale].meta.description);
    }
  }, [locale]);

  const setLocale = (nextLocale: Locale) => {
    memoryLocale = nextLocale;
    try {
      window.localStorage.setItem(STORAGE_KEY, nextLocale);
    } catch {
      // Ignore storage access errors in restricted browsing contexts
    }
    window.dispatchEvent(new Event(LOCALE_CHANGE_EVENT));
  };

  return (
    <LanguageContext.Provider
      value={{
        locale,
        setLocale,
        t: translations[locale],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

/** Returns the active locale, setter, and typed translation dictionary. */
export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
