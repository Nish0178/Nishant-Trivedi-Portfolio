\<div align="center">

\<img src="./frontend/public/images/nishant-hero-portrait.png" alt="Nishant Trivedi" width="180" />

# Nishant Trivedi

### Full-Stack Developer · Android Developer · Software Engineer

Building modern web applications, developer tools, and digital experiences with a focus on clean engineering and thoughtful UX.

\<br />

\<a href="[https://github.com/Nish0178](https://github.com/Nish0178)">   \<img src="[https://img.shields.io/badge/GitHub-Nish0178-181717?style=for-the-badge&logo=github&logoColor=white](https://img.shields.io/badge/GitHub-Nish0178-181717?style=for-the-badge\&logo=github\&logoColor=white)" alt="GitHub" /> \</a> \<a href="mailto\:trivedinishant880\@gmail.com">   \<img src="[https://img.shields.io/badge/Email-Contact-EA4335?style=for-the-badge&logo=gmail&logoColor=white](https://img.shields.io/badge/Email-Contact-EA4335?style=for-the-badge\&logo=gmail\&logoColor=white)" alt="Email" /> \</a>

\<br />\<br />

\<img src="[https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=next.js&logoColor=white](https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge\&logo=next.js\&logoColor=white)" alt="Next.js" />
\<img src="[https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=111111](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge\&logo=react\&logoColor=111111)" alt="React" />
\<img src="[https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge\&logo=typescript\&logoColor=white)" alt="TypeScript" />
\<img src="[https://img.shields.io/badge/Java-21-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white](https://img.shields.io/badge/Java-21-ED8B00?style=for-the-badge\&logo=openjdk\&logoColor=white)" alt="Java" />
\<img src="[https://img.shields.io/badge/Spring%20Boot-3.3-6DB33F?style=for-the-badge&logo=springboot&logoColor=white](https://img.shields.io/badge/Spring%20Boot-3.3-6DB33F?style=for-the-badge\&logo=springboot\&logoColor=white)" alt="Spring Boot" />
\<img src="[https://img.shields.io/badge/PostgreSQL-18-4169E1?style=for-the-badge&logo=postgresql&logoColor=white](https://img.shields.io/badge/PostgreSQL-18-4169E1?style=for-the-badge\&logo=postgresql\&logoColor=white)" alt="PostgreSQL" />

\</div>

---

## About

This repository contains the source code for my personal developer portfolio.

The portfolio is built as a full-stack application rather than a static personal website. It combines a highly interactive frontend with a Java/Spring Boot backend, PostgreSQL database, authenticated admin Studio, CMS-driven content, contact management, email notifications, certificate management, and resume hosting.

The goal is to make the portfolio itself demonstrate the engineering skills, architecture, and attention to detail behind the work.

---

## Portfolio

The public website includes:

- Hero introduction
- About
- Technical skills
- Featured projects
- Professional experience
- Developer activity
- Achievements
- Certificates & technical credentials
- Beyond the Code
- Contact
- Resume viewer
- Social profiles

The interface uses a dark editorial visual system with responsive layouts, motion, interactive cards, horizontal accordions, certificate carousel interactions, modals, and responsive mobile compositions.

---

## Tech Stack

### Frontend

| Technology                   | Purpose                     |
| ---------------------------- | --------------------------- |
| Next.js 15                   | Application framework       |
| React 19                     | UI development              |
| TypeScript                   | Type-safe development       |
| Tailwind CSS                 | Styling                     |
| Motion                       | Animations and interactions |
| Lucide                       | Interface icons             |
| Three.js / React Three Fiber | Interactive visual elements |

### Backend

| Technology      | Purpose                          |
| --------------- | -------------------------------- |
| Java 21         | Backend development              |
| Spring Boot 3.3 | REST API and application layer   |
| Spring Security | Authentication and authorization |
| Maven           | Build and dependency management  |
| JWT             | Admin authentication             |

### Database & Services

| Technology    | Purpose                        |
| ------------- | ------------------------------ |
| PostgreSQL 18 | Application database           |
| Flyway        | Database migrations            |
| Resend        | Transactional email            |
| REST APIs     | Frontend/backend communication |

---

## Architecture

```text
                         ┌──────────────────────┐
                         │       Visitor        │
                         └──────────┬───────────┘
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │      Next.js 15      │
                         │   React + TypeScript │
                         └──────────┬───────────┘
                                    │
                              REST / API
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │    Spring Boot 3     │
                         │        Java 21       │
                         └──────────┬───────────┘
                                    │
                    ┌───────────────┼───────────────┐
                    │               │               │
                    ▼               ▼               ▼
             ┌────────────┐  ┌────────────┐  ┌────────────┐
             │ PostgreSQL │  │   Resend   │  │   Media    │
             │     18     │  │   Email    │  │   Storage  │
             └────────────┘  └────────────┘  └────────────┘


                         ┌──────────────────────┐
                         │    Private Studio    │
                         │      Admin CMS       │
                         └──────────┬───────────┘
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │ JWT + Spring Security│
                         └──────────────────────┘
```

---

## Admin Studio

The portfolio includes a private authenticated **Studio** for managing website content.

Instead of hardcoding every piece of portfolio information into the frontend, the Studio allows content to be managed through the backend.

### Managed Content

- Profile information
- Projects
- Skills
- Experience
- Achievements
- Certificates
- Resume
- Social links
- Contact submissions
- Website configuration

This makes the portfolio easier to maintain and allows content updates without rebuilding individual sections manually.

---

## Authentication & Security

The Studio is protected using backend authentication.

Security includes:

- JWT-based authentication
- Protected admin routes
- Spring Security
- Role-aware authorization
- Login attempt protection
- Account lockout handling
- Server-side validation
- Environment-based secrets

Sensitive credentials are never stored directly in the repository.

---

## Contact System

The contact section is connected to the backend and PostgreSQL.

The flow is:

```text
Visitor
   │
   ▼
Contact Form
   │
   ▼
Spring Boot API
   │
   ▼
PostgreSQL
   │
   ├───────────────┐
   ▼               ▼
Owner Email     Visitor
Notification    Acknowledgement
```

### Owner notification

When a visitor submits the form, the owner receives an email containing:

- Visitor name
- Visitor email
- Subject
- Message
- Timestamp

The visitor's email is used as the reply address so the owner can reply directly.

### Visitor acknowledgement

The system can also send an automatic acknowledgement to the visitor confirming that the enquiry was received.

### Persistence-first behavior

The contact submission is persisted before email delivery is considered complete.

This means an email failure does not cause the submitted enquiry to disappear from the database.

---

## Certificates

Certificates are managed dynamically through the Studio.

The public certificate section includes:

- CMS-driven certificate data
- Uploaded certificate images
- Automatic sliding carousel
- Infinite looping
- Pagination controls
- Previous / next controls
- Hover pause
- Touch swipe
- Keyboard navigation
- Responsive layouts
- Certificate inspection modal
- Uploaded image preview
- Reduced-motion support

New certificates can be added through the Studio without manually modifying the frontend section.

---

## Resume

The resume is uploaded and managed through the Studio.

The public website provides an internal resume route that opens the PDF directly in the browser.

This allows the resume to be replaced from the CMS without changing public links throughout the website.

---

## Developer Activity

The portfolio includes developer activity to provide a more dynamic representation of ongoing work.

The activity area can surface information such as:

- GitHub repositories
- Contribution activity
- Coding activity
- Developer statistics
- Recent project activity

---

## Featured Projects

The portfolio showcases selected development work, including:

### LaunchPilot AI

AI-focused application combining modern web development with automated workflows.

### TodoPro

Full-stack task management application with separate frontend and backend services.

### GitHub Card Generator

Developer utility for generating GitHub profile/project cards.

### Astrospacious

Web development project focused on building a polished production-oriented web experience.

Project information is designed to be CMS-driven where applicable.

---

## Experience

The portfolio presents professional experience through an interactive timeline.

Selected experience includes work across:

- AI video development
- Full-stack development
- Web development
- Open-source contribution
- Developer communities
- Campus and technical programs

---

## Responsive Design

The portfolio is designed for desktop, tablet, and mobile devices.

### Mobile

```text
320px ─────────────── 430px
```

### Tablet

```text
640px ─────────────── 1024px
```

### Desktop

```text
1280px ────────────── 1536px+
```

The mobile interface uses dedicated responsive composition while preserving the visual identity and interaction language of the desktop experience.

---

## Project Structure

```text
Nishant-Trivedi-Portfolio/
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── public/
│   │   └── images/
│   ├── styles/
│   ├── package.json
│   └── ...
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   └── test/
│   ├── pom.xml
│   └── ...
│
├── package.json
├── brain.md
├── .gitignore
└── README.md
```

---

## Local Development

### Requirements

Make sure the following are installed:

- Node.js
- npm
- Java 21
- Maven
- PostgreSQL 18

---

### Clone Repository

```bash
git clone https://github.com/Nish0178/Nishant-Trivedi-Portfolio.git

cd Nishant-Trivedi-Portfolio
```

---

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend:

```text
http://localhost:3000
```

---

### Backend

Open another terminal:

```bash
cd backend
```

Windows:

```powershell
.\mvnw.cmd spring-boot:run
```

Backend:

```text
http://localhost:8080
```

---

## Environment Variables

Create the required environment configuration using the provided example files.

Typical configuration includes:

```env
DATABASE_URL=
JWT_SECRET=
CONTACT_TO_EMAIL=
CONTACT_FROM_EMAIL=
RESEND_API_KEY=
```

Never commit real credentials or API keys to Git.

---

## Testing

The project includes automated checks for both frontend and backend.

### Backend

```bash
cd backend
.\mvnw.cmd clean test
```

### Frontend TypeScript

```bash
cd frontend
npx tsc --noEmit
```

### ESLint

```bash
npm run lint
```

### Production Build

```bash
npm run build
```

Browser-based E2E testing is also used for important interactions and responsive layouts.

---

## Deployment Architecture

The application is designed to separate frontend delivery from backend infrastructure.

```text
                         GitHub
                           │
             ┌─────────────┴─────────────┐
             │                           │
             ▼                           ▼
          Vercel                     Render
        Next.js App              Spring Boot API
                                         │
                                         ▼
                                      Neon
                                   PostgreSQL
                                         │
                                         ▼
                                      Resend
                                       Email
```

The final production configuration depends on the deployment environment and required persistent media storage.

---

## Repository

**GitHub:**
[https://github.com/Nish0178/Nishant-Trivedi-Portfolio](https://github.com/Nish0178/Nishant-Trivedi-Portfolio)

---

## Connect

\<div align="center">

\<img src="./frontend/public/images/nishant-hero-portrait.png" alt="Nishant Trivedi" width="120" />

### Nishant Trivedi

**B.Tech CSE · Full-Stack Developer · Android Developer**

\<br />

\<a href="[https://github.com/Nish0178](https://github.com/Nish0178)">GitHub\</a>
  ·  
\<a href="[https://www.linkedin.com/](https://www.linkedin.com/)">LinkedIn\</a>
  ·  
\<a href="mailto\:trivedinishant880\@gmail.com">Email\</a>

\</div>

---

\<div align="center">

**Built with Next.js, React, TypeScript, Java, Spring Boot and PostgreSQL.**

\</div>
