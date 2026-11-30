#!/usr/bin/env python3
"""
Apply SEO, Open Graph & WhatsApp Unfurling updates to index.html and public/index.html
Featuring Bhuvan's authentic yoga pose as og_share.jpg?v=4
"""

import json
import re
import os

OG_IMAGE_URL = "https://www.bhuvanmapswellness.com/images/og_share.jpg?v=4"

schema_graph = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "WebSite",
            "@id": "https://www.bhuvanmapswellness.com/#website",
            "url": "https://www.bhuvanmapswellness.com/",
            "name": "Bhuvan Maps Wellness",
            "alternateName": [
                "Yoga with Bhuvan",
                "Bhuvan Maps Yoga",
                "Bhuvan MAPS Wellness"
            ],
            "description": "Authentic Mysore classical yoga, dynamic vinyasa flow, pranayama breathwork, and deep restorative yoga nidra led by Bhuvan H L.",
            "inLanguage": "en-IN",
            "image": OG_IMAGE_URL,
            "publisher": {
                "@id": "https://www.bhuvanmapswellness.com/#studio"
            }
        },
        {
            "@type": [
                "YogaStudio",
                "HealthAndBeautyBusiness",
                "LocalBusiness"
            ],
            "@id": "https://www.bhuvanmapswellness.com/#studio",
            "name": "Bhuvan Maps Wellness",
            "alternateName": [
                "Yoga with Bhuvan",
                "Bhuvan Maps Yoga",
                "Bhuvan MAPS Wellness"
            ],
            "url": "https://www.bhuvanmapswellness.com/",
            "logo": "https://www.bhuvanmapswellness.com/images/logo_badge.png",
            "image": OG_IMAGE_URL,
            "description": "Bhuvan Maps Wellness offers authentic classical Mysore yoga classes, dynamic Vinyasa flow, breath mastery, and deep nervous system restoration with live Zoom sessions and a 24/7 LMS Video Vault.",
            "telephone": "+916364215251",
            "email": "bhuvanyoga@bhuvanmapswellness.com",
            "priceRange": "₹1,499 - ₹5,999",
            "currenciesAccepted": "INR, USD",
            "paymentAccepted": "UPI, Google Pay, PhonePe, Paytm, Direct Canara Bank Transfer, Net Banking",
            "address": {
                "@type": "PostalAddress",
                "streetAddress": "Mysuru",
                "addressLocality": "Mysuru",
                "addressRegion": "Karnataka",
                "postalCode": "570001",
                "addressCountry": "IN"
            },
            "geo": {
                "@type": "GeoCoordinates",
                "latitude": 12.2958,
                "longitude": 76.6394
            },
            "openingHoursSpecification": [
                {
                    "@type": "OpeningHoursSpecification",
                    "dayOfWeek": [
                        "Monday",
                        "Tuesday",
                        "Wednesday",
                        "Thursday",
                        "Friday"
                    ],
                    "opens": "05:45",
                    "closes": "06:45"
                }
            ],
            "founder": {
                "@id": "https://www.bhuvanmapswellness.com/#bhuvan"
            },
            "sameAs": [
                "https://www.instagram.com/bhuvan_maps_wellness"
            ]
        },
        {
            "@type": "Person",
            "@id": "https://www.bhuvanmapswellness.com/#bhuvan",
            "name": "Bhuvan H L",
            "alternateName": "Bhuvan HL",
            "jobTitle": "Certified Yoga Instructor & Founder",
            "description": "Certified 500-hour YTTC yoga instructor from Yoga with Srinatha Mysuru with over 8 years in fitness, strength conditioning, and yogic science.",
            "image": OG_IMAGE_URL,
            "telephone": "+916364215251",
            "email": "bhuvanyoga@bhuvanmapswellness.com",
            "worksFor": {
                "@id": "https://www.bhuvanmapswellness.com/#studio"
            },
            "alumniOf": {
                "@type": "EducationalOrganization",
                "name": "Yoga with Srinatha Mysuru",
                "address": {
                    "@type": "PostalAddress",
                    "addressLocality": "Mysuru",
                    "addressRegion": "Karnataka",
                    "addressCountry": "IN"
                }
            },
            "hasCredential": {
                "@type": "EducationalOccupationalCredential",
                "name": "500-hour Yoga Teacher Training Certificate (YTTC)",
                "credentialCategory": "certificate",
                "recognizedBy": {
                    "@type": "Organization",
                    "name": "Yoga with Srinatha Mysuru"
                }
            },
            "knowsAbout": [
                "Hatha Yoga",
                "Ashtanga Yoga",
                "Pranayama",
                "Yoga Nidra",
                "Yogic Dinacharya",
                "Sports Fitness",
                "Mysore Yoga Tradition",
                "Posture Correction"
            ],
            "sameAs": [
                "https://www.instagram.com/bhuvan_maps_wellness"
            ]
        },
        {
            "@type": [
                "Course",
                "EducationalOccupationalProgram"
            ],
            "@id": "https://www.bhuvanmapswellness.com/#morning-course",
            "name": "Daily Morning Zoom Live Yoga Batch",
            "alternateName": "Bhuvan Maps Wellness Morning Yoga Program",
            "description": "Live interactive online morning yoga on Zoom from 5:45 AM to 6:45 AM IST, 5 days a week (Monday to Friday). Comprehensive program covering authentic Mysore Asana, Pranayama, posture alignment cues, and restorative Yoga Nidra.",
            "courseMode": "online",
            "timeToComplete": "P1M",
            "provider": {
                "@id": "https://www.bhuvanmapswellness.com/#studio"
            },
            "instructor": {
                "@id": "https://www.bhuvanmapswellness.com/#bhuvan"
            },
            "offers": [
                {
                    "@type": "Offer",
                    "name": "1-Month Yoga Membership",
                    "price": "2000",
                    "priceCurrency": "INR",
                    "category": "Monthly Subscription",
                    "availability": "https://schema.org/InStock",
                    "validFrom": "2026-01-01",
                    "url": "https://www.bhuvanmapswellness.com/#pricing"
                },
                {
                    "@type": "Offer",
                    "name": "3-Month Transformational Yoga Membership",
                    "price": "5000",
                    "priceCurrency": "INR",
                    "category": "Quarterly Subscription",
                    "availability": "https://schema.org/InStock",
                    "validFrom": "2026-01-01",
                    "url": "https://www.bhuvanmapswellness.com/#pricing"
                }
            ]
        },
        {
            "@type": "VideoObject",
            "@id": "https://www.bhuvanmapswellness.com/#video-vid_01",
            "name": "Morning Sun Salutation & Mysore Breath Awakening",
            "description": "Full morning awakening sequence focusing on breath synchronization, spine mobility, and classical Mysore Surya Namaskar variations.",
            "thumbnailUrl": "https://www.bhuvanmapswellness.com/images/lms_vid_01.jpg",
            "uploadDate": "2026-08-01T06:00:00+05:30",
            "duration": "PT45M",
            "embedUrl": "https://www.youtube.com/embed/v7AYKMP6rOE",
            "contentUrl": "https://www.youtube.com/watch?v=v7AYKMP6rOE",
            "inLanguage": "en-IN",
            "publisher": {
                "@id": "https://www.bhuvanmapswellness.com/#studio"
            },
            "author": {
                "@id": "https://www.bhuvanmapswellness.com/#bhuvan"
            }
        },
        {
            "@type": "VideoObject",
            "@id": "https://www.bhuvanmapswellness.com/#video-vid_02",
            "name": "Deep Hatha Hip Opening & Posture Alignment",
            "description": "Comprehensive release for tight hips, lower back compression, and pelvic balance as practiced in Mysore tradition.",
            "thumbnailUrl": "https://www.bhuvanmapswellness.com/images/lms_vid_02.jpg",
            "uploadDate": "2026-08-05T06:00:00+05:30",
            "duration": "PT55M",
            "embedUrl": "https://www.youtube.com/embed/sTANio_2E0Q",
            "contentUrl": "https://www.youtube.com/watch?v=sTANio_2E0Q",
            "inLanguage": "en-IN",
            "publisher": {
                "@id": "https://www.bhuvanmapswellness.com/#studio"
            },
            "author": {
                "@id": "https://www.bhuvanmapswellness.com/#bhuvan"
            }
        },
        {
            "@type": "VideoObject",
            "@id": "https://www.bhuvanmapswellness.com/#video-vid_03",
            "name": "Pranayama Masterclass: Anulom Vilom & Bhastrika",
            "description": "Master classical yogic breathing techniques to balance the ida and pingala nadis, soothing overthinking and stress.",
            "thumbnailUrl": "https://www.bhuvanmapswellness.com/images/lms_vid_03.jpg",
            "uploadDate": "2026-08-10T06:00:00+05:30",
            "duration": "PT35M",
            "embedUrl": "https://www.youtube.com/embed/bLpCHrgS7fU",
            "contentUrl": "https://www.youtube.com/watch?v=bLpCHrgS7fU",
            "inLanguage": "en-IN",
            "publisher": {
                "@id": "https://www.bhuvanmapswellness.com/#studio"
            },
            "author": {
                "@id": "https://www.bhuvanmapswellness.com/#bhuvan"
            }
        },
        {
            "@type": "VideoObject",
            "@id": "https://www.bhuvanmapswellness.com/#video-vid_04",
            "name": "Yoga Nidra: Deep Healing Sleep & Nervous System Reset",
            "description": "Guided conscious yogic sleep to deeply restore cellular fatigue, reset chronic stress, and heal insomnia.",
            "thumbnailUrl": "https://www.bhuvanmapswellness.com/images/lms_vid_04.jpg",
            "uploadDate": "2026-08-15T06:00:00+05:30",
            "duration": "PT40M",
            "embedUrl": "https://www.youtube.com/embed/6iP_M9r7X-E",
            "contentUrl": "https://www.youtube.com/watch?v=6iP_M9r7X-E",
            "inLanguage": "en-IN",
            "publisher": {
                "@id": "https://www.bhuvanmapswellness.com/#studio"
            },
            "author": {
                "@id": "https://www.bhuvanmapswellness.com/#bhuvan"
            }
        },
        {
            "@type": "VideoObject",
            "@id": "https://www.bhuvanmapswellness.com/#video-vid_05",
            "name": "Yogic Routine & Dinacharya for Peak Vitality",
            "description": "Daily habits, water intake protocol, and mind-body alignment for holistic strength and clean glowing skin.",
            "thumbnailUrl": "https://www.bhuvanmapswellness.com/images/lms_vid_05.jpg",
            "uploadDate": "2026-08-20T06:00:00+05:30",
            "duration": "PT30M",
            "embedUrl": "https://www.youtube.com/embed/dQw4w9WgXcQ",
            "contentUrl": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            "inLanguage": "en-IN",
            "publisher": {
                "@id": "https://www.bhuvanmapswellness.com/#studio"
            },
            "author": {
                "@id": "https://www.bhuvanmapswellness.com/#bhuvan"
            }
        },
        {
            "@type": "FAQPage",
            "@id": "https://www.bhuvanmapswellness.com/#faq",
            "mainEntity": [
                {
                    "@type": "Question",
                    "name": "What is Bhuvan Maps Wellness?",
                    "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Bhuvan Maps Wellness is an authentic Mysore yoga academy founded by Bhuvan H L (500hr YTTC Mysuru) providing live interactive morning classes on Zoom, classical Hatha yoga, Pranayama breathwork, guided Yoga Nidra, and an exclusive 24/7 LMS Video Vault."
                    }
                },
                {
                    "@type": "Question",
                    "name": "What are the timings for Bhuvan Maps Wellness live morning classes?",
                    "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Live interactive morning classes are conducted Monday through Friday from 5:45 AM to 6:45 AM IST on Zoom, complete with live posture correction and personalized alignment guidance."
                    }
                },
                {
                    "@type": "Question",
                    "name": "What if I miss a live Zoom yoga session?",
                    "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Every registered subscriber receives access to the protected Bhuvan Maps Wellness LMS Video Vault where full batch recordings, Pranayama tutorials, and Yoga Nidra sessions are viewable 24/7."
                    }
                },
                {
                    "@type": "Question",
                    "name": "Who is the yoga instructor at Bhuvan Maps Wellness?",
                    "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Classes are directly led by Bhuvan H L, a certified 500-hour YTTC yoga instructor trained in Mysore under Yoga with Srinatha Mysuru, bringing over 8 years of fitness, posture therapy, and athletic conditioning expertise."
                    }
                },
                {
                    "@type": "Question",
                    "name": "How much do yoga classes cost at Bhuvan Maps Wellness?",
                    "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Plans start at ₹2,000/month for the 1-Month Live Zoom Membership (down from ₹4,000 with current 50% discount) and ₹5,000 for the 3-Month Transformational Membership (₹1,667/mo), which includes full LMS Vault access."
                    }
                },
                {
                    "@type": "Question",
                    "name": "How do I make payments via YouPI-PG?",
                    "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Bhuvan Maps Wellness features the custom YouPI-PG gateway offering seamless, zero-fee direct UPI payment via Google Pay, PhonePe, Paytm, or BHIM directly into Bhuvan H L's verified Canara Bank account (bhuvanhl2000-2@okhdfcbank)."
                    }
                },
                {
                    "@type": "Question",
                    "name": "Can complete beginners join Bhuvan Maps Wellness?",
                    "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Yes, Bhuvan H L designs each live session with progressive adaptations, gentle warm-ups, step-by-step alignment cues, and posture options suitable for all ages and beginner to intermediate levels."
                    }
                }
            ]
        },
        {
            "@type": "BreadcrumbList",
            "@id": "https://www.bhuvanmapswellness.com/#breadcrumbs",
            "itemListElement": [
                {
                    "@type": "ListItem",
                    "position": 1,
                    "name": "Home",
                    "item": "https://www.bhuvanmapswellness.com/"
                },
                {
                    "@type": "ListItem",
                    "position": 2,
                    "name": "Live Morning Classes",
                    "item": "https://www.bhuvanmapswellness.com/#classes"
                },
                {
                    "@type": "ListItem",
                    "position": 3,
                    "name": "Membership Plans",
                    "item": "https://www.bhuvanmapswellness.com/#pricing"
                },
                {
                    "@type": "ListItem",
                    "position": 4,
                    "name": "LMS Video Vault",
                    "item": "https://www.bhuvanmapswellness.com/#lms"
                },
                {
                    "@type": "ListItem",
                    "position": 5,
                    "name": "About Bhuvan H L",
                    "item": "https://www.bhuvanmapswellness.com/#about"
                }
            ]
        }
    ]
}

formatted_json = json.dumps(schema_graph, indent=2, ensure_ascii=False)

new_head_meta = f"""  <title>Bhuvan Maps Wellness | Authentic Mysore Yoga by Bhuvan H L (Mysuru)</title>
  
  <!-- Tab Icons & Favicon (Bhuvan Maps Wellness Official Emblem) -->
  <link rel="icon" type="image/png" sizes="32x32" href="images/favicon.png" />
  <link rel="icon" type="image/x-icon" href="favicon.ico" />
  <link rel="apple-touch-icon" sizes="180x180" href="images/apple-touch-icon.png" />

  <!-- Canonical & Crawl Directive -->
  <link rel="canonical" href="https://www.bhuvanmapswellness.com/" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
  <meta name="googlebot" content="index, follow, max-snippet:-1, max-image-preview:large" />
  <meta name="theme-color" content="#162E21" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="apple-mobile-web-app-title" content="Bhuvan Maps Wellness" />
  <meta name="format-detection" content="telephone=no" />

  <!-- Clean Organic SEO (Beyond SEO: Zero Jargon, High Relevancy) -->
  <meta name="description" content="Experience authentic Mysore classical yoga, breathwork, and deep restorative practice at Bhuvan Maps Wellness with Bhuvan H L — Certified 500-hour YTTC instructor from Yoga with Srinatha Mysuru. Daily live morning classes on Zoom." />
  <meta name="keywords" content="Bhuvan Maps Wellness, Yoga with Bhuvan, Bhuvan Yoga, Bhuvan Maps Yoga, Mysore Yoga, Yoga Mysore, Srinatha Mysore, Online Yoga Zoom, Pranayama, Hatha Yoga, Yoga Nidra, Morning Yoga Batch, Bhuvan H L, Mysuru Yoga Classes, Classical Yoga India" />
  <meta name="author" content="Bhuvan H L" />
  <meta name="geo.region" content="IN-KA" />
  <meta name="geo.placename" content="Mysuru" />
  <meta name="geo.position" content="12.2958;76.6394" />
  <meta name="ICBM" content="12.2958, 76.6394" />
  
  <!-- Open SEO / OpenGraph Protocol (WhatsApp, Facebook, LinkedIn, iMessage) -->
  <meta property="og:site_name" content="Bhuvan Maps Wellness" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="https://www.bhuvanmapswellness.com/" />
  <meta property="og:title" content="Bhuvan Maps Wellness | Authentic Mysore Yoga by Bhuvan H L (Mysuru)" />
  <meta property="og:description" content="Take one hour for yourself every day. Live online morning yoga on Zoom (5:45 AM - 6:45 AM IST) with Bhuvan H L (500hr YTTC Mysuru) at Bhuvan Maps Wellness." />
  <meta property="og:image" content="{OG_IMAGE_URL}" />
  <meta property="og:image:secure_url" content="{OG_IMAGE_URL}" />
  <meta property="og:image:type" content="image/jpeg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="Bhuvan Maps Wellness - Authentic Mysore Yoga with Bhuvan H L" />
  <meta property="og:locale" content="en_IN" />
  <meta property="og:locale:alternate" content="en_US" />

  <!-- Open SEO / Twitter Card Protocol -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:site" content="@bhuvanmapswellness" />
  <meta name="twitter:creator" content="@bhuvanmapswellness" />
  <meta name="twitter:title" content="Bhuvan Maps Wellness | Authentic Mysore Yoga by Bhuvan H L (Mysuru)" />
  <meta name="twitter:description" content="Live online morning yoga on Zoom (5:45 AM - 6:45 AM IST) with Bhuvan H L (500hr YTTC Mysuru) at Bhuvan Maps Wellness. 50% discount active for 2026 batches." />
  <meta name="twitter:image" content="{OG_IMAGE_URL}" />

  <!-- Beyond SEO: Multi-Entity Google JSON-LD Graph (YogaStudio, Person, Course, FAQPage, VideoObject, BreadcrumbList) -->
  <script type="application/ld+json">
{formatted_json}
  </script>"""

def update_file(filepath):
    print(f"Processing: {filepath}")
    with open(filepath, "r", encoding="utf-8") as f:
        content = f.read()

    # Search pattern for the header block between <meta name="viewport" ... /> and <link rel="icon" type="image/svg+xml" ... />
    pattern = re.compile(
        r'(<meta name="viewport" content="width=device-width, initial-scale=1\.0" />\r?\n)'
        r'.*?'
        r'(\r?\n\s+<link rel="icon" type="image/svg\+xml")',
        re.DOTALL
    )

    match = pattern.search(content)
    if not match:
        raise ValueError(f"Could not locate replacement region in {filepath}")

    updated_content = pattern.sub(rf'\g<1>{new_head_meta}\g<2>', content)
    
    with open(filepath, "w", encoding="utf-8") as f:
        f.write(updated_content)
    print(f"Successfully updated {filepath}")

if __name__ == "__main__":
    for path in ["index.html", "public/index.html"]:
        if os.path.exists(path):
            update_file(path)
        else:
            print(f"File not found: {path}")
