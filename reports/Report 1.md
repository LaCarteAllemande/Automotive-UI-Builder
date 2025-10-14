# Report n°1 - 13/10/2025 

## Tech stack 

For the tech stake we decided to go with the recommended stack:
 - NextJS to create the web application
 - Tailwind for the UI
 - AI SDK for the AI-powered chat-bot
 - Supabase for the database (we also consider Neon but we wait until we start working on it to decide)


## Project structure 

### Libraries 
For now, all the libraries are handled by NodeJs and therefore are stored in the *node_modules* folder

### Source Code
All the source code is in the *src* folder. The React components are stored in folders based on their type in the *components* folder

### Assets

For now the assets are stored in the *public* folder


## Current user flow

The user flow we are trying to develop is divided in two modes:

**Digital instrument cluster**

A canvas displaying the selected layout in which the user can interact with the selected applications.

**Central display**

Enriched display in which the user will have the possibility to modify and personalize the display with text or voice input as well as consulting stored data. We plan of also offering to use a drag and drop panel that the user can use as a fallback option to personalize the layout.

## Chosen database

We will try to use Supabase but we are not quit sure yet which data is going to get stored.