/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as React from 'react';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Copy, 
  Check, 
  Mail, 
  Phone, 
  Globe, 
  Instagram, 
  Facebook, 
  Linkedin, 
  Calendar as CalendarIcon, 
  Lightbulb, 
  Video, 
  MessageSquare,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Users,
  MapPin,
  Sparkles,
  Image as ImageIcon,
  Clapperboard,
  Loader2,
  Download,
  AlertCircle,
  RefreshCw,
  Wand2,
  Settings,
  Twitter
} from 'lucide-react';
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { 
  auth, 
  db, 
  signIn, 
  signOut, 
  collection, 
  addDoc, 
  query, 
  where, 
  onSnapshot, 
  onAuthStateChanged,
  orderBy, 
  serverTimestamp, 
  doc, 
  setDoc, 
  handleFirestoreError, 
  OperationType,
  User
} from './firebase';

// --- Error Boundary ---
interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: any;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = { hasError: false, error: null };

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  render() {
    const { children } = (this as any).props;
    if ((this as any).state.hasError) {
      let errorMessage = "Something went wrong.";
      try {
        const parsed = JSON.parse((this as any).state.error.message);
        if (parsed.error) errorMessage = parsed.error;
      } catch (e) {
        errorMessage = (this as any).state.error.message || String((this as any).state.error);
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
          <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertCircle size={32} />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Application Error</h2>
            <p className="text-slate-600 mb-6 text-sm">{errorMessage}</p>
            <button 
              onClick={() => window.location.reload()}
              className="w-full bg-brand-green-dark text-white py-3 rounded-xl font-bold hover:bg-brand-green transition-colors"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return children;
  }
}

// --- Global Types for AI Studio ---
declare global {
  interface Window {
    aistudio?: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

// --- Types ---
type Tab = 'instagram' | 'facebook' | 'linkedin' | 'reels' | 'emails' | 'calendar' | 'strategy';
type Audience = 'all' | 'sport' | 'pain' | 'well';

interface ContentItem {
  id: string;
  title: string;
  description: string;
  audience?: Audience;
  badge: {
    text: string;
    type: 'green' | 'sport' | 'well' | 'gold' | 'coral' | 'slate' | 'magic';
  };
  body: string;
  hashtags?: string;
  subject?: string;
  imageUrl?: string;
  videoUrl?: string;
  isGenerated?: boolean;
}

// --- Data ---
const INSTAGRAM_POSTS: ContentItem[] = [
  {
    id: 'ig-s1',
    title: 'Sports — injury recovery hook',
    description: 'Instagram · awareness & reach',
    audience: 'sport',
    badge: { text: 'Sports & fitness', type: 'sport' },
    body: `Injured again? Or still not 100% from last time? 🏃‍♂️⚡

Most athletes and gym-goers treat pain as something to push through — until it becomes something they can't ignore.

At Relieve, we use targeted electrotherapy to get you back to full performance faster:

→ NMES — rebuilds strength in muscles that have shut down after injury
→ TUS — deep tissue repair at a cellular level
→ TENS — kills pain signals naturally, no anti-inflammatories needed
→ IFT — reduces deep-tissue swelling fast

No guesswork. No generic advice. Private 1-to-1 sessions in North-West London built around your sport, your body, and your timeline.

📍 North-West London
🔗 Book via link in bio → relieveuk.com/contact`,
    hashtags: '#SportsRecovery #ElectrotherapyLondon #InjuryRecovery #NMESTherapy #AthleteRecovery #GymInjury #BackToTraining #NorthWestLondon #PrivatePhysio #Relieve'
  },
  {
    id: 'ig-s2',
    title: 'Sports — performance & prevention',
    description: 'Instagram · education post',
    audience: 'sport',
    badge: { text: 'Sports & fitness', type: 'sport' },
    body: `The best athletes don't just train harder. They recover smarter. 💡

NMES (Neuromuscular Electrical Stimulation) is used by professional sports teams worldwide to:

✅ Reactivate muscles after injury or inactivity
✅ Maintain muscle conditioning during rest periods
✅ Accelerate return-to-sport timelines
✅ Prevent re-injury by correcting muscle imbalances

We bring this same technology to you in a private, personalised session in North-West London.

Whether you're a runner, gym-goer, cyclist, or weekend footballer — your recovery deserves proper attention.

📩 DM us to book · See services: relieveuk.com/services`,
    hashtags: '#NMES #SportsPhysio #EliteRecovery #MuscleRecovery #AthleteMindset #InjuryPrevention #RunnerRecovery #FootballFitness #NorthWestLondon #ReliefUK'
  },
  {
    id: 'ig-s3',
    title: 'Sports — package promo',
    description: 'Instagram · conversion post',
    audience: 'sport',
    badge: { text: 'Sports & fitness', type: 'coral' },
    body: `Your training has a plan. Your recovery should too. 📈

At Relieve, we don't do one-off sessions for athletes. We build proper recovery courses — because one session is a start, but a course is a transformation.

Our multi-session packages are designed for:
🏋️ Gym-goers dealing with recurring injuries
🏃 Runners with persistent soft tissue issues
⚽ Team sport players managing overuse pain
🚴 Cyclists with muscle imbalances or joint pain

Private. Personalised. North-West London.

View packages → relieveuk.com/packages
Book a consult → relieveuk.com/contact`,
    hashtags: '#RecoveryPlan #SportsElectrotherapy #AthleteWellness #InjuredAthlete #ElectrotherapyPackages #NWLondon #TrainSmarter #PrivateSports #Relieve #NorthWestLondon'
  },
  {
    id: 'ig-p1',
    title: 'Chronic pain — empathy hook',
    description: 'Instagram · highest-sharing format',
    audience: 'pain',
    badge: { text: 'Chronic pain', type: 'green' },
    body: `"Just live with it" is not good enough. 💚

If you've been told your pain is something you have to manage forever — I want you to know there may be another way.

Electrotherapy works differently to painkillers and physiotherapy because it targets the underlying mechanisms of pain:

→ TENS activates your body's own natural pain-blocking pathways
→ IFT reduces deep inflammation that other treatments can't reach
→ TUS stimulates tissue repair at a cellular level
→ NMES restores muscle function lost through pain-guarding

I see clients in North-West London who've tried everything. Many see real change within just a few sessions.

You deserve more than a waiting list and a prescription. Book a free 15-minute phone consultation and let's talk.

📞 07392 060 569 | 🔗 relieveuk.com/contact`,
    hashtags: '#ChronicPain #PainRelief #ElectrotherapyLondon #TENSTherapy #NaturalPainRelief #PainManagement #ChronicPainWarrior #NorthWestLondon #Relieve #HopeForPain'
  },
  {
    id: 'ig-p2',
    title: 'Chronic pain — what is IFT?',
    description: 'Instagram · education, save-worthy',
    audience: 'pain',
    badge: { text: 'Chronic pain', type: 'gold' },
    body: `Most people haven't heard of IFT — but it's one of the most powerful tools for chronic pain. 🧠

Interferential Therapy (IFT) uses two slightly different electrical frequencies that intersect inside your body tissue, creating a therapeutic effect deep beneath the surface — where most treatments simply can't reach.

It's particularly effective for:
✅ Lower back pain
✅ Sciatica and nerve pain
✅ Arthritis and joint inflammation
✅ Fibromyalgia
✅ Post-surgical swelling and discomfort

The treatment is non-invasive, drug-free, and most clients find it deeply relaxing.

At Relieve, IFT is one of four electrotherapy modalities I offer in private, 1-to-1 sessions in North-West London.

Curious if it could help you? DM me or book a free consultation call at relieveuk.com/contact`,
    hashtags: '#IFTTherapy #InterferentialTherapy #SciaticaPain #BackPainRelief #ArthritisPain #FibromyalgiaSupport #ChronicPainSolutions #ElectrotherapyUK #NorthWestLondon #Relieve'
  },
  {
    id: 'ig-p3',
    title: 'Chronic pain — social proof',
    description: 'Instagram · trust-builder',
    audience: 'pain',
    badge: { text: 'Chronic pain', type: 'coral' },
    body: `What if 6 sessions changed everything? ✨

I work with clients who've been in pain for months or even years — people who've tried physiotherapy, medication, and rest — and still couldn't get their lives back.

At Relieve, I take the time to understand your specific condition and build a treatment plan around you. Not a template. You.

Here's what that looks like in practice:
→ A thorough 1-to-1 assessment before we start
→ A personalised combination of TUS, TENS, NMES, and/or IFT
→ Ongoing adjustments based on how your body responds
→ Real, measurable progress you can feel

Private sessions. North-West London. Flexible timing.

If your pain has been your normal for too long — let's change that.

📍 relieveuk.com/contact | 📞 07392 060 569`,
    hashtags: '#PainFreeLife #ChronicPainRecovery #Electrotherapy #PrivateWellness #PainManagementLondon #NorthWestLondon #TreatmentThatWorks #Relieve #YouDeserveBetter'
  },
  {
    id: 'ig-w1',
    title: 'Wellness — what is Relieve?',
    description: 'Instagram · intro & brand awareness',
    audience: 'well',
    badge: { text: 'General wellness', type: 'well' },
    body: `Your wellness routine deserves to go deeper. 🌿⚡

Most people think of electrotherapy as something you only encounter after a serious injury or in hospital. The reality? It's one of the most effective and underused wellness tools available — and it's completely drug-free.

At Relieve, I offer private, one-to-one electrotherapy sessions in North-West London for people who want to:

💚 Reduce aches, tension, and stiffness
💚 Recover faster from exercise and daily activity
💚 Improve muscle tone and function
💚 Sleep better by reducing chronic discomfort
💚 Take a proactive approach to their body

This isn't a spa treatment. It's real, clinical-grade wellness — in a calm, private space built around you.

Curious? Book a free 15-min call: relieveuk.com/contact`,
    hashtags: '#WellnessLondon #ElectrotherapyWellness #HolisticHealth #DrugFreeWellness #PrivateWellness #BodyCare #NorthWestLondon #WellbeingLondon #SelfCare #Relieve'
  },
  {
    id: 'ig-w2',
    title: 'Wellness — "why I started Relieve"',
    description: 'Instagram · personal brand story',
    audience: 'well',
    badge: { text: 'General wellness', type: 'gold' },
    body: `I started Relieve because too many people are walking around in unnecessary pain. 💚

Whether it's a nagging back, tight muscles that won't release, or low-level discomfort that's just become part of daily life — we've normalised feeling rough in our bodies.

Electrotherapy has been used clinically for decades. It works. And yet most people don't have access to it in a private, unhurried, personalised setting.

That's what I created with Relieve.

I'm Yesh Jitesh, and I offer private 1-to-1 electrotherapy sessions in North-West London using TUS, TENS, NMES, and IFT — each session built entirely around you and your body.

I'd love to help you feel better in yours.

📩 DM me to chat · Free consultation: relieveuk.com/contact
📞 07392 060 569`,
    hashtags: '#WhyIDoThis #WellnessJourney #ElectrotherapyLondon #PrivatePractice #HealNaturally #NorthWestLondon #YeshJitesh #Relieve #BodyPositive #LondonWellness'
  },
  {
    id: 'ig-w3',
    title: 'Wellness — packages & value',
    description: 'Instagram · conversion',
    audience: 'well',
    badge: { text: 'General wellness', type: 'coral' },
    body: `Investing in how your body feels is never a luxury. It's a necessity. 🌿

At Relieve, our multi-session electrotherapy packages are designed for people serious about lasting improvement — not just a quick fix.

A course of sessions means:
→ Your body gets consistent, cumulative treatment
→ We can track real progress over time
→ You save on each session compared to drop-ins
→ You get a complete, personalised treatment plan

Whether you're managing chronic discomfort, recovering from something, or simply want to feel and function better — there's a package for you.

📦 View all packages: relieveuk.com/packages
📍 Private sessions · North-West London

Take care of yourself the way you mean it.`
  },
  {
    id: 'ig-l1',
    title: 'Local — Harrow & Wembley focus',
    description: 'Instagram · local community reach',
    audience: 'all',
    badge: { text: 'Local focus', type: 'green' },
    body: `Proudly serving the North-West London community. 📍💚
    
    Whether you're in Harrow, Wembley, Stanmore, or Watford — professional, private electrotherapy is right on your doorstep.
    
    I'm Yesh Jitesh, a Level 5 Certified Practitioner, and I started Relieve to bring clinical-grade recovery technology to our local area in a private, 1-to-1 setting.
    
    No more commuting into Central London for specialist rehab. Get the same technology used by elite athletes, right here in NW London.
    
    ✅ Private sessions
    ✅ Level 5 expertise
    ✅ TUS, TENS, NMES & IFT
    ✅ Free 15-min consultation
    
    Support local. Feel better.
    
    🔗 Book: relieveuk.com/contact`,
    hashtags: '#Harrow #Wembley #Stanmore #Edgware #Watford #NorthWestLondon #LocalBusiness #LondonWellness #ElectrotherapyUK #Relieve'
  },
  {
    id: 'ig-e1',
    title: 'Education — what is TUS?',
    description: 'Instagram · educational carousel',
    audience: 'all',
    badge: { text: 'Education', type: 'gold' },
    body: `Ever heard of Therapeutic Ultrasound (TUS)? It’s not for seeing babies — it’s for healing tissue. 🧬⚡
    
    TUS uses high-frequency sound waves to create "micro-massages" deep within your muscles and tendons. 
    
    How it helps you:
    1️⃣ Increases blood flow to the injured area
    2️⃣ Speeds up cellular repair
    3️⃣ Softens scar tissue and adhesions
    4️⃣ Reduces deep-seated inflammation
    
    It’s painless, non-invasive, and incredibly effective for stubborn soft-tissue injuries.
    
    Available as part of your private session at Relieve.
    
    📍 North-West London
    🔗 relieveuk.com/services`,
    hashtags: '#TherapeuticUltrasound #TUS #InjuryHealing #SoftTissueRepair #ScienceOfHealing #PhysioTech #LondonRehab #RelieveUK #NorthWestLondon'
  },
];

const FACEBOOK_POSTS: ContentItem[] = [
  {
    id: 'fb-s1',
    title: 'Sports recovery — Facebook post',
    description: 'Facebook · local groups & page',
    audience: 'sport',
    badge: { text: 'Sports & fitness', type: 'sport' },
    body: `🏃‍♂️ North-West London athletes and gym-goers — this one's for you.

If you're dealing with a sports injury, a muscle that won't come back properly, or pain that's stopping you from training the way you want to — I'd love to help.

My name is Yesh Jitesh and I run Relieve, a private electrotherapy practice based right here in North-West London.

I use four clinically-backed treatments:

• TENS — blocks pain signals naturally without medication
• NMES — rebuilds muscle strength and reactivates muscles after injury
• TUS (Therapeutic Ultrasound) — deep tissue healing at a cellular level
• IFT — reduces deep inflammation and joint swelling fast

These are the same technologies used by professional sports teams and physiotherapists — available to you in a private, one-to-one session that's built entirely around your body and your goals.

Multi-session packages are available at reduced rates, so you can commit to a full recovery course rather than just patching things up session by session.

💬 Drop a comment or send me a message if you have any questions.
📞 07392 060 569
🌐 relieveuk.com | 📧 contact@relieveuk.com`
  },
  {
    id: 'fb-l1',
    title: 'Local — Stanmore & Edgware focus',
    description: 'Facebook · local group engagement',
    audience: 'all',
    badge: { text: 'Local focus', type: 'green' },
    body: `Hi Stanmore & Edgware neighbours! 👋
    
    Are you tired of "just managing" that persistent back pain or shoulder stiffness? 
    
    I'm Yesh Jitesh, a Level 5 Certified Practitioner based in North-West London. At my private practice, Relieve, I help locals get back to their best using advanced electrotherapy (TUS, TENS, NMES, IFT).
    
    Why choose Relieve?
    ✅ 1-to-1 private sessions (no busy clinics)
    ✅ Personalised plans (not one-size-fits-all)
    ✅ Drug-free, non-invasive treatments
    ✅ Based right here in NW London
    
    I offer a free 15-minute phone consultation to discuss your specific needs. No pressure, just professional advice.
    
    📞 07392 060 569
    🌐 relieveuk.com/contact
    📧 contact@relieveuk.com`
  },
  {
    id: 'fb-p1',
    title: 'Chronic pain — Facebook community post',
    description: 'Facebook groups · high shareability',
    audience: 'pain',
    badge: { text: 'Chronic pain', type: 'green' },
    body: `📍 North-West London — do you or someone you know struggle with ongoing pain?

I want to share something that genuinely helps — and that most people in our area don't know about.

I'm Yesh Jitesh, and I run Relieve, a private electrotherapy practice in North-West London. I work with people dealing with:

• Chronic back and neck pain
• Sciatica and nerve pain
• Arthritis and joint inflammation
• Fibromyalgia
• Post-surgical pain and recovery
• Conditions where medication hasn't given lasting relief

Electrotherapy works by stimulating your body's own healing and pain-relief systems — no drugs, no surgery, no side effects.

What I offer:
✅ Fully private, 1-to-1 sessions
✅ Personalised treatment plan for your specific condition
✅ Flexible appointment times
✅ Multi-session packages available
✅ Free 15-minute phone consultation for anyone unsure

If you've been managing pain for a long time and feel like you've run out of options, please reach out. I offer a free consultation call — no obligation, no pressure, just an honest conversation.

📞 07392 060 569
🌐 relieveuk.com/contact
📧 contact@relieveuk.com

Please feel free to share this with anyone who might benefit 💚`
  },
  {
    id: 'fb-w1',
    title: 'General wellness — local intro post',
    description: 'Facebook groups · NW London community',
    audience: 'well',
    badge: { text: 'General wellness', type: 'well' },
    body: `Hi everyone 👋 Just wanted to introduce myself to this group.

I'm Yesh Jitesh, and I recently launched Relieve — a private electrotherapy wellness practice based in North-West London.

A bit about what I do: electrotherapy uses safe, gentle electrical stimulation to help the body heal, relieve pain, and restore muscle function. It's completely non-invasive, drug-free, and has been used in clinical settings for decades.

I offer sessions using four modalities — TUS, TENS, NMES, and IFT — each tailored to the individual. Whether someone is dealing with an injury, chronic discomfort, or simply wants to feel better in their body on a day-to-day basis, there's something that can help.

Sessions are completely private and one-to-one. I also offer multi-session packages for people who want a full course of treatment.

I offer a free 15-minute phone consultation for anyone who wants to find out more before committing to anything.

Would love to connect with anyone interested 😊

🌐 relieveuk.com
📞 07392 060 569
📧 contact@relieveuk.com`
  }
];

const LINKEDIN_POSTS: ContentItem[] = [
  {
    id: 'li-s1',
    title: 'Clinical credibility — sports rehab',
    description: 'LinkedIn · PT / coach / physio network',
    audience: 'sport',
    badge: { text: 'Sports & fitness', type: 'sport' },
    body: `NMES and return-to-sport: what the research tells us — and what I see in practice.

Neuromuscular Electrical Stimulation (NMES) has strong evidence behind it for reactivating inhibited muscles after injury, particularly in lower limb rehabilitation. The mechanism is well-documented: pain and swelling cause arthrogenic muscle inhibition — the nervous system voluntarily reduces motor drive to protect the joint. NMES bypasses this by directly stimulating the motor nerves.

In my practice at Relieve (North-West London), I see this play out most clearly with clients who've had knee injuries, ACL reconstructions, and lower back episodes where the muscle has effectively "gone quiet" despite the structural injury resolving.

The results, when NMES is applied correctly and consistently as part of a course, are often significantly faster than gym-based rehab alone.

If you work with athletes or active clients and have patients who are stuck in their recovery — I'd welcome a conversation about how we might work together.

📍 North-West London | 🌐 relieveuk.com | 📧 contact@relieveuk.com`
  },
  {
    id: 'li-e1',
    title: 'Professional — The Science of Recovery',
    description: 'LinkedIn · thought leadership',
    audience: 'all',
    badge: { text: 'Professional', type: 'slate' },
    body: `Why "rest and ice" isn't always enough for chronic musculoskeletal issues. 📉
    
    As a Level 5 Certified Practitioner, I often see patients who have followed standard RICE protocols but still experience persistent pain or inhibited muscle function.
    
    The missing link is often active cellular stimulation. 
    
    Technologies like Interferential Therapy (IFT) and Therapeutic Ultrasound (TUS) don't just mask pain — they modulate the inflammatory response and stimulate ATP production at a cellular level.
    
    In my private practice, Relieve (North-West London), I combine these modalities to bridge the gap between acute injury and full functional recovery.
    
    If you're a healthcare professional or an employer looking to improve MSK outcomes for your team, let's connect.
    
    🌐 relieveuk.com
    📍 North-West London`
  },
  {
    id: 'li-p1',
    title: 'Referral network — chronic pain',
    description: 'LinkedIn · GPs, physios, healthcare professionals',
    audience: 'pain',
    badge: { text: 'Chronic pain', type: 'green' },
    body: `One of the most common things I hear from new clients is: "I've tried everything."

They mean it. GP visits, physiotherapy, pain medication, rest. And still — persistent, debilitating pain that hasn't responded as expected.

This is the patient profile that often benefits most from electrotherapy — and specifically from a personalised combination of modalities (TUS, TENS, NMES, IFT) rather than a single one applied generically.

I run Relieve, a private electrotherapy practice in North-West London. I work with a small, focused caseload so every client gets a thorough assessment and a protocol built entirely around their condition and response.

My work complements, rather than competes with, the work of GPs, physiotherapists, and pain specialists — particularly for patients who:
• Have plateaued with standard physiotherapy
• Are seeking to reduce long-term medication use
• Are waiting for secondary care and need active management in the interim

If you're a clinician or practitioner in or around North-West London and think some of your patients might benefit, I'd be glad to have a conversation.

📧 contact@relieveuk.com | 🌐 relieveuk.com`
  },
  {
    id: 'li-w1',
    title: 'Corporate wellness angle',
    description: 'LinkedIn · HR, wellbeing managers, corporates',
    audience: 'well',
    badge: { text: 'General wellness', type: 'well' },
    body: `Musculoskeletal pain is the second leading cause of workplace absence in the UK.

And the most common response is still: ibuprofen and a GP appointment with a 3-week wait.

I run Relieve — a private electrotherapy practice in North-West London offering one-to-one sessions using TUS, TENS, NMES, and IFT. These are clinically-validated treatments for pain, muscle dysfunction, and soft tissue recovery.

For HR and wellbeing professionals: electrotherapy is a highly practical intervention for employees dealing with back pain, repetitive strain, or musculoskeletal issues — it's fast to administer, drug-free, and produces measurable outcomes within a short course of sessions.

If you're looking for evidence-based options to add to your employee wellbeing offering, I'd welcome a conversation.

📍 North-West London | 🌐 relieveuk.com | 📧 contact@relieveuk.com | 📞 07392 060 569`
  }
];

const REELS_STORIES: ContentItem[] = [
  {
    id: 'r1',
    title: 'The "what does it feel like" Reel',
    description: 'Instagram Reel caption',
    audience: 'all',
    badge: { text: 'Reel caption', type: 'green' },
    body: `People always ask me: "does electrotherapy hurt?" 😅

Honest answer? It feels like a gentle buzzing or tingling — most clients find it really relaxing.

I'm Yesh at Relieve, North-West London. Private electrotherapy sessions for pain relief & recovery. Link in bio 👆`
  },
  {
    id: 'r2',
    title: 'The "4 treatments explained" Reel',
    description: 'Instagram Reel caption',
    audience: 'all',
    badge: { text: 'Reel caption', type: 'gold' },
    body: `4 treatments. 1 session. Zero medication. ⚡

TUS → heals deep tissue
TENS → blocks pain signals naturally
NMES → rebuilds muscle strength
IFT → reduces deep inflammation

Private electrotherapy in North-West London 📍
Book: relieveuk.com/contact`
  },
  {
    id: 'r3',
    title: 'Booking urgency story',
    description: 'Instagram Story CTA',
    audience: 'all',
    badge: { text: 'Story CTA', type: 'coral' },
    body: `⚡ Only a few slots left this week.

Private electrotherapy sessions in North-West London — for pain, recovery & wellness.

Tap the link to book yours before they go 👆`
  },
  {
    id: 'r4',
    title: 'Engagement story',
    description: 'Instagram Story — poll',
    audience: 'all',
    badge: { text: 'Story — poll', type: 'slate' },
    body: `Quick question for you 👇

Have you ever tried electrotherapy?

[Poll: Yes, loved it / No, but curious]

If you voted "curious" — DM me. I offer a free 15-min phone consultation to anyone unsure if it's right for them. 📞`
  },
  {
    id: 'r5',
    title: '"Day in the life" Reel',
    description: 'Reel script idea',
    audience: 'all',
    badge: { text: 'Reel script', type: 'green' },
    body: `SCRIPT IDEA:
[Shot: your equipment/setup]
"This is my clinic setup here in North-West London."
[Shot: close-up of TENS pads or ultrasound probe]
"These are the tools I use every day to help people get out of pain."
[Shot: you speaking to camera]
"I'm Yesh Jitesh, and at Relieve I offer private, 1-to-1 electrotherapy sessions. No waiting lists. No rush."
[End card]: relieveuk.com | DM to book`
  },
  {
    id: 'r6',
    title: 'Package deal Reel',
    description: 'Instagram Reel caption',
    audience: 'all',
    badge: { text: 'Reel caption', type: 'gold' },
    body: `One session is a start. A course is a transformation. 💚

Multi-session electrotherapy packages now available at Relieve — North-West London.

Better value. Better results. More consistent care.

See packages → relieveuk.com/packages`
  },
  {
    id: 'r7',
    title: '3 Signs You Need NMES',
    description: 'Reel script — educational hook',
    audience: 'sport',
    badge: { text: 'Reel script', type: 'magic' },
    body: `SCRIPT:
    [Hook]: "3 signs your muscles have 'switched off' after an injury."
    [Point 1]: "1. You've finished your rehab but the muscle still feels 'weak' or 'hollow'."
    [Point 2]: "2. You can't seem to get a 'pump' or feel the muscle working during exercise."
    [Point 3]: "3. One side looks visibly smaller than the other (atrophy)."
    [Solution]: "This is where NMES comes in. It bypasses your brain to 'wake up' those motor nerves directly."
    [CTA]: "I'm Yesh at Relieve. Let's get you back to 100%. Link in bio."`
  }
];

const EMAILS: ContentItem[] = [
  {
    id: 'em-s1',
    title: 'Cold outreach email (Sports)',
    description: 'For athletes, gym-goers, and active people',
    audience: 'sport',
    badge: { text: 'Sports & fitness', type: 'sport' },
    subject: 'Get back to full performance faster — private electrotherapy in North-West London',
    body: `Hi [First Name],

I hope you're well.

My name is Yesh Jitesh, and I run Relieve — a private electrotherapy practice in North-West London (relieveuk.com).

I work with athletes, gym-goers, and active people who are dealing with:
• Sports injuries that aren't healing as fast as they should
• Muscle weakness or dysfunction after injury or inactivity
• Persistent pain that's affecting training performance
• Recurring injuries they want to address properly

I use four clinically-backed treatments — TUS, TENS, NMES, and IFT — in private, one-to-one sessions tailored entirely to your sport, your body, and your timeline.

I'd love to offer you a complimentary 15-minute phone consultation to chat through your situation and discuss whether electrotherapy could help you get back to full performance faster.

No obligation — just an honest conversation.

To book a call: relieveuk.com/contact
Or reply directly to this email.

Kind regards,
Yesh Jitesh
Relieve
📞 07392 060 569 | 📧 contact@relieveuk.com | 🌐 relieveuk.com`
  },
  {
    id: 'em-p1',
    title: 'Cold outreach email (Pain)',
    description: 'For people managing chronic pain',
    audience: 'pain',
    badge: { text: 'Chronic pain', type: 'green' },
    subject: 'A different approach to chronic pain — private sessions in North-West London',
    body: `Hi [First Name],

I hope this finds you well.

My name is Yesh Jitesh, and I run Relieve — a private electrotherapy wellness practice in North-West London.

I specialise in working with people who have been managing chronic pain for an extended period — those who have tried conventional treatment and are looking for something that addresses the root cause rather than just managing symptoms.

I offer private, one-to-one sessions using TUS, TENS, NMES, and IFT — four clinically-backed electrotherapy modalities that can significantly reduce pain, improve function, and accelerate the body's natural recovery processes. No medication. No invasive treatment.

I'd like to offer you a complimentary 15-minute phone consultation — simply to have an honest conversation about your situation and explore whether electrotherapy might help.

There is absolutely no obligation.

Book a free call: relieveuk.com/contact
Or simply reply to this email.

With warm regards,
Yesh Jitesh
Relieve
📞 07392 060 569 | 📧 contact@relieveuk.com | 🌐 relieveuk.com`
  },
  {
    id: 'em-w1',
    title: 'Cold outreach email (Wellness)',
    description: 'For general wellness seekers',
    audience: 'well',
    badge: { text: 'General wellness', type: 'well' },
    subject: 'Private electrotherapy wellness sessions — North-West London',
    body: `Hi [First Name],

I hope you're having a good week.

I wanted to introduce myself — my name is Yesh Jitesh, and I run Relieve, a private electrotherapy wellness practice in North-West London (relieveuk.com).

I offer one-to-one sessions using therapeutic ultrasound, TENS, NMES, and interferential therapy for people who want to:
• Relieve aches, tension, and chronic discomfort
• Recover faster from exercise and daily activity
• Improve muscle tone and physical function
• Take a proactive, drug-free approach to their wellbeing

Sessions are completely private, fully personalised, and available in multi-session packages for those who want a proper course of treatment.

I'd love to offer you a complimentary 15-minute phone consultation to find out a bit more about what you're looking for and explore how I might help.

Book a call: relieveuk.com/contact
Or just reply here.

Warm regards,
Yesh Jitesh
Relieve
📞 07392 060 569 | 📧 contact@relieveuk.com | 🌐 relieveuk.com`
  },
  {
    id: 'em-re',
    title: 'Re-engagement email',
    description: 'For clients who haven\'t booked in 6+ weeks',
    badge: { text: 'Re-engage', type: 'coral' },
    subject: 'Checking in — how are you feeling, [First Name]?',
    body: `Hi [First Name],

I've been thinking about you and just wanted to check in.

It's been a little while since your last session, and I hope you're continuing to feel the benefit of the work we did together.

Recovery and wellness aren't always linear — and sometimes a top-up course makes a real difference in sustaining the progress you made, especially as life gets busy or symptoms start to creep back.

I currently have good availability and have introduced some new multi-session packages that might work well for you as a returning client.

If you'd like to book back in, just reply to this email — no forms needed. I'll get you sorted.

Looking forward to hearing from you.

Warm regards,
Yesh Jitesh
Relieve
📞 07392 060 569 | 🌐 relieveuk.com`
  },
  {
    id: 'em-ref',
    title: 'Referral request email',
    description: 'Send to happy clients after 3+ sessions',
    badge: { text: 'Referral', type: 'slate' },
    subject: 'Could you help someone you know feel better?',
    body: `Hi [First Name],

I just wanted to say a genuine thank you for your trust in Relieve — it really does mean a great deal to me.

I have a small favour to ask. If you know anyone — a friend, colleague, training partner, or family member — who is dealing with pain or a slow recovery, I'd be so grateful if you could pass on my details.

As a thank-you for any referral who goes on to book a session, I'm happy to offer you a complimentary treatment add-on at your next visit.

My website is relieveuk.com, and I always offer a free 15-minute phone consultation for anyone who wants to find out more before committing to anything.

Thank you again — it's genuinely a privilege to support you.

Warm regards,
Yesh Jitesh
Relieve
📞 07392 060 569 | 📧 contact@relieveuk.com | 🌐 relieveuk.com`
  },
  {
    id: 'em-gp',
    title: 'GP & physio referral partner email',
    description: 'For local GPs, physiotherapists, sports coaches, personal trainers',
    badge: { text: 'Partnerships', type: 'green' },
    subject: 'Electrotherapy referral partnership — Relieve, North-West London',
    body: `Dear [Name / Practice Manager],

I am writing to introduce myself and explore the possibility of a referral partnership.

My name is Yesh Jitesh, and I run Relieve — a private electrotherapy practice in North-West London. I offer one-to-one sessions using TUS, TENS, NMES, and IFT for clients with:

• Chronic musculoskeletal pain
• Sports and soft tissue injuries
• Post-surgical rehabilitation
• Muscle atrophy and dysfunction
• Neuropathic and inflammatory pain conditions

I work with a focused caseload to ensure every client receives a thorough, personalised treatment plan. My approach is complementary to — not competitive with — the work of GPs, physiotherapists, and sports medicine practitioners, particularly for patients who have plateaued with conventional treatment or wish to reduce their reliance on pain medication.

I would welcome the opportunity to meet briefly, whether in person or via a short call, to explore how we might work together to support your patients and clients.

Kind regards,
Yesh Jitesh
Relieve
📞 07392 060 569 | 📧 contact@relieveuk.com | 🌐 relieveuk.com`
  },
  {
    id: 'em-v1',
    title: 'General wellness intro email',
    description: 'For general enquiries or local community outreach',
    audience: 'well',
    badge: { text: 'Wellness', type: 'coral' },
    subject: 'A different approach to wellness in North-West London',
    body: `Hi [First Name],
    
    I'm Yesh Jitesh, and I run Relieve — a private electrotherapy practice in North-West London.
    
    Most people think electrotherapy is only for elite athletes or serious injuries. But the truth is, it's one of the most effective ways to manage the daily "wear and tear" that comes with a busy life.
    
    Whether it's persistent tension from desk work, a recurring "niggle" that won't go away, or simply wanting to improve your overall physical function — I can help.
    
    I offer a private, 1-to-1 environment where we focus entirely on your recovery and wellness goals. No busy clinics, no rushed appointments.
    
    If you're curious about how TUS, TENS, NMES, or IFT could help you, I'd love to chat. I offer a free 15-minute phone consultation for all new enquiries.
    
    You can book a call or your first session directly at relieveuk.com.
    
    Best regards,
    Yesh Jitesh
    Relieve
    📞 07392 060 569 | 📧 contact@relieveuk.com`
  },
  {
    id: 'em-p1',
    title: 'Post-session care email',
    description: 'Send 24 hours after a first session',
    audience: 'all',
    badge: { text: 'Care', type: 'green' },
    subject: 'How are you feeling after your session?',
    body: `Hi [First Name],
    
    It was great to see you at Relieve yesterday. I wanted to check in and see how you're feeling after your first electrotherapy session.
    
    It's completely normal to feel a bit of "therapeutic soreness" or a different sensation in the treated area as the tissue begins to respond.
    
    Remember to:
    💧 Stay well hydrated
    🚶‍♂️ Keep moving gently (unless we discussed otherwise)
    📝 Note down any changes in your symptoms
    
    If you have any questions or concerns at all, please don't hesitate to reply to this email or send me a message.
    
    If you haven't already booked your follow-up, you can do so here: relieveuk.com/contact
    
    Consistency is key to getting the best results from these treatments.
    
    Best regards,
    Yesh Jitesh
    Relieve
    📞 07392 060 569`
  }
];

// --- Components ---

const Badge = ({ text, type }: { text: string; type: ContentItem['badge']['type'] }) => {
  const styles = {
    green: 'bg-brand-green-light text-brand-green',
    gold: 'bg-brand-gold-light text-brand-gold',
    coral: 'bg-brand-coral-light text-brand-coral',
    slate: 'bg-slate-100 text-brand-slate',
    sport: 'bg-brand-sport-light text-brand-sport',
    well: 'bg-brand-well-light text-brand-well',
    magic: 'bg-indigo-50 text-indigo-600 border border-indigo-100',
  };

  return (
    <span className={`text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full whitespace-nowrap ${styles[type]}`}>
      {text}
    </span>
  );
};

const CopyButton = ({ text }: { text: string }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  return (
    <button 
      onClick={handleCopy}
      className={`inline-flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-1.5 md:py-2 rounded-lg border transition-all text-[11px] md:text-xs font-medium cursor-pointer
        ${copied 
          ? 'border-brand-green text-brand-green bg-brand-green-light' 
          : 'border-slate-200 text-slate-500 bg-white hover:border-brand-green hover:text-brand-green hover:bg-brand-green-pale'
        }`}
    >
      {copied ? <Check size={12} className="md:w-[14px] md:h-[14px]" /> : <Copy size={12} className="md:w-[14px] md:h-[14px]" />}
      {copied ? 'Copied!' : 'Copy content'}
    </button>
  );
};

const ShareButtons = ({ text }: { text: string }) => {
  const shareUrl = window.location.href;
  const encodedText = encodeURIComponent(text);
  const encodedUrl = encodeURIComponent(shareUrl);

  const platforms = [
    {
      name: 'Facebook',
      icon: Facebook,
      color: 'hover:text-blue-600 hover:bg-blue-50',
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`
    },
    {
      name: 'Twitter',
      icon: Twitter,
      color: 'hover:text-sky-500 hover:bg-sky-50',
      url: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`
    },
    {
      name: 'LinkedIn',
      icon: Linkedin,
      color: 'hover:text-blue-700 hover:bg-blue-50',
      url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`
    },
    {
      name: 'Instagram',
      icon: Instagram,
      color: 'hover:text-pink-600 hover:bg-pink-50',
      onClick: () => {
        navigator.clipboard.writeText(text);
        // We can't use alert, so we just copy. 
        // In a real app we'd show a toast.
      }
    }
  ];

  return (
    <div className="flex items-center gap-2 md:gap-3 w-full sm:w-auto mt-2 sm:mt-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
      <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-widest text-slate-400">Share:</span>
      <div className="flex items-center gap-1 md:gap-1.5">
        {platforms.map((p) => (
          <button
            key={p.name}
            onClick={p.onClick || (() => window.open(p.url, '_blank'))}
            className={`p-1.5 md:p-2 rounded-lg bg-slate-50 text-slate-400 transition-all border border-slate-100 ${p.color}`}
            title={`Share on ${p.name}`}
          >
            <p.icon size={12} className="md:w-[14px] md:h-[14px]" />
          </button>
        ))}
      </div>
    </div>
  );
};

const ContentCard = ({ item }: { item: ContentItem; key?: string }) => {
  const [isGeneratingImg, setIsGeneratingImg] = useState(false);
  const [isGeneratingVid, setIsGeneratingVid] = useState(false);
  const [imageUrl, setImageUrl] = useState(item.imageUrl);
  const [videoUrl, setVideoUrl] = useState(item.videoUrl);
  const [error, setError] = useState<string | null>(null);

  const generateImage = async () => {
    setIsGeneratingImg(true);
    setError(null);
    try {
      const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("API Key is missing. Please select your API key first.");
      }
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-image-preview',
        contents: {
          parts: [{ text: `A professional, high-quality marketing image for a private electrotherapy practice called 'Relieve' in North-West London. 
          The image should represent: ${item.title}. 
          Style: Clean, clinical, modern, wellness, professional photography. 
          CRITICAL: Include the brand logo (Relieve.) and the website URL 'relieveuk.com' clearly and professionally in the design. 
          IMPORTANT: If there is any text in the image, ensure all words are spelled correctly, grammar is perfect, and the wording is professional.` }],
        },
        config: {
          imageConfig: { aspectRatio: "1:1", imageSize: "1K" }
        }
      });

      let foundImage = false;
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          const base64Data = part.inlineData.data;
          const url = `data:image/png;base64,${base64Data}`;
          setImageUrl(url);
          foundImage = true;
          
          // Persist to Firestore if it's a generated item
          if (item.isGenerated && !item.id.startsWith('ig') && !item.id.startsWith('fb') && !item.id.startsWith('li') && !item.id.startsWith('em')) {
            try {
              await setDoc(doc(db, 'content', item.id), { imageUrl: url }, { merge: true });
            } catch (e) {
              handleFirestoreError(e, OperationType.UPDATE, `content/${item.id}`);
            }
          }
          break;
        }
      }
      
      if (!foundImage) {
        throw new Error("No image data returned from the API.");
      }
    } catch (err: any) {
      console.error(err);
      setError(`Failed to generate image: ${err.message || 'Unknown error'}`);
    } finally {
      setIsGeneratingImg(false);
    }
  };

  const generateVideo = async () => {
    setIsGeneratingVid(true);
    setError(null);
    try {
      const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("API Key is missing. Please select your API key first.");
      }
      const ai = new GoogleGenAI({ apiKey });
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: `A professional 5-second video clip for a wellness clinic. ${item.title}. 
        Show a modern, clean clinic environment or a close-up of high-tech electrotherapy equipment in use. 
        Include the brand logo 'Relieve.' and website 'relieveuk.com' as a subtle watermark or end-card.
        Calm, professional atmosphere. 
        IMPORTANT: If any text appears in the video, ensure perfect spelling, correct wording, and flawless grammar.`,
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: '9:16'
        }
      });

      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 5000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (downloadLink) {
        const response = await fetch(downloadLink, {
          method: 'GET',
          headers: { 'x-goog-api-key': apiKey },
        });
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        setVideoUrl(url);

        // Note: We can't easily persist blob URLs to Firestore as strings that work across sessions.
        // In a real app we'd upload to Firebase Storage. 
        // For now, we'll just show it in the current session.
      } else {
        throw new Error("No video URL returned from the API.");
      }
    } catch (err: any) {
      console.error(err);
      setError(`Failed to generate video: ${err.message || 'Unknown error. Make sure you have a valid API key selected.'}`);
    } finally {
      setIsGeneratingVid(false);
    }
  };

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white border border-slate-200 rounded-2xl p-6 mb-4 shadow-sm overflow-hidden"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
        <div>
          <h3 className="font-bold text-base text-brand-green-dark">{item.title}</h3>
          <p className="text-xs text-slate-500 mt-0.5">{item.description}</p>
        </div>
        <Badge text={item.badge.text} type={item.badge.type} />
      </div>

      {item.subject && (
        <div className="bg-[#edf7f2] border-l-4 border-brand-green px-4 py-2.5 rounded-r-lg mb-4">
          <p className="text-sm font-bold text-brand-green-dark">
            Subject: <span className="font-normal text-slate-600 ml-1">{item.subject}</span>
          </p>
        </div>
      )}

      <div className={`rounded-xl p-4 text-sm leading-relaxed text-slate-800 whitespace-pre-line mb-3 border border-slate-100
        ${item.subject ? 'bg-brand-slate-light' : 'bg-brand-green-pale'}`}>
        {item.body}
      </div>

      {item.hashtags && (
        <div className="text-[11px] text-brand-green-mid leading-relaxed mb-4 font-medium">
          {item.hashtags}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-4 md:mt-6 pt-4 md:pt-6 border-t border-slate-100">
        <div className="flex flex-wrap items-center gap-2 md:gap-3">
          <CopyButton text={item.subject ? `Subject: ${item.subject}\n\n${item.body}` : `${item.body}${item.hashtags ? '\n\n' + item.hashtags : ''}`} />
          
          <button 
            onClick={generateImage}
            disabled={isGeneratingImg}
            className="inline-flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-1.5 md:py-2 rounded-lg border border-indigo-100 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition-all text-[11px] md:text-xs font-medium cursor-pointer disabled:opacity-50"
          >
            {isGeneratingImg ? <Loader2 size={12} className="animate-spin md:w-[14px] md:h-[14px]" /> : <ImageIcon size={12} className="md:w-[14px] md:h-[14px]" />}
            {isGeneratingImg ? 'Generating...' : 'Magic Image'}
          </button>

          {(item.id.includes('r') || item.id.includes('gen')) && (
            <button 
              onClick={generateVideo}
              disabled={isGeneratingVid}
              className="inline-flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-1.5 md:py-2 rounded-lg border border-amber-100 text-amber-600 bg-amber-50 hover:bg-amber-100 transition-all text-[11px] md:text-xs font-medium cursor-pointer disabled:opacity-50"
            >
              {isGeneratingVid ? <Loader2 size={12} className="animate-spin md:w-[14px] md:h-[14px]" /> : <Clapperboard size={12} className="md:w-[14px] md:h-[14px]" />}
              {isGeneratingVid ? 'Generating...' : 'Magic Video'}
            </button>
          )}
        </div>

        <ShareButtons text={item.subject ? `Subject: ${item.subject}\n\n${item.body}` : `${item.body}${item.hashtags ? '\n\n' + item.hashtags : ''}`} />
      </div>

      {error && (
        <div className="flex items-center gap-2 text-[10px] text-red-500 mb-4 bg-red-50 p-2 rounded-lg">
          <AlertCircle size={12} />
          {error}
        </div>
      )}

      <AnimatePresence>
        {imageUrl && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-4 rounded-xl overflow-hidden border border-slate-100"
          >
            <img src={imageUrl} alt="Generated" className="w-full h-auto object-cover" referrerPolicy="no-referrer" />
            <div className="bg-slate-50 p-2 flex justify-end">
              <a href={imageUrl} download="generated-image.png" className="text-[10px] font-bold text-slate-400 hover:text-brand-green flex items-center gap-1">
                <Download size={12} /> Download Image
              </a>
            </div>
          </motion.div>
        )}

        {videoUrl && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-4 rounded-xl overflow-hidden border border-slate-100"
          >
            <video src={videoUrl} controls className="w-full h-auto" />
            <div className="bg-slate-50 p-2 flex justify-end">
              <a href={videoUrl} download="generated-video.mp4" className="text-[10px] font-bold text-slate-400 hover:text-brand-green flex items-center gap-1">
                <Download size={12} /> Download Video
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const Calendar = () => {
  const weeks = [
    {
      title: 'Week 1 — Awareness & Reach',
      days: [
        { day: 'Mon', social: 'Instagram: Sports injury recovery hook post', outreach: 'Cold outreach batch — 10 local sports clubs/gyms' },
        { day: 'Wed', social: 'Facebook: Share Chronic pain community post to 3 groups', outreach: 'LinkedIn: Clinical credibility post (Sports rehab focus)' },
        { day: 'Fri', social: 'Instagram Story Poll: "Have you tried electrotherapy?"', outreach: '—' },
      ]
    },
    {
      title: 'Week 2 — Education & Trust',
      days: [
        { day: 'Mon', social: 'Instagram: "What is IFT?" education post', outreach: 'Follow-up emails to consultation enquiries from last week' },
        { day: 'Wed', social: 'Reel: "4 treatments explained" short video', outreach: 'Facebook: General wellness local intro post' },
        { day: 'Fri', social: 'Instagram Story: "What does it feel like?" Q&A', outreach: '—' },
      ]
    },
    {
      title: 'Week 3 — Social Proof',
      days: [
        { day: 'Mon', social: 'Instagram: Chronic pain social proof (6 sessions) post', outreach: 'Re-engagement email to lapsed clients (6+ weeks)' },
        { day: 'Wed', social: 'LinkedIn: Referral partner outreach (GP/Physio focus)', outreach: 'Facebook: Share wellness intro to 2 local groups' },
        { day: 'Fri', social: 'Reel: "Day in the life" / Clinic setup tour', outreach: '—' },
      ]
    },
    {
      title: 'Week 4 — Conversion',
      days: [
        { day: 'Mon', social: 'Instagram: Wellness packages & value post', outreach: 'Referral request email to happy existing clients' },
        { day: 'Wed', social: 'Facebook: Sports recovery promo with direct link', outreach: 'LinkedIn: Corporate wellness angle post' },
        { day: 'Fri', social: 'Instagram Story: "Limited slots this week" urgency CTA', outreach: 'Email: Last-chance follow-up to non-responders' },
      ]
    }
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 md:p-6 shadow-sm">
      {weeks.map((week, i) => (
        <div key={i} className={i !== 0 ? 'mt-6 md:mt-8 pt-6 md:pt-8 border-t border-slate-100' : ''}>
          <h3 className="text-[10px] md:text-[11px] font-bold tracking-widest uppercase text-slate-400 mb-3 md:mb-4">{week.title}</h3>
          <div className="grid gap-3 md:gap-4">
            {week.days.map((d, j) => (
              <div key={j} className="grid grid-cols-1 md:grid-cols-[60px_1fr_1fr] gap-2 md:gap-4 items-start">
                <div className="text-[11px] md:text-xs font-bold text-slate-400 pt-0 md:pt-2">{d.day}</div>
                <div className="bg-brand-green-pale border border-brand-green-light rounded-xl p-3 md:p-4 text-[11px] md:text-[13px] leading-snug">
                  <div className="text-[8px] md:text-[10px] font-bold text-brand-green uppercase tracking-wider mb-1 md:mb-1.5">Social</div>
                  {d.social}
                </div>
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 md:p-4 text-[11px] md:text-[13px] leading-snug">
                  <div className="text-[8px] md:text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 md:mb-1.5">Outreach</div>
                  {d.outreach}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

const Strategy = () => {
  const diagnosis = [
    { title: 'Website Status', status: 'Modern & Professional', detail: 'The website uses a modern React/Vite stack, making it fast and responsive. SEO metadata is well-configured for North-West London.' },
    { title: 'Core Services', status: 'Clearly Defined', detail: 'TUS, TENS, NMES, and IFT are the pillars. The Level 5 certification adds significant clinical authority.' },
    { title: 'Opportunity', status: 'Educational Gap', detail: 'Most people don\'t know the difference between TENS and IFT. Content that "demystifies" the tech will drive more consultations.' },
    { title: 'Local Strategy', status: 'NW London Focus', detail: 'Targeting specific boroughs (Harrow, Wembley, Stanmore) in social posts will lower CPC and increase local trust.' },
  ];

  const points = [
    { num: '01', title: 'Audience-First Content', desc: 'Don\'t post generic health tips. Tailor every post to either Sports, Chronic Pain, or Wellness. Use the audience filter in this kit to find the right message for each group.' },
    { num: '02', title: 'Instagram Reels for Discovery', desc: 'Reels are your best way to reach people who don\'t follow you yet. Use the scripts in the "Reels & Stories" tab. Always geo-tag North-West London.' },
    { num: '03', title: 'Facebook Community Groups', desc: 'Join groups like "NW London Community", "Harrow/Brent Residents", etc. Don\'t just spam; introduce yourself as a local specialist who can help.' },
    { num: '04', title: 'The Referral Funnel', desc: 'GPs and Physios are your best partners. Use the LinkedIn and Email templates to reach out. Offer to meet for a 10-min coffee to explain how you complement their work.' },
    { num: '05', title: 'The "Free Consult" Hook', desc: 'Every piece of content should end with a call to book a free 15-minute phone consultation. It lowers the barrier to entry significantly.' },
    { num: '06', title: 'Package-Based Care', desc: 'Promote multi-session packages. It ensures better patient outcomes and predictable revenue. One session is a start; a course is a transformation.' },
  ];

  return (
    <div className="space-y-6">
      {/* Website Diagnosis Section */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 md:p-6 shadow-sm overflow-hidden relative">
        <div className="absolute top-0 right-0 p-4 opacity-10 hidden sm:block">
          <Globe size={80} />
        </div>
        <h3 className="text-sm font-bold text-brand-green-dark mb-4 flex items-center gap-2">
          <Globe size={16} className="text-brand-green" />
          Website Diagnosis: relieveuk.com
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {diagnosis.map((d, i) => (
            <div key={i} className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-brand-green" />
                <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-wider text-slate-400">{d.title}</span>
              </div>
              <div className="text-xs font-bold text-slate-700">{d.status}</div>
              <p className="text-[10px] md:text-[11px] text-slate-500 leading-relaxed">{d.detail}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-brand-gold-light border border-[#e8d08a] rounded-2xl p-4 md:p-6 text-xs md:text-sm text-[#7a5a08] leading-relaxed">
        <div className="flex items-center gap-2 mb-2">
          <TrendingUp size={16} className="text-brand-gold md:w-[18px] md:h-[18px]" />
          <strong className="text-brand-gold">Your #1 objective:</strong>
        </div>
        Get people to book a free 15-minute phone consultation. This is your funnel entry point. Every post, email, and caption should drive to relieveuk.com/contact or a DM. Lower the barrier — free consultation first, paid session second.
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {points.map((p, i) => (
          <div key={i} className="bg-white border border-slate-200 rounded-2xl p-5 md:p-6 shadow-sm flex flex-col">
            <div className="font-serif text-3xl md:text-4xl text-brand-green-light leading-none mb-3 md:mb-4">{p.num}</div>
            <h4 className="text-sm md:text-base font-bold text-brand-green-dark mb-2">{p.title}</h4>
            <p className="text-xs md:text-sm text-slate-500 leading-relaxed flex-grow">{p.desc}</p>
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-5 md:p-6 shadow-sm">
        <h4 className="text-sm md:text-base font-bold text-brand-green-dark mb-4 flex items-center gap-2">
          <Lightbulb size={16} className="text-brand-gold md:w-[18px] md:h-[18px]" />
          Quick-win actions (this week)
        </h4>
        <div className="space-y-3 md:space-y-4">
          {[
            'Post the Sports injury recovery hook on Instagram today with location tag: North-West London',
            'Share the Chronic pain community post in 3 North-West London Facebook groups',
            'Set up or claim your free Google Business Profile at business.google.com',
            'Send the GP/Physio referral partner email to 5 local practices near your clinic',
            'Film a 30-second Reel introducing yourself and the 4 treatments. Post it.',
            'Email 5 lapsed clients using the re-engagement email template'
          ].map((action, i) => (
            <div key={i} className="flex gap-3 items-start text-xs md:text-sm text-slate-600">
              <span className="font-bold text-brand-green min-w-[20px] md:min-w-[24px]">{i + 1}.</span>
              <span className="leading-relaxed">{action}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// --- Main App ---

const App = () => {
  const [activeTab, setActiveTab] = useState<Tab>('instagram');
  const [activeAudience, setActiveAudience] = useState<Audience>('all');
  const [customContent, setCustomContent] = useState<ContentItem[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [hasKey, setHasKey] = useState(false);
  
  // Firebase State
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [firebaseContent, setFirebaseContent] = useState<ContentItem[]>([]);

  // AI Generation Settings
  const [keywords, setKeywords] = useState('');
  const [negativeKeywords, setNegativeKeywords] = useState('');
  const [tone, setTone] = useState('Professional');
  const [contentLength, setContentLength] = useState('Medium');
  const [seed, setSeed] = useState(0);
  const [showAiSettings, setShowAiSettings] = useState(false);

  // PWA State
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    const handleAppInstalled = () => {
      setIsInstallable(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstallable(false);
    }
    setDeferredPrompt(null);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setFirebaseContent([]);
      return;
    }

    const q = query(
      collection(db, 'content'),
      where('uid', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id,
        isGenerated: true,
        badge: { text: 'AI Generated', type: 'magic' } as any
      } as ContentItem));
      setFirebaseContent(items);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'content');
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    const checkKey = async () => {
      if (window.aistudio?.hasSelectedApiKey) {
        const has = await window.aistudio.hasSelectedApiKey();
        setHasKey(has);
      }
    };
    checkKey();
  }, []);

  const handleOpenKey = async () => {
    if (window.aistudio?.openSelectKey) {
      await window.aistudio.openSelectKey();
      setHasKey(true);
    }
  };

  const generateContent = async (isRegenerate = false) => {
    if (!user) return;
    setIsGenerating(true);
    setGenerationError(null);
    
    // If regenerating, increment seed to get a variation
    const currentSeed = isRegenerate ? seed + 1 : seed;
    if (isRegenerate) setSeed(currentSeed);

    try {
      const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("API Key is missing. Please select your API key first.");
      }

      const ai = new GoogleGenAI({ apiKey });
      const prompt = `Generate a new marketing ${activeTab} content for 'Relieve', a private electrotherapy practice in North-West London. 
        Target audience: ${activeAudience === 'all' ? 'General' : activeAudience}.
        Focus on: ${activeTab === 'emails' ? 'Email outreach' : activeTab === 'reels' ? 'Reel scripts' : 'Social media post'}.
        Tone of voice: ${tone}.
        Desired length: ${contentLength}.
        Keywords to include: ${keywords || 'None specified'}.
        Negative keywords (EXCLUDE these topics/words): ${negativeKeywords || 'None specified'}.
        Variation seed: ${currentSeed}.
        ${isRegenerate ? 'IMPORTANT: Provide a different variation than previous generations.' : ''}
        Include a catchy title, a description, a body, and hashtags if relevant.
        CRITICAL: Ensure all text has perfect spelling, correct wording, and flawless grammar.
        Return as JSON with fields: title, description, body, hashtags, subject (if email).`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          seed: currentSeed,
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              body: { type: Type.STRING },
              hashtags: { type: Type.STRING },
              subject: { type: Type.STRING },
            },
            required: ["title", "description", "body"]
          }
        }
      });

      if (!response.text) {
        throw new Error("The AI returned an empty response. Please try again.");
      }

      const data = JSON.parse(response.text);
      
      const contentData = {
        title: data.title,
        description: data.description,
        body: data.body,
        hashtags: data.hashtags || '',
        subject: data.subject || '',
        audience: activeAudience,
        tab: activeTab,
        uid: user.uid,
        createdAt: serverTimestamp()
      };

      await addDoc(collection(db, 'content'), contentData);
    } catch (err: any) {
      console.error("Generation Error:", err);
      setGenerationError(err.message || "Failed to generate content. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const tabs: { id: Tab; label: string; icon: any }[] = [
    { id: 'instagram', label: 'Instagram', icon: Instagram },
    { id: 'facebook', label: 'Facebook', icon: Facebook },
    { id: 'linkedin', label: 'LinkedIn', icon: Linkedin },
    { id: 'reels', label: 'Reels & Stories', icon: Video },
    { id: 'emails', label: 'Email Campaigns', icon: Mail },
    { id: 'calendar', label: 'Content Calendar', icon: CalendarIcon },
    { id: 'strategy', label: 'Strategy Guide', icon: Lightbulb },
  ];

  const audiences: { id: Audience; label: string; icon: any }[] = [
    { id: 'all', label: 'All Audiences', icon: Users },
    { id: 'sport', label: 'Sports & Fitness', icon: TrendingUp },
    { id: 'pain', label: 'Chronic Pain', icon: MapPin },
    { id: 'well', label: 'General Wellness', icon: Globe },
  ];

  const getFilteredContent = () => {
    let content: ContentItem[] = [];
    
    switch (activeTab) {
      case 'instagram': content = [...firebaseContent.filter(c => c.tab === 'instagram'), ...INSTAGRAM_POSTS]; break;
      case 'facebook': content = [...firebaseContent.filter(c => c.tab === 'facebook'), ...FACEBOOK_POSTS]; break;
      case 'linkedin': content = [...firebaseContent.filter(c => c.tab === 'linkedin'), ...LINKEDIN_POSTS]; break;
      case 'reels': content = [...firebaseContent.filter(c => c.tab === 'reels'), ...REELS_STORIES]; break;
      case 'emails': content = [...firebaseContent.filter(c => c.tab === 'emails'), ...EMAILS]; break;
      default: return [];
    }

    if (activeAudience === 'all') return content;
    return content.filter(item => item.audience === activeAudience || item.audience === 'all');
  };

  const filteredContent = getFilteredContent();

  if (!isAuthReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-green-pale">
        <Loader2 className="animate-spin text-brand-green" size={48} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-brand-green-pale p-4 md:p-6">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-6 sm:p-8 md:p-10 text-center">
          <div className="mb-4 md:mb-6 flex justify-center">
            <div className="w-20 h-20 md:w-24 md:h-24 bg-brand-green-pale rounded-full flex items-center justify-center overflow-hidden border-4 border-white shadow-inner">
              <img 
                src="https://relieveuk.com/assets/logo-full-CeKZ0_Wr.png" 
                alt="Relieve Logo" 
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://picsum.photos/seed/relieve/200/200';
                }}
              />
            </div>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl tracking-tight mb-2 text-brand-green-dark">
            Relieve<span className="text-brand-green-mid">.</span>
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm mb-6 md:mb-8">Marketing Kit & Content Generator</p>
          
          <div className="bg-brand-green-pale rounded-2xl p-4 sm:p-6 mb-6 md:mb-8 text-left">
            <h3 className="font-bold text-brand-green-dark mb-2 flex items-center gap-2 text-sm sm:text-base">
              <Sparkles size={16} /> Welcome back
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-600 leading-relaxed">
              Sign in to access your saved marketing campaigns, generate new content, and manage your clinic's digital presence.
            </p>
          </div>

          <button 
            onClick={signIn}
            className="w-full bg-brand-green-dark text-white py-3 sm:py-4 rounded-2xl font-bold hover:bg-brand-green transition-all shadow-lg flex items-center justify-center gap-2 sm:gap-3 text-sm sm:text-base"
          >
            <Users size={18} className="sm:w-5 sm:h-5" />
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col">
        {/* Header */}
        <header className="bg-brand-green-dark text-white pt-16 pb-12 md:pt-24 md:pb-20 px-4 md:px-6 text-center relative overflow-hidden">
          <div className="absolute top-4 left-4 md:left-6 z-20">
            {isInstallable && (
              <button 
                onClick={handleInstallClick}
                className="bg-white/10 backdrop-blur-sm border border-white/20 text-[9px] md:text-[10px] font-bold uppercase tracking-widest text-white px-2.5 md:px-3 py-1.5 rounded-full hover:bg-white/20 transition-all flex items-center gap-1.5 md:gap-2 shadow-lg"
              >
                <Download size={10} /> <span className="hidden sm:inline">Install App</span>
              </button>
            )}
          </div>
          <div className="absolute top-4 right-4 md:right-6 z-20">
            <button 
              onClick={signOut}
              className="text-[9px] md:text-[10px] font-bold uppercase tracking-widest text-white/50 hover:text-white transition-colors flex items-center gap-1.5 md:gap-2"
            >
              <span className="hidden sm:inline">Sign Out</span> <ExternalLink size={10} />
            </button>
          </div>
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
             style={{ backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 40px, white 40px, white 80px)' }} />
        
        <div className="relative z-10 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="mb-4 md:mb-6 flex justify-center">
              <div className="w-24 h-24 md:w-32 md:h-32 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center overflow-hidden border-2 border-white/20 shadow-xl">
                <img 
                  src="https://relieveuk.com/assets/logo-full-CeKZ0_Wr.png" 
                  alt="Relieve Logo" 
                  className="w-full h-full object-contain p-2"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://picsum.photos/seed/relieve-logo/200/200';
                  }}
                />
              </div>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-6xl tracking-tight mb-1 md:mb-2">
              Relieve<span className="text-brand-green-mid">.</span>
            </h1>
            <p className="text-[8px] sm:text-[9px] md:text-[10px] uppercase tracking-[0.15em] md:tracking-[0.2em] text-white/50 font-bold mb-1">
              Feel Better · Move Better · Live Better
            </p>
            <p className="text-[8px] sm:text-[9px] md:text-[10px] uppercase tracking-[0.15em] md:tracking-[0.2em] text-white/50 font-bold mb-3 md:mb-4">
              Tailored Marketing Kit · relieveuk.com
            </p>
            <p className="text-xs md:text-base text-white/70 font-light max-w-lg mx-auto mb-6 md:mb-8 leading-relaxed px-4">
              Your complete client-attraction playbook — tailored for Sports, Chronic Pain, and Wellness audiences in North-West London.
            </p>
          </motion.div>
          
          <div className="flex flex-wrap justify-center gap-x-4 md:gap-x-8 gap-y-2 mt-4 md:mt-0">
            <a href="mailto:contact@relieveuk.com" className="flex items-center gap-1.5 md:gap-2 text-[10px] md:text-[11px] text-brand-green-mid hover:text-white transition-colors">
              <Mail size={12} /> contact@relieveuk.com
            </a>
            <a href="tel:+447392060569" className="flex items-center gap-1.5 md:gap-2 text-[10px] md:text-[11px] text-brand-green-mid hover:text-white transition-colors">
              <Phone size={12} /> 07392 060 569
            </a>
            <a href="https://relieveuk.com" target="_blank" className="flex items-center gap-1.5 md:gap-2 text-[10px] md:text-[11px] text-brand-green-mid hover:text-white transition-colors">
              <Globe size={12} /> relieveuk.com
            </a>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm overflow-x-auto no-scrollbar">
        <div className="max-w-6xl mx-auto px-2 md:px-4">
          <div className="flex items-center justify-start md:justify-center gap-0 md:gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 md:px-5 py-4 text-[10px] md:text-[11px] font-bold uppercase tracking-wider transition-all relative whitespace-nowrap
                  ${activeTab === tab.id ? 'text-brand-green' : 'text-slate-400 hover:text-brand-green'}`}
              >
                <tab.icon size={14} />
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div 
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-green"
                  />
                )}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow max-w-5xl mx-auto w-full px-4 md:px-6 py-6 md:py-10">
        {/* Magic Key Banner */}
        {!hasKey && ['instagram', 'facebook', 'linkedin', 'reels', 'emails'].includes(activeTab) && (
          <div className="mb-8 bg-indigo-600 rounded-2xl p-5 md:p-6 text-white shadow-lg flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4 text-center md:text-left flex-col md:flex-row">
              <div className="bg-white/20 p-3 rounded-xl">
                <Sparkles size={24} className="text-white" />
              </div>
              <div>
                <h3 className="font-bold text-base md:text-lg">Unlock Magic Image & Video Generation</h3>
                <p className="text-white/80 text-xs md:text-sm">To generate professional marketing images and videos, please select your Gemini API key.</p>
              </div>
            </div>
            <button 
              onClick={handleOpenKey}
              className="w-full md:w-auto bg-white text-indigo-600 px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-indigo-50 transition-colors whitespace-nowrap"
            >
              Select API Key
            </button>
          </div>
        )}

        {/* Audience Filter */}
        {['instagram', 'facebook', 'linkedin', 'reels', 'emails'].includes(activeTab) && (
          <div className="mb-6 md:mb-10 space-y-4 md:space-y-6">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 md:gap-6">
              <div className="w-full lg:w-auto overflow-x-auto no-scrollbar pb-2 lg:pb-0 -mx-4 px-4 md:mx-0 md:px-0">
                <div className="flex items-center gap-2 md:gap-3 min-w-max">
                  <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-widest text-slate-400 mr-1 md:mr-2">Filter:</span>
                  {audiences.map((aud) => (
                    <button
                      key={aud.id}
                      onClick={() => setActiveAudience(aud.id)}
                      className={`flex items-center gap-1.5 md:gap-2 px-3 md:px-5 py-2 md:py-2.5 rounded-full text-[9px] md:text-[11px] font-bold uppercase tracking-wider transition-all border
                        ${activeAudience === aud.id 
                          ? 'bg-brand-green text-white border-brand-green shadow-md' 
                          : 'bg-white text-slate-500 border-slate-200 hover:border-brand-green hover:text-brand-green'}`}
                    >
                      <aud.icon size={12} className="md:w-[14px] md:h-[14px]" />
                      {aud.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 md:gap-3 w-full lg:w-auto justify-between lg:justify-center">
                <div className="flex gap-2">
                  <button
                    onClick={() => generateContent(true)}
                    disabled={isGenerating}
                    className={`p-2.5 md:p-3 rounded-xl border transition-all ${isGenerating ? 'bg-slate-50 text-slate-300' : 'bg-white border-slate-200 text-slate-400 hover:border-brand-green hover:text-brand-green'}`}
                    title="Regenerate with variation"
                  >
                    <RefreshCw size={16} className={`md:w-[18px] md:h-[18px] ${isGenerating ? 'animate-spin' : ''}`} />
                  </button>
                  <button
                    onClick={() => setShowAiSettings(!showAiSettings)}
                    className={`p-2.5 md:p-3 rounded-xl border transition-all ${showAiSettings ? 'bg-brand-green-pale border-brand-green text-brand-green' : 'bg-white border-slate-200 text-slate-400 hover:border-brand-green hover:text-brand-green'}`}
                    title="AI Generation Settings"
                  >
                    <Settings size={16} className="md:w-[18px] md:h-[18px]" />
                  </button>
                </div>
                <button
                  onClick={() => generateContent(false)}
                  disabled={isGenerating}
                  className="flex-grow lg:flex-grow-0 flex items-center justify-center gap-2 px-4 md:px-6 py-2.5 md:py-3 bg-brand-green-dark text-white rounded-xl font-bold text-[10px] md:text-xs uppercase tracking-widest hover:bg-brand-green transition-all shadow-lg disabled:opacity-50"
                >
                  {isGenerating ? <Loader2 size={14} className="animate-spin md:w-[16px] md:h-[16px]" /> : <Wand2 size={14} className="md:w-[16px] md:h-[16px]" />}
                  {isGenerating ? 'Generating...' : `New ${activeTab}`}
                </button>
              </div>
            </div>

            <AnimatePresence>
              {showAiSettings && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 md:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                    <div className="space-y-2">
                      <label className="text-[9px] md:text-[10px] font-bold uppercase tracking-widest text-slate-400 block">Keywords</label>
                      <input 
                        type="text" 
                        value={keywords}
                        onChange={(e) => setKeywords(e.target.value)}
                        placeholder="e.g. recovery, NW London"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 md:px-4 py-2 text-xs md:text-sm focus:outline-none focus:border-brand-green transition-colors"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[9px] md:text-[10px] font-bold uppercase tracking-widest text-slate-400 block text-red-400">Exclude (Negative)</label>
                      <input 
                        type="text" 
                        value={negativeKeywords}
                        onChange={(e) => setNegativeKeywords(e.target.value)}
                        placeholder="e.g. discount, cheap, home"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 md:px-4 py-2 text-xs md:text-sm focus:outline-none focus:border-red-400 transition-colors"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[9px] md:text-[10px] font-bold uppercase tracking-widest text-slate-400 block">Tone of Voice</label>
                      <select 
                        value={tone}
                        onChange={(e) => setTone(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 md:px-4 py-2 text-xs md:text-sm focus:outline-none focus:border-brand-green transition-colors appearance-none"
                      >
                        {['Professional', 'Empathetic', 'Energetic', 'Educational', 'Direct', 'Storytelling'].map(t => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[9px] md:text-[10px] font-bold uppercase tracking-widest text-slate-400 block">Content Length</label>
                      <div className="flex bg-white border border-slate-200 rounded-xl p-1">
                        {['Short', 'Medium', 'Long'].map(l => (
                          <button
                            key={l}
                            onClick={() => setContentLength(l)}
                            className={`flex-1 py-1.5 text-[9px] md:text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all
                              ${contentLength === l ? 'bg-brand-green text-white' : 'text-slate-400 hover:text-brand-green'}`}
                          >
                            {l}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {generationError && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm flex items-center gap-3">
            <AlertCircle size={18} />
            {generationError}
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab + activeAudience}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'calendar' ? (
              <Calendar />
            ) : activeTab === 'strategy' ? (
              <Strategy />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 lg:gap-8">
                {filteredContent.length > 0 ? (
                  filteredContent.map((item) => (
                    <ContentCard key={item.id} item={item} />
                  ))
                ) : (
                  <div className="col-span-full py-16 md:py-24 text-center px-4">
                    <div className="bg-slate-100 w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center mx-auto mb-4 md:mb-6">
                      <Users className="text-slate-300" size={24} />
                    </div>
                    <h3 className="text-slate-500 font-bold text-base md:text-lg">No content found for this audience.</h3>
                    <p className="text-slate-400 text-xs md:text-sm mt-2">Try selecting "All Audiences" or a different category.</p>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-12 px-6 text-center">
        <div className="max-w-4xl mx-auto">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-4">
            Relieve by Yesh Jitesh · North-West London
          </p>
          <div className="flex justify-center gap-6 mb-8">
            <Instagram size={18} className="text-slate-300 hover:text-brand-green transition-colors cursor-pointer" />
            <Facebook size={18} className="text-slate-300 hover:text-brand-green transition-colors cursor-pointer" />
            <Linkedin size={18} className="text-slate-300 hover:text-brand-green transition-colors cursor-pointer" />
          </div>
          <p className="text-[10px] text-slate-400 font-medium">
            Marketing Kit · relieveuk.com · 07392 060 569<br />
            Generated for Relieve UK · 2026
          </p>
          {isInstallable && (
            <button 
              onClick={handleInstallClick}
              className="mt-6 text-[10px] font-bold text-brand-green uppercase tracking-widest hover:underline flex items-center gap-2 mx-auto"
            >
              <Download size={12} /> Install Marketing App
            </button>
          )}
        </div>
      </footer>
    </div>
    </ErrorBoundary>
  );
};

export default App;
