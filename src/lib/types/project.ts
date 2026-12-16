// Language Icons
import IconGithub from '~icons/mdi/github'
import IconSvelte from '~icons/ri/svelte-line'
import IconTailwind from '~icons/file-icons/tailwind'
import IconNode from '~icons/tabler/brand-nodejs'
import IconReact from '~icons/hugeicons/react'
import IconNextjs from '~icons/tabler/brand-nextjs' 
import IconMysql from '~icons/gravity-ui/abbr-sql'              
import IconDocker from '~icons/simple-icons/docker'
import IconPython from '~icons/mdi/language-python'
import IconFastapi from '~icons/devicon-plain/fastapi'
import IconTerraform from '~icons/mdi/terraform'
import IconThree from '~icons/tabler/brand-threejs'
import IconJava from '~icons/hugeicons/java'
import IconFirebase from '~icons/mdi/firebase'
import IconSocketIO from '~icons/tabler/brand-socket-io'
import IconGatsby from '~icons/mdi/gatsby'
import IconHTML from '~icons/mdi/language-html5'
import IconCSS from '~icons/tabler/brand-css3'
import IconJS from '~icons/mdi/language-javascript'
import IconTypescript from '~icons/lineicons/typescript'
import IconPostgresql from '~icons/akar-icons/postgresql-fill'
import IconSwift from '~icons/lineicons/swift'

import type { Component } from 'svelte'
import type { SVGAttributes } from 'svelte/elements'

/** Known technology keys */
export enum TECH {
  Github = 'Github',
  Svelte = 'Svelte',
  Tailwind = 'Tailwind',
  Typescript = 'Typescript',
  Node = 'Node',
  React = 'React',
  Nextjs = 'Next.js',
  MySQL = 'MySQL',
  PostgreSQL = 'PostgreSQL',
  Docker = 'Docker',
  Python = 'Python',
  FastAPI = 'FastAPI',
  Terraform = 'Terraform',
  Threejs = 'Three.js',
  Java = 'Java',
  Firebase = 'Firebase',
  Socketio = 'Socket.io',
  Gatsby = 'Gatsby',
  HTML = 'HTML',
  CSS = 'CSS',
  JavaScript = 'JavaScript',
  Swift = 'Swift',
}

/** Map TECH → icon component */
export const TechIcons: Record<TECH, Component<SVGAttributes<SVGSVGElement>>> = {
  [TECH.Github]: IconGithub,
  [TECH.Svelte]: IconSvelte,
  [TECH.Tailwind]: IconTailwind,
  [TECH.Typescript]: IconTypescript,
  [TECH.Node]: IconNode,
  [TECH.React]: IconReact,
  [TECH.Nextjs]: IconNextjs,
  [TECH.MySQL]: IconMysql,
  [TECH.PostgreSQL]: IconPostgresql,
  [TECH.Docker]: IconDocker,
  [TECH.Python]: IconPython,
  [TECH.FastAPI]: IconFastapi,
  [TECH.Terraform]: IconTerraform,
  [TECH.Threejs]: IconThree,
  [TECH.Java]: IconJava,
  [TECH.Firebase]: IconFirebase,
  [TECH.Socketio]: IconSocketIO,
  [TECH.Gatsby]: IconGatsby,
  [TECH.HTML]: IconHTML,
  [TECH.CSS]: IconCSS,
  [TECH.JavaScript]: IconJS,
  [TECH.Swift]: IconSwift,
}

export type Project = {
  name: string
  description: string
  year: number
  link: string
  technologies: TECH[]
  imgThumb: string,
  imgFull: string
  /** Name of the preview video in `static/clips`, 640px wide, with a 1280px one in `lg` */
  clip?: string
}

export const projects: Project[] = [
  {
    name: 'Houvra',
    description: 'Timesheet platform for contractors and organizations tracking work across multiple clients and projects, with live timers and progress toward target hours and pay. Ships as a web PWA and Tauri desktop app.',
    year: 2026,
    link: 'https://www.houvra.com',
    technologies: [TECH.Svelte, TECH.Typescript, TECH.Node, TECH.PostgreSQL, TECH.Docker],
    imgThumb: 'images/optimized/houvra.webp',
    imgFull: 'images/houvra.webp',
  },
  {
    name: 'theystill.live',
    description: 'Checks whether YouTube and Twitch channels are live without API keys or login. Scrapes public channel pages with Cheerio and returns a simple boolean over HTTP.',
    year: 2026,
    link: 'https://theystill.live',
    technologies: [TECH.Node, TECH.JavaScript, TECH.HTML, TECH.CSS],
    imgThumb: 'images/optimized/theystill-live.webp',
    imgFull: 'images/theystill-live.webp',
    clip: 'theystill-live',
  },
  {
    name: 'Painkillers',
    description: 'Website for an AI automation business that builds and maintains internal systems for small and mid-size companies, with a symptom checklist that feeds the booking form.',
    year: 2026,
    link: 'https://painkillers.dev',
    technologies: [TECH.Svelte, TECH.Tailwind, TECH.JavaScript],
    imgThumb: 'images/optimized/painkillers.webp',
    imgFull: 'images/painkillers.webp',
    clip: 'painkillers',
  },
  {
    name: 'Bombsnifferdle',
    description: 'Daily Minesweeper where everyone gets the same board, with ranks, streaks, shareable results, and custom board sizes.',
    year: 2026,
    link: 'https://natewbrooks.github.io/bombsnifferdle/',
    technologies: [TECH.React, TECH.Typescript, TECH.Tailwind],
    imgThumb: 'images/optimized/bombsnifferdle.webp',
    imgFull: 'images/bombsnifferdle.webp',
    clip: 'bombsnifferdle',
  },
  {
    name: 'Spark Dating App',
    description: 'A synchronous dating platform built for real-time, one-to-one engagement where users connect through live conversations to see if sparks fly.',
    year: 2025,
    link: 'https://natewbrooks.github.io/Spark-Dating-App/',
    technologies: [TECH.React, TECH.Socketio, TECH.Tailwind, TECH.PostgreSQL, TECH.Python, TECH.FastAPI],
    imgThumb: 'images/optimized/spark-dating.webp',
    imgFull: 'images/spark-dating.webp',
    clip: 'spark-dating',
  },
  {
    name: 'GrubGuessr',
    description: 'iOS game for guessing and comparing foods\' nutritional values, built in Swift and SwiftUI with a FastAPI backend on USDA data.',
    year: 2025,
    link: 'https://github.com/natewbrooks/grubguesser-backend',
    technologies: [TECH.Swift, TECH.Python, TECH.FastAPI],
    imgThumb: 'images/optimized/grubguessr.webp',
    imgFull: 'images/grubguessr.webp',
  },
  {
    name: 'Lexical Analyzer + Syntax Parser',
    description: 'Built a deterministic scanner that tokenizes source input using EBNF-derived rules, then implemented a grammar-driven parser that constructs structured syntax from the token stream.',
    year: 2025,
    link: 'https://github.com/natewbrooks/lexicalanalyzer',
    technologies: [TECH.Python],
    imgThumb: 'images/optimized/lexicalanalyzer.webp',
    imgFull: 'images/lexicalanalyzer.webp',
  },
  {
    name: 'Updated Portfolio Website',
    description: 'Minimal portfolio with resume and stats tracked via API',
    year: 2025,
    link: 'https://github.com/natewbrooks/portfolio',
    technologies: [TECH.Svelte, TECH.Typescript],
    imgThumb: 'images/optimized/updatedPortfolio.webp',
    imgFull: 'images/updatedPortfolio.webp',
    clip: 'updatedPortfolio',
  },
  {
    name: 'Automated Isolated Network Provisioner',
    description: 'Full-stack automation for FortiGate and isolated network provisioning.',
    year: 2025,
    link: '',
    technologies: [TECH.Docker, TECH.Svelte, TECH.Tailwind, TECH.Terraform, TECH.Python, TECH.FastAPI],
    imgThumb: 'images/optimized/management_tool.webp',
    imgFull: 'images/management_tool.webp',
  },
  {
    name: 'Linganore United Methodist Church Website',
    description: 'Custom site with admin panel and configurable backend.',
    year: 2025,
    link: 'https://linganoreumc.com',
    technologies: [TECH.Docker, TECH.Nextjs, TECH.React, TECH.MySQL, TECH.Tailwind],
    imgThumb: 'images/optimized/linganoreumc.webp',
    imgFull: 'images/linganoreumc.webp',
    clip: 'linganoreumc',
  },
  {
    name: 'DIMF AutoPoster App',
    description: 'AI-assisted memorial post generator with Java + MySQL.',
    year: 2025,
    link: 'https://natewbrooks.github.io/dimf-autoposter/',
    technologies: [TECH.Java, TECH.MySQL, TECH.Python, TECH.FastAPI],
    imgThumb: 'images/optimized/dimf.webp',
    imgFull: 'images/dimf.webp',
  },
  {
    name: 'JOUST',
    description: 'Physics-based, pixel-styled jousting game in Three.js with custom GLSL shaders.',
    year: 2025,
    link: 'https://natewbrooks.github.io/JOUST/',
    technologies: [TECH.React, TECH.Threejs, TECH.Tailwind],
    imgThumb: 'images/optimized/joust.webp',
    imgFull: 'images/joust.webp',
    clip: 'joust',
  },
  {
    name: 'Caption Creators Web App',
    description: 'Multiplayer party game where players caption videos found from their keywords, then vote on the funniest. Live lobbies with reconnects, spectators, and a leaderboard.',
    year: 2024,
    link: 'https://caption-creators-production.up.railway.app',
    technologies: [TECH.Nextjs, TECH.React, TECH.Socketio, TECH.MySQL, TECH.Tailwind],
    imgThumb: 'images/optimized/caption-creators.webp',
    imgFull: 'images/caption-creators.webp',
    clip: 'caption-creators',
  },
  {
    name: 'Positive Professionals Website',
    description: 'Commercial coaching site with Gatsby CMS.',
    year: 2024,
    link: 'https://positiveprofessionals.net',
    technologies: [TECH.Gatsby, TECH.React, TECH.Firebase, TECH.Tailwind],
    imgThumb: 'images/optimized/ppro.webp',
    imgFull: 'images/ppro.webp',
    clip: 'ppro',
  },
  {
    name: 'Portfolio Website',
    description: 'Personal portfolio site.',
    year: 2023,
    link: 'https://github.com/natewbrooks/portfolio-website',
    technologies: [TECH.Nextjs, TECH.React, TECH.Tailwind],
    imgThumb: 'images/optimized/portfolioSite.webp',
    imgFull: 'images/portfolioSite.webp',
  },
  {
    name: 'Chess',
    description: 'Two-player Java Swing chess app.',
    year: 2022,
    link: 'https://natewbrooks.github.io/chess/',
    technologies: [TECH.Java],
    imgThumb: 'images/optimized/chess.webp',
    imgFull: 'images/chess.webp',
    clip: 'chess',
  },
  {
    name: 'Bombsniffer Website',
    description: 'My original Minesweeper in vanilla web tech. Bombsnifferdle is the remake.',
    year: 2021,
    link: 'https://natewbrooks.github.io/bombsniffer/',
    technologies: [TECH.HTML, TECH.CSS, TECH.JavaScript],
    imgThumb: 'images/optimized/bombsniffer.webp',
    imgFull: 'images/bombsniffer.webp',
    clip: 'bombsniffer',
  },
  {
    name: 'Termdle App',
    description: 'Java Swing Wordle clone.',
    year: 2021,
    link: 'https://natewbrooks.github.io/termdle/',
    technologies: [TECH.Java],
    imgThumb: 'images/optimized/termdleImg.webp',
    imgFull: 'images/termdleImg.webp',
    clip: 'termdle',
  },
]
