import React from 'react';
import { Link } from 'react-router-dom';
import { Cpu, EyeOff, Layers, Shield, Target, Users } from 'lucide-react';
import { SimulatedBanner } from '../../components/common/SimulatedBanner';

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="space-y-3">
        <p className="text-xs font-mono tracking-wider text-[#087E77]">
          ACADEMIC SOFTWARE DEVELOPMENT GROUP PROJECT
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#14243B]">
          About VISIO — Intelligent Crowd Monitoring &amp; Occupancy Management
        </h1>
        <p className="text-base text-[#52657D] leading-relaxed">
          VISIO connects existing CCTV infrastructure in high-footfall public institutions with
          privacy-first computer vision analytics, operational alerting, and citizen-facing visit
          planning.
        </p>
      </div>

      <SimulatedBanner message="The Spring Boot API and MySQL store are connected. Occupancy and staff workspaces use demonstration data; the YOLOX worker supports controlled webcam frame tests. Institutional live camera integration and detection accuracy validation remain pending." />

      {/* Overcrowding Problem & Objectives */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] space-y-3">
          <div className="flex items-center gap-2 text-[#087E77]">
            <Users className="w-5 h-5" />
            <h2 className="text-lg font-semibold text-[#14243B]">The Overcrowding Problem</h2>
          </div>
          <p className="text-sm text-[#52657D] leading-relaxed">
            Public service counters in Sri Lankan banks, hospital outpatient departments, and
            regional government secretariats routinely experience unpredictable surges during
            mid-morning hours. Without real-time visibility, staff react only after waiting halls
            reach uncomfortable or unsafe density, and customers have no way to know branch queue
            conditions before arriving.
          </p>
        </div>

        <div className="p-6 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] space-y-3">
          <div className="flex items-center gap-2 text-[#087E77]">
            <Target className="w-5 h-5" />
            <h2 className="text-lg font-semibold text-[#14243B]">Project Objectives</h2>
          </div>
          <ul className="space-y-2 text-sm text-[#52657D] leading-relaxed">
            <li>01. Estimate real-time occupancy inside custom polygon monitoring zones.</li>
            <li>02. Alert duty staff through sustained Warning and Critical thresholds.</li>
            <li>03. Track operational response using an auditable incident lifecycle.</li>
            <li>04. Publish privacy-safe crowd levels and quieter hours to citizens.</li>
          </ul>
        </div>
      </section>

      {/* Architecture & Computer Vision */}
      <section className="p-6 sm:p-8 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] space-y-5">
        <div className="flex items-center gap-2.5">
          <Cpu className="w-5 h-5 text-[#087E77]" />
          <h2 className="text-xl font-bold text-[#14243B]">
            How the System Works: Computer Vision &amp; Crowd Detection
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-sm text-[#52657D]">
          <div className="p-4 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9] space-y-2">
            <h3 className="font-semibold text-[#14243B]">1. Python YOLO &amp; OpenCV Worker</h3>
            <p className="leading-relaxed">
              In production deployment, a dedicated Python worker reads authenticated RTSP camera
              streams, filters detections within staff-defined ROI polygons, and applies temporal
              stabilisation to smooth frame-to-frame count jitter.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9] space-y-2">
            <h3 className="font-semibold text-[#14243B]">2. Spring Boot &amp; MySQL Core</h3>
            <p className="leading-relaxed">
              The Java Spring Boot backend persists camera configurations, zone capacities,
              occupancy telemetry, and incident histories in MySQL, pushing live updates to VISIO
              Control over WebSockets.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9] space-y-2">
            <h3 className="font-semibold text-[#14243B]">3. Dual-Interface Frontend</h3>
            <p className="leading-relaxed">
              This React + TypeScript application provides both VISIO Public for visitors and VISIO
              Control for branch supervisors through separated routes and role-scoped views.
            </p>
          </div>
        </div>
      </section>

      {/* Privacy-First & Benefits */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] space-y-3">
          <div className="flex items-center gap-2 text-[#087E77]">
            <EyeOff className="w-5 h-5" />
            <h2 className="text-lg font-semibold text-[#14243B]">Privacy-First Approach</h2>
          </div>
          <p className="text-sm text-[#52657D] leading-relaxed">
            VISIO performs anonymous person-class bounding box counting only. No facial
            recognition, biometric extraction, or identity tracking is performed. Public pages never
            expose raw camera frames, RTSP endpoints, or staff operational notes.
          </p>
        </div>

        <div className="p-6 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] space-y-3">
          <div className="flex items-center gap-2 text-[#087E77]">
            <Layers className="w-5 h-5" />
            <h2 className="text-lg font-semibold text-[#14243B]">Academic Prototype Scope</h2>
          </div>
          <p className="text-sm text-[#52657D] leading-relaxed">
            Developed as a university Software Development Group Project demonstration. The
            frontend simulation lets evaluators adjust people counts, trigger sustained alerts, edit
            zone polygons, and walk through incident resolution locally without external servers.
          </p>
        </div>
      </section>

      <div className="p-6 rounded-xl bg-[#EEF4F8] border border-[#D4E0E9] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Shield className="w-5 h-5 text-[#087E77]" />
          <span className="text-sm text-[#14243B] font-medium">
            Ready to inspect the public branch directory or staff console?
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/branches"
            className="px-4 py-2 rounded-lg border border-[#D4E0E9] bg-[#FFFFFF] text-sm font-medium text-[#14243B] hover:border-[#087E77]/60"
          >
            Find a Branch
          </Link>
          <Link
            to="/control/login"
            className="px-4 py-2 rounded-lg bg-[#087E77] text-white text-sm font-semibold hover:bg-[#076B65]"
          >
            Open VISIO Control
          </Link>
        </div>
      </div>
    </div>
  );
};
