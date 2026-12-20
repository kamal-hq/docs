import type { ProjectDocumentation } from '../docs'

export const bookingEngineDocs: ProjectDocumentation = {
  slug: 'booking-engine',
  updatedLabel: 'RELEASE v1.0.0',
  pages: [
    {
      id: 'introduction',
      label: 'Architecture & Dual Modes',
      group: 'Getting Started',
      categoryLabel: 'GETTING STARTED',
      readTime: '7 MIN READ',
      title: 'Booking Engine',
      subtitle: 'Configurable Zero-Dependency Java 17 & React Studio (v1.0)',
      lead: 'A config-driven Java 17 booking, capacity-conflict, and reporting engine powered by JDK HttpServer and pure-Java atomic JSON persistence—paired with a dual-mode React 19 + TypeScript dashboard that runs offline in browser localStorage or connected to the live Java REST API.',
      sections: [
        {
          id: 'dual-mode-architecture',
          title: 'Zero-dependency Java 17 core + dual-mode web dashboard',
          blocks: [
            {
              type: 'callout',
              variant: 'note',
              title: 'LIVE DEPLOYMENT',
              text: 'Interactive web dashboard live on Vercel at https://kamal-booking-engine.vercel.app/ — running in standalone Demo mode (localStorage) with zero server setup, or switchable to API mode · Java via VITE_API_BASE_URL.',
            },
            {
              type: 'principles',
              items: [
                {
                  num: '01',
                  title: 'Zero-Dependency Java 17 Core',
                  body: 'Compiled with javac --release 17 using only JDK standard libraries (com.sun.net.httpserver.HttpServer, custom JsonCodec, LinkedHashMap, Swing).',
                },
                {
                  num: '02',
                  title: 'Dual-Mode Web Adapter',
                  body: 'React communicates strictly through BookingApiClient, toggling cleanly between LocalBookingClient (localStorage) and HttpBookingClient (/api/v1/*).',
                },
                {
                  num: '03',
                  title: 'Config-Driven Presets & Live Reconfig',
                  body: 'Business name, currency, capacity, weeks, days, slots, and offerings load from .properties presets (studio / tutoring) or mutate live in Settings.',
                },
              ],
            },
            {
              type: 'table',
              columns: ['PACKAGE / SUBSYSTEM', 'LOCATION', 'RUNTIME / TECH', 'RESPONSIBILITY'],
              rows: [
                ['bookingengine.config', 'src/bookingengine/config/', 'Java 17, UTF-8 .properties', 'Immutable BookingConfig with Builder API and preset file loader'],
                ['bookingengine.model', 'src/bookingengine/model/', 'Java 17', 'Domain entities: Member, Offering, Session, Reservation, ReservationStatus, Feedback'],
                ['bookingengine.core', 'src/bookingengine/core/', 'Java 17', 'BookingManager conflict/swap facade, BookingException, and ReportService'],
                ['bookingengine.persistence', 'src/bookingengine/persistence/', 'Pure Java 17 NIO', 'Zero-dependency JsonCodec serializer/parser and atomic StateStore (data/state.json)'],
                ['bookingengine.api', 'src/bookingengine/api/', 'JDK HttpServer', 'BookingApiServer exposing 13 /api/v1/* endpoints, CORS, security headers, and static hosting'],
                ['bookingengine.ui & Main', 'src/bookingengine/ui/, Main.java', 'Java Swing / CLI', 'CardLayout desktop UI (--swing), headless --report N mode, and default --serve mode'],
                ['Web Studio UI', 'web/src/', 'React 19, TypeScript, Vite 8, Tailwind v4', 'Dashboard, schedule, members, reservations, reports CSV export, Settings, and LegalModal'],
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'domain-and-invariants',
      label: 'BookingManager & Conflicts',
      group: 'Code Deep Dive',
      categoryLabel: 'CODE DEEP DIVE',
      readTime: '8 MIN READ',
      title: 'Booking Engine',
      subtitle: 'O(1) Indexed Domain Facade & Schedule Conflict Rules',
      lead: 'Inside src/bookingengine/core/BookingManager.java: enforcing session capacity limits, preventing time overlaps, swapping reservations in place, and reconfiguring grids live.',
      sections: [
        {
          id: 'conflict-and-swap',
          title: 'LinkedHashMap indexing, conflict guards & in-place swaps',
          blocks: [
            {
              type: 'paragraph',
              text: 'BookingManager stores members (M-01+), sessions (S-001+), and reservations (R-1000+) inside insertion-ordered LinkedHashMap collections keyed by uppercase IDs for O(1) lookup. Every book() and change() mutation runs checkConflicts() before touching attendance counts:',
            },
            {
              type: 'list',
              items: [
                { title: 'Capacity & Duplicate Guards', detail: 'Rejects booking or swapping into full sessions (mapped to HTTP 409 Conflict in REST API) and blocks duplicate active bookings of the same session ID.' },
                { title: '(week, day, slot) Overlap Check', detail: 'Scans active reservations for the target member (excluding ignoreReservationId during swaps) and throws BookingException on any time-slot collision.' },
                { title: 'ID-Preserving Swap (change)', detail: 'Frees the old session seat, reserves the new session seat, and reassigns the existing Reservation object so Reservation IDs remain stable.' },
                { title: 'Live Reconfiguration (applyConfig)', detail: 'Metadata, currency, capacity, and offering price edits patch active sessions in place; structural changes (totalWeeks, days, slots, or removed offerings) cleanly regenerate the session grid.' },
              ],
            },
            {
              type: 'code',
              language: 'java',
              filename: 'src/bookingengine/core/BookingManager.java',
              code: `public void change(String resId, Session newSession) throws BookingException {\n    Objects.requireNonNull(newSession, "New session is required");\n    Reservation res = requireActiveReservation(resId, "Only ACTIVE reservations can be changed.");\n    if (newSession.isFull()) {\n        throw new BookingException("The selected session is currently full.");\n    }\n    checkConflicts(res.getMember(), newSession, res.getId());\n\n    res.getSession().removeAttendee();\n    newSession.addAttendee();\n    res.setSession(newSession);\n}\n\npublic void markAttended(String resId, int rating, String comment) throws BookingException {\n    if (rating < 1 || rating > 5) {\n        throw new BookingException("Rating must be between 1 and 5.");\n    }\n    Reservation res = requireActiveReservation(resId, "Reservation is not active.");\n    res.setStatus(ReservationStatus.COMPLETED);\n    feedbackList.add(new Feedback(res, rating, comment == null ? "" : comment));\n}`,
            },
          ],
        },
      ],
    },
    {
      id: 'persistence-and-reports',
      label: 'JsonCodec, StateStore & Reports',
      group: 'Code Deep Dive',
      categoryLabel: 'CODE DEEP DIVE',
      readTime: '7 MIN READ',
      title: 'Booking Engine',
      subtitle: 'Atomic Pure-Java JSON Snapshots & Revenue Reporting',
      lead: 'Walkthrough of StateStore.java, JsonCodec.java, and ReportService.java: crash-safe snapshot writes without third-party JARs and COMPLETED-only revenue math.',
      sections: [
        {
          id: 'atomic-json-store',
          title: 'Atomic snapshot writes (StateStore.java)',
          blocks: [
            {
              type: 'paragraph',
              text: 'StateStore serializes counters, active BookingConfig, members, sessions, reservations, and feedback through pure-Java JsonCodec into a sibling .tmp file first, then promotes it to data/state.json using StandardCopyOption.ATOMIC_MOVE (falling back gracefully to REPLACE_EXISTING on filesystems without atomic rename).',
            },
            {
              type: 'code',
              language: 'java',
              filename: 'src/bookingengine/persistence/StateStore.java',
              code: `String json = JsonCodec.stringify(root);\nPath tmp = path.resolveSibling(path.getFileName() + ".tmp");\nFiles.writeString(tmp, json, StandardCharsets.UTF_8);\ntry {\n    Files.move(tmp, path, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);\n} catch (AtomicMoveNotSupportedException e) {\n    Files.move(tmp, path, StandardCopyOption.REPLACE_EXISTING);\n}`,
            },
          ],
        },
        {
          id: 'centralized-reports',
          title: 'COMPLETED-only attendance & revenue aggregation (ReportService.java)',
          blocks: [
            {
              type: 'paragraph',
              text: 'ReportService validates requested periods against config.periodCount() and computes attendance counts, 1–5 average ratings, offering revenue totals, and topRevenueOffering() strictly from ReservationStatus.COMPLETED records—never counting active or cancelled bookings as realized revenue:',
            },
            {
              type: 'code',
              language: 'java',
              filename: 'src/bookingengine/core/ReportService.java',
              code: `public Map<Offering, Double> revenueByOffering(int period) {\n    validatePeriod(period);\n    BookingConfig cfg = manager.getConfig();\n    int weeksPerPeriod = cfg.getWeeksPerPeriod();\n\n    Map<Offering, Double> revenue = new LinkedHashMap<>();\n    for (Offering offering : cfg.getOfferings()) revenue.put(offering, 0.0);\n    for (Reservation res : manager.getReservations()) {\n        if (res.getStatus() == ReservationStatus.COMPLETED && res.getSession().getPeriod(weeksPerPeriod) == period) {\n            Offering o = res.getSession().getOffering();\n            revenue.put(o, revenue.getOrDefault(o, 0.0) + o.getPrice());\n        }\n    }\n    return Collections.unmodifiableMap(revenue);\n}`,
            },
          ],
        },
      ],
    },
    {
      id: 'web-dual-adapter',
      label: 'Dual-Mode React Adapter',
      group: 'Code Deep Dive',
      categoryLabel: 'CODE DEEP DIVE',
      readTime: '6 MIN READ',
      title: 'Booking Engine',
      subtitle: 'LocalBookingClient vs. HttpBookingClient Runtime Switch',
      lead: 'How web/src/api/client.ts and localEngine.ts let the exact same React 19 UI run standalone on Vercel or seamlessly drive the Java 17 REST server.',
      sections: [
        {
          id: 'adapter-factory',
          title: 'Zero-config environment switching (web/src/api/client.ts)',
          blocks: [
            {
              type: 'paragraph',
              text: 'All dashboard views invoke methods on the BookingApiClient interface. When VITE_API_BASE_URL is blank (the default on Vercel), createBookingClient() returns LocalBookingClient, which mirrors BookingManager conflict rules and ReportService calculations in TypeScript and persists state under localStorage key booking_engine_state_v1. Setting VITE_API_BASE_URL=http://localhost:8080 switches transparently to HttpBookingClient ("API mode · Java").',
            },
            {
              type: 'code',
              language: 'typescript',
              filename: 'web/src/api/client.ts',
              code: `export function createBookingClient(): BookingApiClient {\n  const configured = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim();\n  if (configured) {\n    return new HttpBookingClient(configured); // "API mode · Java"\n  }\n  return new LocalBookingClient();            // "Demo mode · Local" (localStorage)\n}`,
            },
            {
              type: 'list',
              items: [
                { title: 'Custom Multi-Business Switching', detail: 'Users can create, switch, and delete custom business configurations persisted alongside built-in studio and tutoring presets.' },
                { title: 'CSV Reports & Compliance Controls', detail: 'Exports period attendance and revenue tables to CSV and includes LegalModal with Privacy Policy, Terms of Service, and local data deletion.' },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'api-cli-reference',
      label: 'REST API, CLI & Build',
      group: 'Reference',
      categoryLabel: 'REFERENCE',
      readTime: '6 MIN READ',
      title: 'Booking Engine',
      subtitle: '/api/v1 Endpoints, CLI Flags & Preset Configuration',
      lead: 'Complete contract for BookingApiServer.java (1 MB body cap, CORS, security headers), CLI launch modes, and .properties configuration files.',
      badge: '13 APIs',
      sections: [
        {
          id: 'rest-endpoints',
          title: 'REST API endpoints (src/bookingengine/api/BookingApiServer.java)',
          blocks: [
            {
              type: 'table',
              columns: ['METHOD & PATH', 'RESPONSE / ERROR', 'PURPOSE'],
              rows: [
                ['GET /api/v1/health', '200 OK', 'Server health check ({ status: "ok" })'],
                ['GET /api/v1/state', '200 OK', 'Bootstrap snapshot: config, members, sessions, reservations'],
                ['GET / PUT /api/v1/config', '200 OK / 400', 'Read or apply live BusinessConfig update'],
                ['POST /api/v1/presets/{name}', '200 OK / 400', 'Switch preset (studio or tutoring) with seeded demo data'],
                ['POST /api/v1/reset', '200 OK', 'Reset demo data for active preset'],
                ['GET / POST /api/v1/members', '200 / 201 Created', 'List members or create a new member (M-XX)'],
                ['PUT /api/v1/members/{id}', '200 OK / 409', 'Update member name, email, and phone'],
                ['GET /api/v1/sessions', '200 OK', 'Query sessions filtered by week, day, offering, availableOnly'],
                ['GET / POST /api/v1/reservations', '200 / 201 / 409', 'List filtered reservations or book a session (409 on conflict/full)'],
                ['PATCH /api/v1/reservations/{id}/change', '200 OK / 409', 'Swap session while preserving Reservation ID'],
                ['POST /api/v1/reservations/{id}/cancel', '200 OK / 409', 'Cancel active reservation and release session seat'],
                ['POST /api/v1/reservations/{id}/attend', '200 OK / 409', 'Mark COMPLETED and save 1–5 star rating + review'],
                ['GET /api/v1/reports?period=N', '200 OK / 400', 'Period attendance, offering revenue breakdown, and top offering'],
              ],
            },
          ],
        },
        {
          id: 'cli-and-presets',
          title: 'Preset .properties format, CLI modes & build commands',
          blocks: [
            {
              type: 'code',
              language: 'properties',
              filename: 'config/studio.properties',
              code: `preset.id=studio\nbusiness.name=Northside Studio\ncurrency.symbol=$\nsession.capacity=6\nschedule.weeks=6\nschedule.weeksPerPeriod=3\nschedule.days=Monday,Wednesday,Friday\nschedule.slots=Morning,Midday,Evening\nofferings=PILATES|Pilates|12.00;SPIN|Spin Class|14.00;HIIT|HIIT Circuit|10.00;STRETCH|Mobility & Stretch|8.50\ndemo.seed=true`,
            },
            {
              type: 'code',
              language: 'powershell',
              filename: 'Build, Run Modes & Web Dev Commands',
              code: `# 1. Compile zero-dependency Java 17 JAR & run JUnit 4 suite\npowershell -ExecutionPolicy Bypass -File scripts\\build.ps1\n\n# 2. Launch REST API server (--serve default), CLI report, or Swing desktop UI\njava -jar dist\\booking-engine.jar --serve --port 8080\njava -jar dist\\booking-engine.jar --config config\\tutoring.properties --report 1\njava -jar dist\\booking-engine.jar --swing --config config\\studio.properties\n\n# 3. Run or build the React 19 dashboard (web/dist deployed on Vercel)\ncd web && npm install && npm run dev\ncd web && npm run build`,
            },
          ],
        },
      ],
    },
  ],
}
