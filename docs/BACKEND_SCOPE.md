# VISIO backend scope and objectives

## Purpose

VISIO is a computer vision-based crowd monitoring and occupancy management system for public-service institutions, including banks, hospitals and government offices. The backend supports staff monitoring and public aggregate crowd information to help plan visits. It does not guarantee waiting times or replace staff safety decisions.

## System boundaries

- Accept authorised compatible camera sources and a controlled webcam fallback; report unavailable or stale sources instead of inventing counts.
- Detect people within configured zones, calculate occupancy relative to capacity, and retain timestamped aggregate records.
- Support sustained threshold alerts, duplicate suppression, escalation, incident acknowledgement and resolution.
- Expose public aggregate crowd status and historical guidance only when data is sufficient; protect staff operations and private live video.
- Keep synthetic and controlled test samples separate from institutional live data. Obtain appropriate permissions before institutional camera access. Do not publish private video, credentials or personal data.

## Existing technical baseline

The deployed VISIO source contains a Java Spring Boot backend (Maven), MySQL integration and a Python OpenCV/YOLO detection worker. The React frontend consumes backend APIs. Docker is used for deployment. This document is an import-planning record for existing code, not a claim that these components were implemented during Sprint 00 or that all acceptance criteria have passed. Source, configuration and tests will be reviewed separately before import.

## Report traceability

Based on Chapter 3, Tables 12 and 13 of the VISIO Chapters 1–4 report draft:

| Sprint | Goal | Scope / milestone |
| --- | --- | --- |
| 00 | Inception | Team setup and initial backlog |
| 01 | Requirements and design | Validated scope and prototype |
| 02 | Camera and AI | US01 authorised camera stream; US02 zone occupancy |
| 03 | Backend and interfaces | US03 sustained alerts; US04 incident lifecycle; US05 public status; US06 less-busy periods |
| 04 | Integration and evaluation | US07 early warning; US08 webcam fallback; US09 secure private view; US10 historical records; authorised pilot or controlled tests |

The report lists implementation stories as proposed. Sprint 00 and 01 are team-reported complete; this does not establish delivery of later stories. Institutional camera connectivity, detection accuracy and end-to-end acceptance require separate evidence.

## Repository import approach

Preserve the merged frontend on main. Import backend foundations on a separate branch using logical, reviewable commits with actual commit dates. Do not copy production environment files, passwords, private camera addresses, database dumps, generated dependencies or unauthorised data into the repository. Do not change the deployed system as part of the import.

This scope supplements the earlier repository setup document; the crowd-monitoring report is the basis for backend requirements.
