# SEO plan: local search and keyword ranking

Written 19 Dec 2026, before any Search Console data was available. Keyword choices come from what
you have built and from looking at who ranks today, not from search-volume numbers. Re-check them
against Search Console once it has about 4 weeks of data.

## Where things stand

- The site is new and is one page. One page can realistically rank for your name and one main topic.
- "freelance React developer Bangalore" results are marketplaces: Toptal, Upwork, Arc, Twine,
  Truelancer, Flexiple. A new personal site will not beat them on that phrase soon.
- "ERP / CRM / insurance + React" results are thin and mixed. This is where you have real proof
  (Codenzic, Brand Mantra, Bareeq, Al Rajhi Takaful) and little direct competition.

**Strategy:** own your name first, win the specialist phrases next, and use marketplace and
directory profiles to be found for the crowded ones.

## Keyword map

| Priority | Phrase | Page to rank | Difficulty |
|---|---|---|---|
| 1 | Nived Ram, Nived Ram developer | Home | Low |
| 2 | ERP frontend developer, React ERP developer | `/work/erp-suite` (new) | Low to medium |
| 2 | insurance web app developer, takaful app developer | `/work/takaful-insurance` (new) | Low |
| 2 | preschool management CRM developer | `/work/preschool-crm` (new) | Low |
| 2 | lead management system developer UAE | `/work/lead-management` (new) | Low to medium |
| 3 | freelance React developer Bangalore / Bengaluru | `/freelance-react-developer` (new) | High |
| 3 | hire Next.js developer Bangalore | same page | High |

Use one page per topic. Do not make near-identical pages for each city: Google treats those as
doorway pages and they can hurt the whole site.

## Step 1: pages to build (biggest gain)

Four case studies and one services page. Each needs 500+ words that only you can write:

1. The problem, in the client's words
2. What you were responsible for
3. Two or three hard decisions, and why (multi-unit stock, tax-ready invoices, step-by-step policy forms)
4. The result, with a number if the client allows it
5. Screenshots, with permission or with data blurred
6. A link to contact you and to one related case study

Order: ERP, Takaful, Preschool CRM, Lead management, then the freelance page.

## Step 2: local SEO

- **Google Business Profile:** only if you meet clients in person in Bengaluru. Google excludes
  online-only businesses. If you do qualify, register as a service-area business with your home
  address hidden, category "Website designer" or "Software company", and ask past clients for reviews.
- **If you do not qualify,** use profiles that show your city instead. Keep the name, title, city and
  website identical on all of them:
  - LinkedIn (headline, location, website link, Services section)
  - GitHub (bio, location, website)
  - Bing Places only if you qualify on the same terms as Google
  - Upwork, Contra, Twine, Arc (they already rank for the Bangalore phrases)
  - Clutch or GoodFirms once a client can review you
- **Standard text to reuse:** Nived Ram, React and Next.js Frontend Developer, Bengaluru (Bangalore), India, https://nivedram.online/

## Step 3: links back to you

In order of value:

1. Codenzic, Brand Mantra and Bareeq: a case study or credit line linking to nivedram.online
2. GitHub profile and repository pages: website field set
3. LinkedIn: website link, and a post for each case study
4. dev.to or Hashnode: short version of each case study, with the canonical link set to your site

Do not buy links or swap them in bulk.

## Step 4: AI search (GEO)

- Done on the site: plain-text content without JavaScript, `llms.txt`, schema, FAQs, AI crawlers allowed.
- Still needed: other sites that mention you. Assistants trust facts they see in several places, so
  the profiles and client links above matter more than anything else on the page.
- Monthly check: ask ChatGPT, Gemini, Claude and Perplexity "Who is Nived Ram, the React developer
  in Bengaluru?" and note what is wrong or missing.

## Schedule

| When | What |
|---|---|
| Week 1 | Deploy, request indexing, finish LinkedIn and GitHub, ask 3 clients for links |
| Weeks 2 to 3 | Publish ERP and Takaful case studies |
| Weeks 4 to 5 | Publish Preschool CRM and Lead management case studies |
| Week 6 | Publish the freelance page, linking to all four |
| Week 8 | First real review of Search Console data; adjust titles |

## What to check in Search Console each month

| Report | Look for | Do |
|---|---|---|
| Pages | Anything "not indexed" except redirects | Inspect the URL and fix the stated reason |
| Performance, queries | Position 8 to 20 with impressions | Improve that page and link to it |
| Performance, queries | Many impressions, few clicks | Rewrite the title and description |
| Core Web Vitals | Any URL not "Good" | Re-run PageSpeed |

## Realistic expectations

- Your name: days to a few weeks after indexing.
- Specialist phrases: roughly 2 to 4 months after the case studies are live.
- "React developer Bangalore": 6 to 12 months or longer, and not guaranteed.
