AI-Driven Automotive UI
Builder

03.10.2025 |  AXD

Problem Framing

01

ADVANCED EXPERIENCE DESIGN LAB + DEIB

3

Why is this needed?

POLIMI CATALYST

DESIGN-DRIVEN INNOVATION

DIFFUSION DRIVERS

Polimi must lead AI-HMI:
prototype, test, and publish to
de-risk the field, create reusable
patterns, and anchor industry
partnerships.

This generative dashboard is a
first step to architect correct in-
car AI beyond gimmicks.
“Radical innovation changes the
meaning of things.” — Verganti,
2009

Early tests align attributes to
users to accelerate fit and de-
risk go-to-market.
“Adoption rises with relative
advantage, compatibility, low
complexity, trialability,

observability.” — Rogers, 2003

ADVANCED EXPERIENCE DESIGN LAB + DEIB

4

Project description

The goal is to create a web application that enables users to design and customize next-
generation automotive interfaces within defined display spaces.
• Develop a web application using Next.js and the AI Toolkit for TypeScript (AI-SDK).
• Allow users to assemble interface components via text and/or voice input within a

constrained space.
Integrate third-party services through APIs to display data and information in the

•

components.

• Ensure deployment both locally and online (Vercel platform).

Requirements and objectives

02

ADVANCED EXPERIENCE DESIGN LAB + DEIB

6

An introduction

•

Learn Next.js basics: Server-Side Rendering (SSR) & hybrid
rendering.
• Prerequisites:

• HTML, CSS, JavaScript (ES6+) fundamentals.

• React: components, hooks, state management.

•

For AI-SDK:

• Requires TypeScript (superset of JS).

•

•

Full mastery not needed upfront—grasp main differences
from JS.

Learn specific features progressively during dev.

• New to React? Use nextjs.org/learn

NEXT.js, TypeScript and JavaScript official websites.

ADVANCED EXPERIENCE DESIGN LAB + DEIB

7

Requirements — Next.js

Develop a production-ready Next.js application that
demonstrates a customizable instrument cluster:
• A fixed 1920×720px canvas, structured on a 7×3 grid with
45 px margins and 30 px gaps between components.
• Grid must support placement of components, either

speedometer, tachometer, fuel and temperature
gauges, warning indicators; media player (radio/music),
navigation/map, phone integration; climate control,
seat/lighting toggles.

• Store data with a SQL-based solution (e.g., Supabase,

filling one or multiple cells.

Neon).

• Components should adapt, resize, or reconfigure at

runtime while maintaining layout coherence.

• Users can add, remove, and resize components within

• Deploy locally and on Vercel: start from a GitHub repo,
deploy the skeleton to Vercel, then implement the rest.

the grid.

• Use shadcn/ui (by Vercel) or equivalent for UI

In addition, we ask you to explore the following:
• Compare the grid-based layout with an alternative

components.

approach.

• Empty cells act as slots for new components.
• Components may expand or shrink across multiple cells.
• Provide a basic library to mimic a real use case:

• Reflect on trade-offs in usability, scalability, and

adaptability across resolutions/aspect ratios in a real
use case scenario (automotive).

ADVANCED EXPERIENCE DESIGN LAB + DEIB

8

Requirements — APIs and AI SDK

Similarly, here’s an outline for the APIs integration:
• Call external APIs directly into layout components.
• We require you to call at least three APIs for real-time

data streaming into the UI:

• Music (Spotify, YouTube Music or SoundCloud):
progress bar, playback controls, album artwork.

• Maps (Mapbox or Google Maps): render your

location as a pin on the map.

• Weather Data (OpenWeatherMap): render the

weather forecast at your location.

Finally, the AI-SDK:
• Use AI Toolkit for TypeScript (AI-SDK).
•
•

Implement chat interface (text at first + voice).
Ideally, the user types their prompt in the chat box (or
speaks it) and the system streams the component
onto the layout.

• AI must abstract user intent from prompts.
• Generate and stream UI components with APIs.
• Place components consistently in the layout.

ADVANCED EXPERIENCE DESIGN LAB + DEIB

9

Objectives

NEXT.JS

APIs

AI-SDK

Build and deploy a fully
functional Next.js app (local +
Vercel) that renders an
interactive feature grid within
the instrument cluster UI.

Extend the Next.js app by
integrating (calling) APIs into the
layout components to enable
real-time data streaming and
dynamic updates.

Implement a chatbot (with
voice) that abstracts user needs
from prompts, streams UI
components with APIs, and
arranges them in the layout.

ADVANCED EXPERIENCE DESIGN LAB + DEIB

10

Assembled instrument cluster
with tiled components.

Empty instrument cluster
with chat-like interface.

ADVANCED EXPERIENCE DESIGN LAB + DEIB

11

Instrument cluster layout with a
grid of square tiles.

Instrument cluster layout
combining square and circular tiles

Timeline

03

ADVANCED EXPERIENCE DESIGN LAB + DEIB

13

Timeline

03/10

Kickoff

13/10

Scoping

07/11

Setup

09/12

APIs

21/12

AI-SDK

19/01

Demo

Project vision
alignment,
objectives,
constraints.

Defined constraints,
user flow, confirm
tech stack.

Next.js app scaffold,
DB link, GitHub and
Vercel deployment.

Music/maps APIs
integrated, real-time
streaming demo.

Chatbot abstracts
prompts, generates
UI components.

Full stack demo
showcase

foundation

development

integration

* Deadlines mark milestones. You may progress tasks in any order, provided each deliverable is completed by its milestone date.

ADVANCED EXPERIENCE DESIGN LAB + DEIB

14

What’s next?

TEST

AUTHOR

IMPLEMENT

Run the current web app on our
driving simulator (AXD Lab,
Campus Candiani). Validate UX
and safety in near-real
conditions; capture metrics and
failure modes to drive iteration.

Author a thesis that levels up the
prototype: port core modules to
Kotlin  and C++, harden
architecture, performance, and
HUD/haptics pipelines.

Partner with an OEM: deploy on
an Android Automotive OS head
unit (production hardware). Plug
into a car and road-test the
solution end-to-end.

ADVANCED EXPERIENCE DESIGN LAB + DEIB

16

References

WEB LANGUAGES

FRAMEWORKS & UI

BACKEND & INTEGRATIONS

CASE STUDIES

•

•

JavaScript

TypeScript

• MDN Web Docs

•

Tailwind Templates

• React

• Next.js

•

•

Bootstrap

shadcn/ui

•

Supabase

• Neon

• GenUI(ne) CRS Paper

• GenUI(ne) CRS GitHub

•

Fullstack App with Next.js,

• GenUI(ne) CRS Vimeo

Prisma, Postgres

• Choosing the Right React

• GeoCode

Framework

• OpenWeatherMap

• Next.js Examples by Vercel

•

•

Vercel Guides

v0.dev

• AI-SDK

• AI-SDK Elements

Contatti

prof. Alessandro Campi
dott. Alessandro Bresciani

alessandro.campi@polimi.it
alessandro.bresciani@polimi.it

dott. Simone Piersigilli

simone.piersigilli@polimi.it


