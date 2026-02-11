# PipBoy To-Do List SPA

A Fallout-inspired Single Page Application featuring an interactive 3D Pip-Boy model as the main interface.

Users enter the Pip-Boy environment to manage tasks in a retro-futuristic terminal-style UI.

---

## Project Overview

The application allows users to manage tasks inside a stylized Pip-Boy terminal environment.

Users can:
- Add new tasks
- Edit existing tasks
- Mark tasks as completed
- Delete tasks
- Navigate between active and completed task views

The experience is enhanced with audio effects, animated transitions, and a fully rendered 3D Pip-Boy model.

---

## Tech Stack

### Backend
- .NET 8
- ASP.NET Core Web API
- Entity Framework Core

### Frontend
- Angular 21
- Angular Three v3 (Three.js integration)

---

## Key Highlights

- Full-stack application with clean layered backend structure
- Asynchronous REST API communication
- 3D model integrated into Angular
- Single Page Application with reactive state management

---

## Running the Project

### Backend
```bash
dotnet restore
dotnet run
```

Configure the database connection in `appsettings.json`.
If needed, create migration and update the database.

```bash
Add-Migration <name>
Update-Database
```

### Frontend
```bash
npm install
ng serve
```

Open `http://localhost:4200`.

---

## Author

Developed as a portfolio project to demonstrate full-stack development, UI/UX design implementation, and 3D web integration using modern technologies.
- Made by: Denis Kundo
- Model by: Julien Schoots / His artstation: https://wizoffab.artstation.com

## Legal Notice

Copyright (c) 2026 Bethesda Softworks LLC, a ZeniMax Media company. All Rights Reserved.

Bethesda Softworks LLC owns all rights, title, and interest in and to Fallout 
and all related intellectual property. This project uses Fallout-inspired 
styling, sounds, and aesthetics for personal, non-commercial portfolio 
demonstration only. No affiliation with Bethesda Softworks or ZeniMax Media.

This is a fan project created without permission or endorsement.
